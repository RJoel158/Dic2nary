import { lazy, Suspense, useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Gamepad2,
  Palette,
  Plus,
  Sticker,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { Preferences } from '@capacitor/preferences';
import { AuthGate } from './components/AuthGate';
import { CharacterStage } from './components/CharacterStage';
import { CorkboardView } from './components/CorkboardView';
import { DictionaryView } from './components/DictionaryView';
import { ProfileOnboarding } from './components/ProfileOnboarding';
import { SpaceLobby } from './components/SpaceLobby';
import { StickerStudioView } from './components/StickerStudioView';
import { UserAvatar } from './components/UserAvatar';

const QuizView = lazy(() =>
  import('./components/QuizView').then((m) => ({ default: m.QuizView }))
);
const ThemeCustomizer = lazy(() =>
  import('./components/ThemeCustomizer').then((m) => ({ default: m.ThemeCustomizer }))
);
import { WelcomeIntro } from './components/WelcomeIntro';
import { WordDetailModal } from './components/WordDetailModal';
import { WordFormModal } from './components/WordFormModal';
import { INITIAL_STATE } from './data/seed';
import { FONTS, PALETTES } from './data/themes';
import { useDic2naryStore } from './hooks/useDic2naryStore';
import { usePwaInstall } from './hooks/usePwaInstall';
import {
  disableBiometric,
  isBiometricEnabled,
  isBiometricSupported,
  registerBiometricPasskey,
} from './lib/biometric';
import {
  getNotificationPermission,
  requestNotificationPermission,
} from './lib/notifications';
import {
  DEFAULT_SPACE_ID,
  fetchSpaceSummary,
  getUserMemberships,
  isSupabaseConfigured,
  removeUserMembership,
  saveRemoteState,
  saveUserMembership,
  supabase,
  type UserMembershipWithMeta,
} from './lib/supabase';
import type { UserId } from './types';

type TabId = 'corkboard' | 'dictionary' | 'stickers' | 'quiz';

function getJoinCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search).get('join');
  return q ? q.trim().toLowerCase() : null;
}

function clearJoinParamFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (url.searchParams.has('join')) {
    url.searchParams.delete('join');
    window.history.replaceState({}, '', url.pathname + url.search);
  }
}

