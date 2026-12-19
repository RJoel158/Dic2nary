import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_STATE, normalizeLetter } from '../data/seed';
import { WEEKLY_PROMPTS } from '../data/themes';
import {
  fetchRemoteState,
  isSupabaseConfigured,
  saveRemoteState,
  subscribeRemoteState,
} from '../lib/supabase';
import type {
  AppState,
  PartOfSpeech,
  PlacedSticker,
  PostItColor,
  StickerAsset,
  ThemeConfig,
  UserId,
  UserProfile,
  WordEntry,
} from '../types';

const STORAGE_KEY = 'dic2nary_state_v1';
const ACTIVE_USER_KEY = 'dic2nary_active_user_v1';
const CLIENT_ID = `cli-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function storageKeyFor(spaceId: string): string {
  return `${STORAGE_KEY}:${spaceId}`;
}

function loadLocalState(spaceId: string): AppState {
  try {
    const raw = localStorage.getItem(storageKeyFor(spaceId)) || localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.words || !parsed.users || !parsed.theme) return INITIAL_STATE;
    return parsed;
  } catch {
    return INITIAL_STATE;
  }
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useDic2naryStore(spaceId: string | null) {
  const activeSpaceId = spaceId || 'local-demo';
  const [state, setState] = useState<AppState>(() => loadLocalState(activeSpaceId));
  const [activeUserId, setActiveUserId] = useState<UserId>(() => {
    const saved = localStorage.getItem(ACTIVE_USER_KEY);
    return saved === 'user_b' ? 'user_b' : 'user_a';
  });
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>(
    isSupabaseConfigured && spaceId ? 'syncing' : 'local'
  );
  const [spaceLoaded, setSpaceLoaded] = useState<boolean>(!isSupabaseConfigured || !spaceId);

  const ignoreNextRemoteSave = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const lastLocalUpdateRef = useRef<number>(0);

  // Persist active user
  useEffect(() => {
    localStorage.setItem(ACTIVE_USER_KEY, activeUserId);
  }, [activeUserId]);

  // Persist locally + debounced Supabase sync
  useEffect(() => {
    try {
      localStorage.setItem(storageKeyFor(activeSpaceId), JSON.stringify(state));
    } catch {
      // Ignore quota exceeded if user uploads huge local media
    }

    if (!isSupabaseConfigured || !spaceId) return;
    if (ignoreNextRemoteSave.current) {
      ignoreNextRemoteSave.current = false;
      return;
    }

    setSyncStatus('syncing');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void saveRemoteState(spaceId, { ...state, lastClientId: CLIENT_ID }).then(() =>
        setSyncStatus('synced')
      );
    }, 650);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [state, spaceId, activeSpaceId]);

  // Initial fetch & realtime subscription whenever spaceId changes
  useEffect(() => {
    if (!isSupabaseConfigured || !spaceId) {
      setSpaceLoaded(true);
      return;
    }
    let mounted = true;
    setSpaceLoaded(false);
    setSyncStatus('syncing');

    void fetchRemoteState(spaceId).then((remote) => {
      if (!mounted) return;
      if (remote) {
        ignoreNextRemoteSave.current = true;
        setState(remote);
      } else {
        const fresh = { ...INITIAL_STATE, updatedAt: new Date().toISOString(), lastClientId: CLIENT_ID };
        ignoreNextRemoteSave.current = true;
        setState(fresh);
        void saveRemoteState(spaceId, fresh);
      }
      setSyncStatus('synced');
      setSpaceLoaded(true);
    });

    const unsub = subscribeRemoteState(spaceId, (remote) => {
      if (!mounted) return;
      if (remote.lastClientId === CLIENT_ID) return;
      const remoteTs = Date.parse(remote.updatedAt || '');
      if (!Number.isNaN(remoteTs) && remoteTs < lastLocalUpdateRef.current) return;

      ignoreNextRemoteSave.current = true;
      setState(remote);
      setSyncStatus('synced');
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, [spaceId]);

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    const now = Date.now();
    lastLocalUpdateRef.current = now;
    setState((prev) => {
      const next = updater(prev);
      return {
        ...next,
        updatedAt: new Date(now).toISOString(),
        lastClientId: CLIENT_ID,
      };
    });
  }, []);

  const updateProfile = useCallback(
    (userId: UserId, patch: Partial<UserProfile>) => {
      updateState((prev) => ({
        ...prev,
        users: {
          ...prev.users,
          [userId]: {
            ...prev.users[userId],
            ...patch,
            lastActiveAt: new Date().toISOString(),
          },
        },
      }));
    },
    [updateState]
  );

  const updateTheme = useCallback(
    (patch: Partial<ThemeConfig>) => {
      updateState((prev) => ({
        ...prev,
        theme: { ...prev.theme, ...patch },
      }));
    },
    [updateState]
  );

  const addWord = useCallback(
    (input: {
      term: string;
      phonetic?: string;
      partOfSpeech: PartOfSpeech;
      definition: string;
      example?: string;
      origin?: string;
      imageUrl?: string;
      voiceNoteUrl?: string;
      tags: string[];
    }) => {
      const entry: WordEntry = {
        id: uid('w'),
        term: input.term.trim(),
        letter: normalizeLetter(input.term),
        phonetic: input.phonetic?.trim() || undefined,
        partOfSpeech: input.partOfSpeech,
        definition: input.definition.trim(),
        example: input.example?.trim() || undefined,
        origin: input.origin?.trim() || undefined,
        imageUrl: input.imageUrl,
        voiceNoteUrl: input.voiceNoteUrl,
        tags: input.tags,
        authorId: activeUserId,
        createdAt: new Date().toISOString(),
        favorite: false,
        counterDefinitions: [],
        marginNotes: [],
        reactions: {},
      };
      updateState((prev) => ({
        ...prev,
        words: [entry, ...prev.words],
        users: {
          ...prev.users,
          [activeUserId]: {
            ...prev.users[activeUserId],
            lastActiveAt: new Date().toISOString(),
          },
        },
      }));
      return entry;
    },
    [activeUserId, updateState]
  );

  const updateWord = useCallback(
    (
      wordId: string,
      input: {
        term: string;
        phonetic?: string;
        partOfSpeech: PartOfSpeech;
        definition: string;
        example?: string;
        origin?: string;
        imageUrl?: string;
        voiceNoteUrl?: string;
        tags: string[];
      }
    ) => {
      updateState((prev) => ({
        ...prev,
        words: prev.words.map((w) =>
          w.id === wordId
            ? {
                ...w,
                term: input.term.trim(),
                letter: normalizeLetter(input.term),
                phonetic: input.phonetic?.trim() || undefined,
                partOfSpeech: input.partOfSpeech,
                definition: input.definition.trim(),
                example: input.example?.trim() || undefined,
                origin: input.origin?.trim() || undefined,
                imageUrl: input.imageUrl,
                voiceNoteUrl: input.voiceNoteUrl,
                tags: input.tags,
              }
            : w
        ),
      }));
    },
    [updateState]
  );

  const deleteWord = useCallback(
    (wordId: string) => {
      updateState((prev) => ({
        ...prev,
        words: prev.words.filter((w) => w.id !== wordId),
        placedStickers: prev.placedStickers.filter((s) => s.target !== wordId),
      }));
    },
    [updateState]
  );

  const toggleFavorite = useCallback(
    (wordId: string) => {
      updateState((prev) => ({
        ...prev,
        words: prev.words.map((w) => (w.id === wordId ? { ...w, favorite: !w.favorite } : w)),
      }));
    },
    [updateState]
  );

  const toggleReaction = useCallback(
    (wordId: string, emoji: string) => {
      updateState((prev) => ({
        ...prev,
        words: prev.words.map((w) => {
          if (w.id !== wordId) return w;
          const current = w.reactions[emoji] ?? [];
          const has = current.includes(activeUserId);
          const nextList = has
            ? current.filter((u) => u !== activeUserId)
            : [...current, activeUserId];
          const nextReactions = { ...w.reactions };
          if (nextList.length === 0) {
            delete nextReactions[emoji];
          } else {
            nextReactions[emoji] = nextList;
          }
          return { ...w, reactions: nextReactions };
        }),
      }));
    },
    [activeUserId, updateState]
  );

  const addCounterDefinition = useCallback(
    (wordId: string, text: string, example?: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      updateState((prev) => ({
        ...prev,
        words: prev.words.map((w) =>
          w.id === wordId
            ? {
                ...w,
                counterDefinitions: [
                  ...w.counterDefinitions,
                  {
                    id: uid('cd'),
                    authorId: activeUserId,
                    text: trimmed,
                    example: example?.trim() || undefined,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : w
        ),
      }));
    },
    [activeUserId, updateState]
  );

  const addMarginNote = useCallback(
    (wordId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      updateState((prev) => ({
        ...prev,
        words: prev.words.map((w) =>
          w.id === wordId
            ? {
                ...w,
                marginNotes: [
                  ...w.marginNotes,
                  {
                    id: uid('mn'),
                    authorId: activeUserId,
                    text: trimmed,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : w
        ),
      }));
    },
    [activeUserId, updateState]
  );

  const addCustomSticker = useCallback(
    (label: string, content: string, kind: 'image' | 'emoji' = 'image', audioUrl?: string) => {
      const asset: StickerAsset = {
        id: uid('stk'),
        label: label.trim() || 'Sticker',
        kind,
        content,
        audioUrl,
        createdBy: activeUserId,
      };
      updateState((prev) => ({
        ...prev,
        stickerLibrary: [asset, ...prev.stickerLibrary],
      }));
      return asset;
    },
    [activeUserId, updateState]
  );

  const placeSticker = useCallback(
    (assetId: string, target: 'corkboard' | string) => {
      const placed: PlacedSticker = {
        id: uid('ps'),
        assetId,
        target,
        x: 25 + Math.round(Math.random() * 50),
        y: 25 + Math.round(Math.random() * 45),
        rotation: Math.round((Math.random() - 0.5) * 28),
        scale: 1,
        placedBy: activeUserId,
        zIndex: Date.now() % 10000,
      };
      updateState((prev) => ({
        ...prev,
        placedStickers: [...prev.placedStickers, placed],
      }));
    },
    [activeUserId, updateState]
  );

  const updatePlacedSticker = useCallback(
    (stickerId: string, patch: Partial<PlacedSticker>) => {
      updateState((prev) => ({
        ...prev,
        placedStickers: prev.placedStickers.map((s) =>
          s.id === stickerId ? { ...s, ...patch } : s
        ),
      }));
    },
    [updateState]
  );

  const removePlacedSticker = useCallback(
    (stickerId: string) => {
      updateState((prev) => ({
        ...prev,
        placedStickers: prev.placedStickers.filter((s) => s.id !== stickerId),
      }));
    },
    [updateState]
  );

  const addPostIt = useCallback(
    (text: string, color: PostItColor) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      updateState((prev) => ({
        ...prev,
        postIts: [
          {
            id: uid('pi'),
            authorId: activeUserId,
            text: trimmed,
            color,
            rotation: Number(((Math.random() - 0.5) * 6).toFixed(1)),
            createdAt: new Date().toISOString(),
          },
          ...prev.postIts,
        ],
      }));
    },
    [activeUserId, updateState]
  );

  const deletePostIt = useCallback(
    (postItId: string) => {
      updateState((prev) => ({
        ...prev,
        postIts: prev.postIts.filter((p) => p.id !== postItId),
      }));
    },
    [updateState]
  );

  const setDoodle = useCallback(
    (doodleDataUrl?: string) => {
      updateState((prev) => ({
        ...prev,
        doodleDataUrl,
      }));
    },
    [updateState]
  );

  const petMascot = useCallback(() => {
    updateState((prev) => {
      const cur = prev.mascot ?? { happiness: 80, energy: 75 };
      return {
        ...prev,
        mascot: {
          ...cur,
          happiness: Math.min(100, cur.happiness + 12),
          lastActionText: 'recibió cariñitos 💖',
          lastActionBy: activeUserId,
        },
      };
    });
  }, [activeUserId, updateState]);

  const feedMascot = useCallback(() => {
    updateState((prev) => {
      const cur = prev.mascot ?? { happiness: 80, energy: 75 };
      return {
        ...prev,
        mascot: {
          ...cur,
          energy: Math.min(100, cur.energy + 15),
          happiness: Math.min(100, cur.happiness + 5),
          lastActionText: 'comió un snack 🍓',
          lastActionBy: activeUserId,
        },
      };
    });
  }, [activeUserId, updateState]);

  const sendMascotMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      updateState((prev) => {
        const cur = prev.mascot ?? { happiness: 80, energy: 75 };
        const nextMsg = {
          id: uid('msg'),
          from: activeUserId,
          text: trimmed,
          createdAt: new Date().toISOString(),
        };
        const prevHistory = cur.messageHistory ?? (cur.lastMessage ? [cur.lastMessage] : []);
        const nextHistory = [nextMsg, ...prevHistory].slice(0, 12);
        return {
          ...prev,
          mascot: {
            ...cur,
            happiness: Math.min(100, cur.happiness + 8),
            lastMessage: nextMsg,
            messageHistory: nextHistory,
          },
        };
      });
    },
    [activeUserId, updateState]
  );

  const setTamagotchiPet = useCallback(
    (pet?: import('../types').TamagotchiPet) => {
      updateState((prev) => {
        const cur = prev.mascot ?? { happiness: 85, energy: 80 };
        return {
          ...prev,
          mascot: {
            ...cur,
            pet,
          },
        };
      });
    },
    [updateState]
  );

  const nextWeeklyPrompt = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      weeklyPromptIndex: (prev.weeklyPromptIndex + 1) % WEEKLY_PROMPTS.length,
    }));
  }, [updateState]);

  const voteHearMeOut = useCallback(
    (
      candidate: {
        id: string;
        name: string;
        subtitle: string;
        imageUrl: string;
        category: 'anime' | 'cartoon' | 'celeb';
      },
      vote: 'smash' | 'pass',
      note?: string
    ) => {
      updateState((prev) => {
        const list = prev.hearMeOut ?? [];
        const existing = list.find((item) => item.id === candidate.id);
        const trimmedNote = note?.trim();

        if (existing) {
          return {
            ...prev,
            hearMeOut: list.map((item) =>
              item.id === candidate.id
                ? {
                    ...item,
                    votes: { ...item.votes, [activeUserId]: vote },
                    notes: trimmedNote
                      ? { ...(item.notes ?? {}), [activeUserId]: trimmedNote }
                      : item.notes,
                  }
                : item
            ),
          };
        }

        const created = {
          ...candidate,
          votes: { [activeUserId]: vote },
          notes: trimmedNote ? { [activeUserId]: trimmedNote } : undefined,
          addedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          hearMeOut: [created, ...list].slice(0, 120),
        };
      });
    },
    [activeUserId, updateState]
  );

  const exportBackupJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dic2nary-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const resetDemo = useCallback(() => {
    setState({ ...INITIAL_STATE, updatedAt: new Date().toISOString() });
  }, []);

  return {
    state,
    activeUserId,
    activeUser: state.users[activeUserId],
    otherUser: state.users[activeUserId === 'user_a' ? 'user_b' : 'user_a'],
    setActiveUserId,
    syncStatus,
    spaceLoaded,
    updateProfile,
    updateTheme,
    addWord,
    updateWord,
    deleteWord,
    toggleFavorite,
    toggleReaction,
    addCounterDefinition,
    addMarginNote,
    addCustomSticker,
    placeSticker,
    updatePlacedSticker,
    removePlacedSticker,
    addPostIt,
    deletePostIt,
    setDoodle,
    petMascot,
    feedMascot,
    sendMascotMessage,
    setTamagotchiPet,
    voteHearMeOut,
    nextWeeklyPrompt,
    exportBackupJson,
    resetDemo,
  };
}
