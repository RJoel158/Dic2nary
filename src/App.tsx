import { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Gamepad2,
  Palette,
  Plus,
  Sticker,
} from 'lucide-react';
import { CorkboardView } from './components/CorkboardView';
import { DictionaryView } from './components/DictionaryView';
import { QuizView } from './components/QuizView';
import { StickerStudioView } from './components/StickerStudioView';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import { WordDetailModal } from './components/WordDetailModal';
import { WordFormModal } from './components/WordFormModal';
import { FONTS, PALETTES } from './data/themes';
import { useDic2naryStore } from './hooks/useDic2naryStore';

type TabId = 'corkboard' | 'dictionary' | 'stickers' | 'quiz';

export function App() {
  const store = useDic2naryStore();
  const { state, activeUserId, activeUser, otherUser, syncStatus } = store;

  const [tab, setTab] = useState<TabId>('corkboard');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [wordFormOpen, setWordFormOpen] = useState(false);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);

  useEffect(() => {
    const palette = PALETTES[state.theme.palette] ?? PALETTES.cream;
    const font = FONTS.find((f) => f.id === state.theme.font) ?? FONTS[0];
    const root = document.documentElement;

    Object.entries(palette.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    root.style.setProperty('--font-heading', font.heading);
    root.style.setProperty('--font-body', font.body);
  }, [state.theme.palette, state.theme.font]);

  const selectedWord = selectedWordId
    ? state.words.find((w) => w.id === selectedWordId) ?? null
    : null;

  const corkboardStickers = state.placedStickers.filter((s) => s.target === 'corkboard');
  const selectedWordStickers = selectedWord
    ? state.placedStickers.filter((s) => s.target === selectedWord.id)
    : [];

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col paper-${state.theme.paper} transition-colors`}
    >
      {/* Controles superiores flotantes (cero barra web con bordes) */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-40">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 pt-[max(0.85rem,env(safe-area-inset-top))]">
          {/* Switcher de usuario + punto discreto de estado */}
          <button
            type="button"
            onClick={() => store.setActiveUserId(activeUserId === 'user_a' ? 'user_b' : 'user_a')}
            className="glass-dock pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full pr-3.5 pl-2 text-xs font-semibold transition active:scale-95"
            title={`Activo: ${activeUser.name}. Toca para cambiar a ${otherUser.name}`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/5 text-base">
              {activeUser.avatar}
            </span>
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

          {/* Botón flotante de tema */}
          <button
            type="button"
            onClick={() => setCustomizerOpen(true)}
            className="glass-dock pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95"
            title="Tema, papel y perfiles"
            aria-label="Personalizar"
          >
            <Palette className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Lienzo principal a pantalla completa (sin cajas contenedor) */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pt-18 pb-28 sm:px-8">
        {tab === 'corkboard' && (
          <CorkboardView
            theme={state.theme}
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

        {tab === 'quiz' && <QuizView words={state.words} users={state.users} />}
      </main>

      {/* Cápsula flotante inferior estilo app nativa (móvil y desktop) */}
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
      <ThemeCustomizer
        open={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        theme={state.theme}
        onUpdateTheme={store.updateTheme}
        users={state.users}
        onUpdateProfile={store.updateProfile}
        onExportJson={store.exportBackupJson}
        onResetDemo={store.resetDemo}
      />

      <WordFormModal
        open={wordFormOpen}
        onClose={() => setWordFormOpen(false)}
        onSubmit={(data) => {
          const created = store.addWord(data);
          setSelectedWordId(created.id);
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
        onDeleteWord={store.deleteWord}
        onPlaceSticker={(assetId, wordId) => store.placeSticker(assetId, wordId)}
        onUpdateSticker={store.updatePlacedSticker}
        onRemoveSticker={store.removePlacedSticker}
      />
    </div>
  );
}

export default App;