export function App() {
  const [joinCode] = useState<string | null>(() => getJoinCodeFromUrl());
  const [inviteTitle, setInviteTitle] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [memberships, setMemberships] = useState<UserMembershipWithMeta[]>([]);
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [spaceId, setSpaceId] = useState<string | null>(() =>
    isSupabaseConfigured ? null : DEFAULT_SPACE_ID
  );

  const store = useDic2naryStore(spaceId);
  const pwa = usePwaInstall();
  const { state, activeUserId, activeUser, otherUser, syncStatus } = store;

  const [tab, setTab] = useState<TabId>('corkboard');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [wordFormOpen, setWordFormOpen] = useState(false);
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermission());

  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(() => isBiometricEnabled());
  const [unlocked, setUnlocked] = useState(() => !isSupabaseConfigured);
  const [profileDone, setProfileDone] = useState(
    () => localStorage.getItem('dic2nary_profile_done_v1') === '1'
  );
  const [showIntro, setShowIntro] = useState(false);

  // Sincronizar spaceId con Capacitor Preferences para el Widget nativo de Android
  useEffect(() => {
    if (!spaceId) return;
    localStorage.setItem('dic2nary_last_space_id', spaceId);
    void Preferences.set({ key: 'dic2nary_space_id', value: spaceId }).catch(() => {});
  }, [spaceId]);

  // Si llegó con ?join=CODE, consultamos el nombre del diccionario para el banner de invitación
  useEffect(() => {
    if (!joinCode || !isSupabaseConfigured) return;
    void fetchSpaceSummary(joinCode).then((s) => {
      if (s.exists) setInviteTitle(s.title || 'Dic2nary compartido');
    });
  }, [joinCode]);

  // Aplicar paleta (personaje o clásica) y tipografía
  useEffect(() => {
    const font = FONTS.find((f) => f.id === state.theme.font) ?? FONTS[0];
    const root = document.documentElement;
    const ct = state.theme.characterTheme;

    if (ct) {
      root.style.setProperty('--bg-page', ct.bgPage);
      root.style.setProperty('--bg-card', ct.bgCard);
      root.style.setProperty('--bg-subtle', ct.bgSubtle);
      root.style.setProperty('--text-main', ct.textMain);
      root.style.setProperty('--text-muted', ct.textMuted);
      root.style.setProperty('--accent', ct.accent);
      root.style.setProperty('--accent-soft', ct.accentSoft);
      root.style.setProperty('--border-color', ct.borderColor);
    } else {
      const palette = PALETTES[state.theme.palette] ?? PALETTES.cream;
      Object.entries(palette.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    }
    root.style.setProperty('--font-heading', font.heading);
    root.style.setProperty('--font-body', font.body);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const bg = ct ? ct.bgPage : (PALETTES[state.theme.palette] ?? PALETTES.cream).vars['--bg-page'];
      metaTheme.setAttribute('content', bg);
    }
  }, [state.theme.palette, state.theme.font, state.theme.characterTheme]);

  useEffect(() => {
    void isBiometricSupported().then(setBiometricSupported);
  }, []);

  // Sesión de Supabase Auth
  useEffect(() => {
    if (!supabase) return;
    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session && !isBiometricEnabled()) {
        setUnlocked(true);
      }
      setAuthReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
        setUnlocked(false);
        return;
      }
      if (!nextSession) {
        setPasswordRecovery(false);
        setMemberships([]);
        setUnlocked(false);
        setShowIntro(false);
        setSpaceId(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Resolver membresía (qué diccionario y qué rol user_a / user_b pertenece a esta cuenta)
  useEffect(() => {
    if (!isSupabaseConfigured || !session || !unlocked) return;
    let mounted = true;
    setMembershipLoading(true);

    const resolveMembership = async () => {
      // 1. Si vino por link de invitación (?join=CODE), unirlo como user_b automáticamente
      if (joinCode) {
        const summary = await fetchSpaceSummary(joinCode);
        if (summary.exists) {
          const allBefore = await getUserMemberships(session.user.id);
          const already = allBefore.find((m) => m.space_id === joinCode);
          const role: UserId = already ? already.role : 'user_b';
          await saveUserMembership(session.user.id, joinCode, role);
          const allAfter = await getUserMemberships(session.user.id);
          clearJoinParamFromUrl();
          if (!mounted) return;
          setMemberships(allAfter);
          store.setActiveUserId(role);
          setSpaceId(joinCode);
          setMembershipLoading(false);
          if (localStorage.getItem(`dic2nary_profile_done_${session.user.id}`) === '1') {
            setProfileDone(true);
            if (!sessionStorage.getItem('dic2nary_intro_shown')) {
              sessionStorage.setItem('dic2nary_intro_shown', '1');
              setShowIntro(true);
            }
          } else {
            setProfileDone(false);
          }
          return;
        }
      }

      // 2. Cargar todos los diccionarios de esta cuenta y abrir el último activo
      const all = await getUserMemberships(session.user.id);
      if (!mounted) return;
      setMemberships(all);
      if (all.length > 0) {
        const savedLast = localStorage.getItem('dic2nary_last_space_id');
        const pick = (savedLast ? all.find((m) => m.space_id === savedLast) : null) ?? all[0];
        store.setActiveUserId(pick.role);
        setSpaceId(pick.space_id);
        const done = localStorage.getItem(`dic2nary_profile_done_${session.user.id}`) === '1';
        setProfileDone(done);
        if (done && !sessionStorage.getItem('dic2nary_intro_shown')) {
          sessionStorage.setItem('dic2nary_intro_shown', '1');
          setShowIntro(true);
        }
      } else {
        setSpaceId(null);
      }
      setMembershipLoading(false);
    };

    void resolveMembership();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, unlocked]);

  // Si el perfil ya fue configurado en Supabase (otra sesión, recarga o APK nuevo), no repetir onboarding
  useEffect(() => {
    if (!store.spaceLoaded || !spaceId || profileDone) return;
    const me = state.users[activeUserId];
    const alreadyConfigured =
      Boolean(me?.onboardingCompleted) ||
      Boolean(me?.photoUrl) ||
      Boolean(me?.bio) ||
      (Boolean(me?.name) && me.name !== 'Persona 1' && me.name !== 'Persona 2');

    if (alreadyConfigured) {
      if (session) {
        localStorage.setItem(`dic2nary_profile_done_${session.user.id}`, '1');
      }
      localStorage.setItem('dic2nary_profile_done_v1', '1');
      setProfileDone(true);
    }
  }, [store.spaceLoaded, spaceId, profileDone, state.users, activeUserId, session]);

  const handleCreateSpace = async (newSpaceId: string, title: string) => {
    if (!session) return;
    const initial = {
      ...INITIAL_STATE,
      theme: { ...INITIAL_STATE.theme, notebookTitle: title },
      updatedAt: new Date().toISOString(),
    };
    await saveRemoteState(newSpaceId, initial);
    await saveUserMembership(session.user.id, newSpaceId, 'user_a');
    setMemberships(await getUserMemberships(session.user.id));
    store.setActiveUserId('user_a');
    setSpaceId(newSpaceId);
    setProfileDone(false);
  };

  const handleJoinSpace = async (targetSpaceId: string) => {
    if (!session) return;
    await saveUserMembership(session.user.id, targetSpaceId, 'user_b');
    setMemberships(await getUserMemberships(session.user.id));
    store.setActiveUserId('user_b');
    setSpaceId(targetSpaceId);
    setProfileDone(false);
  };

  const handleSwitchSpace = (targetSpaceId: string, role: UserId) => {
    store.setActiveUserId(role);
    setSpaceId(targetSpaceId);
    setCustomizerOpen(false);
  };

  const handleLeaveSpace = async (targetSpaceId: string) => {
    if (!session) return;
    await removeUserMembership(session.user.id, targetSpaceId);
    const updated = await getUserMemberships(session.user.id);
    setMemberships(updated);
    if (spaceId === targetSpaceId) {
      if (updated.length > 0) {
        store.setActiveUserId(updated[0].role);
        setSpaceId(updated[0].space_id);
      } else {
        setSpaceId(null);
        setCustomizerOpen(false);
      }
    }
  };

  const handleUnlocked = () => {
    setUnlocked(true);
  };

  const handleProfileOnboardingComplete = (
    chosenId: UserId,
    patch: Partial<typeof activeUser>
  ) => {
    store.setActiveUserId(chosenId);
    store.updateProfile(chosenId, { ...patch, onboardingCompleted: true });
    if (session) {
      localStorage.setItem(`dic2nary_profile_done_${session.user.id}`, '1');
    }
    localStorage.setItem('dic2nary_profile_done_v1', '1');
    sessionStorage.setItem('dic2nary_intro_shown', '1');
    setProfileDone(true);
    setShowIntro(true);
  };

  const handleToggleBiometric = async () => {
    if (biometricEnabled) {
      disableBiometric();
      setBiometricEnabled(false);
      return;
    }
    const uid = session?.user.id || activeUserId;
    const email = session?.user.email || `${activeUser.name}@dic2nary.local`;
    const ok = await registerBiometricPasskey(uid, email);
    if (ok) setBiometricEnabled(true);
  };

  const handleSignOut = async () => {
    setCustomizerOpen(false);
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUnlocked(false);
    setShowIntro(false);
    setSpaceId(null);
  };

  const selectedWord = selectedWordId
    ? state.words.find((w) => w.id === selectedWordId) ?? null
    : null;
  const editingWord = editingWordId
    ? state.words.find((w) => w.id === editingWordId) ?? null
    : null;

  const corkboardStickers = state.placedStickers.filter((s) => s.target === 'corkboard');
  const selectedWordStickers = selectedWord
    ? state.placedStickers.filter((s) => s.target === selectedWord.id)
    : [];

  // 1. Cargando sesión, membresía o datos remotos del diccionario
  if (!authReady || membershipLoading || (isSupabaseConfigured && spaceId && !store.spaceLoaded)) {
    return (
      <div
        className={`flex min-h-[100dvh] items-center justify-center paper-${state.theme.paper}`}
      >
        <span className="font-heading text-2xl font-bold opacity-55 animate-pulse">
          {state.theme.notebookTitle}
        </span>
      </div>
    );
  }

  // 2. Login (Supabase Auth + Huella / Face ID + recuperación de contraseña)
  if (isSupabaseConfigured && (!session || !unlocked || passwordRecovery)) {
    return (
      <div className={`min-h-[100dvh] paper-${state.theme.paper} transition-colors`}>
        <AuthGate
          notebookTitle={state.theme.notebookTitle}
          inviteTitle={inviteTitle}
          users={state.users}
          hasActiveSession={Boolean(session)}
          sessionEmail={session?.user.email}
          biometricSupported={biometricSupported}
          biometricEnabled={biometricEnabled}
          isPasswordRecovery={passwordRecovery}
          onUnlocked={handleUnlocked}
          onPasswordRecoveryDone={() => setPasswordRecovery(false)}
          onBiometricEnabledChange={setBiometricEnabled}
        />
      </div>
    );
  }

  // 3. Crear diccionario nuevo o unirse por link (si todavía no pertenece a ninguno)
  if (isSupabaseConfigured && !spaceId) {
    return (
      <div className={`min-h-[100dvh] paper-${state.theme.paper} transition-colors`}>
        <SpaceLobby
          userEmail={session?.user.email}
          onCreateSpace={handleCreateSpace}
          onJoinSpace={handleJoinSpace}
        />
      </div>
    );
  }

  // 4. Onboarding: Paso 01 (Perfil) + Paso 02 (Estética y personaje favorito)
  if (!profileDone) {
    return (
      <div className={`relative min-h-[100dvh] paper-${state.theme.paper} transition-colors`}>
        <CharacterStage
          theme={state.theme.characterTheme}
          mascot={state.mascot}
          users={state.users}
          activeUserId={activeUserId}
          onPet={store.petMascot}
          onFeed={store.feedMascot}
          onSendMessage={store.sendMascotMessage}
        />
        <div className="relative z-10">
          <ProfileOnboarding
            users={state.users}
            initialUserId={activeUserId}
            lockSlot={Boolean(isSupabaseConfigured && session)}
            theme={state.theme}
            pet={state.mascot?.pet}
            onUpdateTheme={store.updateTheme}
            onSetPet={store.setTamagotchiPet}
            onComplete={handleProfileOnboardingComplete}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col paper-${state.theme.paper} transition-colors`}
    >
      {/* Escenario vivo del personaje elegido (fondo atmosférico + mascota Tamagotchi) */}
      <CharacterStage
        theme={state.theme.characterTheme}
        mascot={state.mascot}
        users={state.users}
        activeUserId={activeUserId}
        onPet={store.petMascot}
        onFeed={store.feedMascot}
        onSendMessage={store.sendMascotMessage}
      />

      {/* 5. Animación de bienvenida con sus dos fotos de perfil */}
      {showIntro && (
        <WelcomeIntro
          notebookTitle={state.theme.notebookTitle}
          users={state.users}
          activeUser={activeUser}
          onFinish={() => setShowIntro(false)}
        />
      )}

      {/* Controles superiores flotantes */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-40">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 pt-[max(0.85rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={() => {
              if (isSupabaseConfigured && session) {
                setCustomizerOpen(true);
              } else {
                store.setActiveUserId(activeUserId === 'user_a' ? 'user_b' : 'user_a');
              }
            }}
            className="glass-dock pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full pr-3.5 pl-1.5 text-xs font-semibold transition active:scale-95"
            title={
              isSupabaseConfigured && session
                ? `Tu perfil: ${activeUser.name}`
                : `Activo: ${activeUser.name}. Toca para cambiar a ${otherUser.name}`
            }
          >
            <UserAvatar user={activeUser} size="sm" />
            <span>{activeUser.name}</span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                syncStatus === 'local'
                  ? 'bg-amber-400'
                  : syncStatus === 'syncing'
                    ? 'bg-sky-400 animate-pulse'
                    : 'bg-emerald-500'
              }`}
              title={
                syncStatus === 'local'
                  ? 'Modo local'
                  : syncStatus === 'syncing'
                    ? 'Sincronizando...'
                    : 'Conectado en vivo'
              }
            />
          </button>

          <button
            type="button"
            onClick={() => setCustomizerOpen(true)}
            className="glass-dock pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95"
            title="Tema, papel, invitación y cuenta"
            aria-label="Personalizar"
          >
            <Palette className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Lienzo principal con margen superior seguro para no chocar con los botones flotantes */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pt-[calc(5rem+env(safe-area-inset-top))] pb-36 sm:px-8">
        {tab === 'corkboard' && (
          <CorkboardView
            theme={state.theme}
            spaceId={spaceId}
            users={state.users}
            activeUserId={activeUserId}
            words={state.words}
            postIts={state.postIts}
            doodleDataUrl={state.doodleDataUrl}
            weeklyPromptIndex={state.weeklyPromptIndex}
            stickerLibrary={state.stickerLibrary}
            corkboardStickers={corkboardStickers}
            onUpdateMood={(uid, moodEmoji, moodText) =>
              store.updateProfile(uid, { moodEmoji, moodText })
            }
            onUpdateNickname={(uid, nickname) => store.updateProfile(uid, { nickname })}
            onAddPostIt={store.addPostIt}
            onDeletePostIt={store.deletePostIt}
            onSaveDoodle={store.setDoodle}
            onNextPrompt={store.nextWeeklyPrompt}
            onOpenWord={(id) => setSelectedWordId(id)}
            onQuickAddWord={() => setWordFormOpen(true)}
            onGoDictionary={() => setTab('dictionary')}
            onPlaceSticker={(assetId) => store.placeSticker(assetId, 'corkboard')}
            onUpdateSticker={store.updatePlacedSticker}
            onRemoveSticker={store.removePlacedSticker}
          />
        )}

        {tab === 'dictionary' && (
          <DictionaryView
            words={state.words}
            users={state.users}
            onSelectWord={(id) => setSelectedWordId(id)}
            onAddWord={() => setWordFormOpen(true)}
          />
        )}

        {tab === 'stickers' && (
          <StickerStudioView
            library={state.stickerLibrary}
            onCreateSticker={store.addCustomSticker}
            onPlaceOnCorkboard={(assetId) => store.placeSticker(assetId, 'corkboard')}
          />
        )}

        {tab === 'quiz' && (
          <Suspense fallback={<div className="py-16 text-center text-xs opacity-55">Cargando...</div>}>
            <QuizView
              words={state.words}
              users={state.users}
              activeUserId={activeUserId}
              hearMeOutItems={state.hearMeOut ?? []}
              onVoteHearMeOut={store.voteHearMeOut}
            />
          </Suspense>
        )}
      </main>

      {/* Cápsula flotante inferior */}
      <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <nav
          aria-label="Navegación principal"
          className="glass-dock pointer-events-auto flex items-center gap-1 rounded-full px-2 py-1.5"
        >
          <button
            type="button"
            onClick={() => setTab('corkboard')}
            className={`flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
              tab === 'corkboard' ? 'accent-soft-badge' : 'opacity-65 hover:opacity-100'
            }`}
            aria-label="Recorrido"
          >
            <Compass className="h-4 w-4" />
            <span className="hidden sm:inline">Hoy</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('dictionary')}
            className={`flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
              tab === 'dictionary' ? 'accent-soft-badge' : 'opacity-65 hover:opacity-100'
            }`}
            aria-label="Diccionario A-Z"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">A–Z</span>
          </button>

          <button
            type="button"
            onClick={() => setWordFormOpen(true)}
            className="accent-btn mx-1 flex h-11 w-11 items-center justify-center rounded-full shadow-md"
            aria-label="Nueva palabra"
            title="Agregar palabra"
          >
            <Plus className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setTab('stickers')}
            className={`flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
              tab === 'stickers' ? 'accent-soft-badge' : 'opacity-65 hover:opacity-100'
            }`}
            aria-label="Stickers"
          >
            <Sticker className="h-4 w-4" />
            <span className="hidden sm:inline">Stickers</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('quiz')}
            className={`flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
              tab === 'quiz' ? 'accent-soft-badge' : 'opacity-65 hover:opacity-100'
            }`}
            aria-label="Juego"
          >
            <Gamepad2 className="h-4 w-4" />
            <span className="hidden sm:inline">Juego</span>
          </button>
        </nav>
      </div>

      {/* Bottom sheets */}
      {customizerOpen && (
        <Suspense fallback={null}>
          <ThemeCustomizer
            open={customizerOpen}
            onClose={() => setCustomizerOpen(false)}
            theme={state.theme}
            onUpdateTheme={store.updateTheme}
            pet={state.mascot?.pet}
            onSetPet={store.setTamagotchiPet}
            users={state.users}
            activeUserId={activeUserId}
            onUpdateProfile={store.updateProfile}
            onExportJson={store.exportBackupJson}
            onResetDemo={store.resetDemo}
            authEmail={session?.user.email}
            spaceId={spaceId}
            memberships={memberships}
            onSwitchSpace={handleSwitchSpace}
            onCreateSpace={handleCreateSpace}
            onJoinSpace={handleJoinSpace}
            onLeaveSpace={handleLeaveSpace}
            biometricSupported={biometricSupported}
            biometricEnabled={biometricEnabled}
            onToggleBiometric={handleToggleBiometric}
            onSignOut={handleSignOut}
            canNativeInstall={pwa.canNativeInstall}
            isPwaInstalled={pwa.isInstalled}
            isIos={pwa.isIos}
            onInstallPwa={pwa.promptInstall}
            notifPermission={notifPermission}
            onRequestNotifications={async () => {
              const perm = await requestNotificationPermission();
              setNotifPermission(perm);
            }}
          />
        </Suspense>
      )}

      <WordFormModal
        open={wordFormOpen}
        initialWord={editingWord}
        onClose={() => {
          setWordFormOpen(false);
          setEditingWordId(null);
        }}
        onSubmit={(data) => {
          if (editingWord) {
            store.updateWord(editingWord.id, data);
            setEditingWordId(null);
          } else {
            const created = store.addWord(data);
            setSelectedWordId(created.id);
          }
        }}
      />

      <WordDetailModal
        word={selectedWord}
        users={state.users}
        activeUserId={activeUserId}
        stickerLibrary={state.stickerLibrary}
        wordStickers={selectedWordStickers}
        onClose={() => setSelectedWordId(null)}
        onToggleFavorite={store.toggleFavorite}
        onToggleReaction={store.toggleReaction}
        onAddCounterDef={store.addCounterDefinition}
        onAddMarginNote={store.addMarginNote}
        onEditWord={(w) => {
          setEditingWordId(w.id);
          setWordFormOpen(true);
        }}
        onDeleteWord={store.deleteWord}
        onPlaceSticker={(assetId, wordId) => store.placeSticker(assetId, wordId)}
        onUpdateSticker={store.updatePlacedSticker}
        onRemoveSticker={store.removePlacedSticker}
      />
    </div>
  );
}

export default App;
