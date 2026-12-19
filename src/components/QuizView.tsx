import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import type {
  HearMeOutItem,
  HearMeOutVote,
  UserId,
  UserProfile,
  WordEntry,
} from '../types';
import type { HearMeOutCandidate } from '../lib/hearMeOutCatalog';
import { HearMeOutGame } from './HearMeOutGame';

interface QuizViewProps {
  words: WordEntry[];
  users: Record<UserId, UserProfile>;
  activeUserId: UserId;
  hearMeOutItems: HearMeOutItem[];
  onVoteHearMeOut: (candidate: HearMeOutCandidate, vote: HearMeOutVote, note?: string) => void;
}

type GameTab = 'hearmeout' | 'quiz';
type QuizMode = 'guess-term' | 'guess-author';

export const QuizView: React.FC<QuizViewProps> = ({
  words,
  users,
  activeUserId,
  hearMeOutItems,
  onVoteHearMeOut,
}) => {
  const [gameTab, setGameTab] = useState<GameTab>('hearmeout');
  const [mode, setMode] = useState<QuizMode>('guess-term');
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const currentWord = useMemo(() => {
    if (words.length === 0) return null;
    return words[round % words.length];
  }, [words, round]);

  const termOptions = useMemo(() => {
    if (!currentWord) return [];
    const others = words
      .filter((w) => w.id !== currentWord.id)
      .slice(0, 3)
      .map((w) => w.term);
    const list = [currentWord.term, ...others];
    return list.sort((a, b) => ((a.length + round) % 5) - ((b.length + round) % 5));
  }, [currentWord, words, round]);

  if (gameTab === 'hearmeout') {
    return (
      <div className="animate-page-enter flex flex-1 flex-col space-y-5">
        <div className="space-y-3 border-b ink-divider pb-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-heading text-4xl font-bold tracking-tight">Juego</h1>
            <div className="subtle-surface inline-flex rounded-full p-0.5">
              <button
                type="button"
                onClick={() => setGameTab('hearmeout')}
                className="accent-btn inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
              >
                <Flame className="h-3 w-3" />
                Hear Me Out
              </button>
              <button
                type="button"
                onClick={() => setGameTab('quiz')}
                className="rounded-full px-3 py-1 text-[11px] font-semibold opacity-70 hover:opacity-100"
              >
                Quiz
              </button>
            </div>
          </div>
          <p className="text-xs opacity-65">
            Smash o Pass con personajes y famosos al azar · descubre los gustos de cada uno
          </p>
        </div>

        <HearMeOutGame
          items={hearMeOutItems}
          users={users}
          activeUserId={activeUserId}
          onVote={onVoteHearMeOut}
        />
      </div>
    );
  }

  if (words.length < 2) {
    return (
      <div className="animate-page-enter flex flex-1 flex-col space-y-5">
        <div className="flex items-center justify-between gap-2 border-b ink-divider pb-4">
          <h1 className="font-heading text-4xl font-bold tracking-tight">Juego</h1>
          <div className="subtle-surface inline-flex rounded-full p-0.5">
            <button
              type="button"
              onClick={() => setGameTab('hearmeout')}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold opacity-70 hover:opacity-100"
            >
              <Flame className="h-3 w-3" />
              Hear Me Out
            </button>
            <button
              type="button"
              onClick={() => setGameTab('quiz')}
              className="accent-btn rounded-full px-3 py-1 text-[11px] font-semibold"
            >
              Quiz
            </button>
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <Sparkles className="mb-3 h-7 w-7 opacity-55" />
          <h2 className="font-heading text-3xl font-bold">Mini-Quiz</h2>
          <p className="mt-2 max-w-xs text-sm opacity-70">
            Agreguen al menos 2 palabras al diccionario para empezar a jugar.
          </p>
        </div>
      </div>
    );
  }

  if (!currentWord) return null;

  const correctAnswer = mode === 'guess-term' ? currentWord.term : currentWord.authorId;
  const isCorrect = selected !== null && selected === correctAnswer;

  const handleChoose = (answer: string) => {
    if (selected !== null) return;
    setSelected(answer);
    setAnsweredCount((c) => c + 1);
    if (answer === correctAnswer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    setSelected(null);
    setRound((r) => r + 1);
  };

  return (
    <div className="animate-page-enter flex flex-1 flex-col justify-between space-y-6">
      {/* Cabecera minimalista + selector de modo */}
      <div className="space-y-4 border-b ink-divider pb-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-heading text-4xl font-bold tracking-tight">Juego</h1>
          <div className="flex items-center gap-2">
            <div className="subtle-surface inline-flex rounded-full p-0.5">
              <button
                type="button"
                onClick={() => setGameTab('hearmeout')}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold opacity-70 hover:opacity-100"
              >
                <Flame className="h-3 w-3" />
                Hear Me Out
              </button>
              <button
                type="button"
                onClick={() => setGameTab('quiz')}
                className="accent-btn rounded-full px-2.5 py-1 text-[11px] font-semibold"
              >
                Quiz
              </button>
            </div>
            <span className="accent-soft-badge inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold">
              <Award className="h-3.5 w-3.5" />
              {score}/{answeredCount}
            </span>
          </div>
        </div>

        <div className="flex gap-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('guess-term');
              setSelected(null);
            }}
            className={`border-b-2 pb-1.5 transition ${
              mode === 'guess-term' ? 'opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
            }`}
            style={mode === 'guess-term' ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : undefined}
          >
            ¿Qué palabra es?
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('guess-author');
              setSelected(null);
            }}
            className={`border-b-2 pb-1.5 transition ${
              mode === 'guess-author' ? 'opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
            }`}
            style={mode === 'guess-author' ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : undefined}
          >
            ¿Quién la inventó?
          </button>
        </div>
      </div>

      {/* Pregunta directa sobre el papel (sin cajas) */}
      <div className="flex flex-1 flex-col justify-center space-y-7 py-2">
        {mode === 'guess-term' ? (
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-50">
              Adivina por su definición
            </span>
            <p className="font-heading mt-3 text-3xl font-semibold leading-snug sm:text-4xl">
              “{currentWord.definition}”
            </p>
            {currentWord.origin && (
              <p className="mt-3 text-xs italic opacity-65">Pista: {currentWord.origin}</p>
            )}
          </div>
        ) : (
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-50">
              ¿Quién la registró?
            </span>
            <p className="font-heading mt-2 text-4xl font-bold sm:text-5xl">{currentWord.term}</p>
            <p className="mt-3 text-base leading-relaxed opacity-80">{currentWord.definition}</p>
          </div>
        )}

        {/* Opciones limpias */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {mode === 'guess-term'
            ? termOptions.map((option) => {
                const isChosen = selected === option;
                const isRight = option === correctAnswer;
                let style = 'subtle-surface hover:brightness-95 border-transparent';
                if (selected !== null) {
                  if (isRight) style = 'border-emerald-500 bg-emerald-500/15 font-bold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/15';
                  else style = 'border-transparent subtle-surface opacity-40';
                }
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleChoose(option)}
                    className={`min-h-13 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition active:scale-[0.98] ${style}`}
                  >
                    {option}
                  </button>
                );
              })
            : (['user_a', 'user_b'] as UserId[]).map((uid) => {
                const u = users[uid];
                const isChosen = selected === uid;
                const isRight = uid === correctAnswer;
                let style = 'subtle-surface hover:brightness-95 border-transparent';
                if (selected !== null) {
                  if (isRight) style = 'border-emerald-500 bg-emerald-500/15 font-bold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/15';
                  else style = 'border-transparent subtle-surface opacity-40';
                }
                return (
                  <button
                    key={uid}
                    type="button"
                    onClick={() => handleChoose(uid)}
                    className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition active:scale-[0.98] ${style}`}
                  >
                    <span className="text-2xl">{u.avatar}</span>
                    <span className="font-semibold">{u.name}</span>
                  </button>
                );
              })}
        </div>

        {/* Feedback fluido */}
        {selected !== null && (
          <div className="animate-sheet-up flex flex-wrap items-center justify-between gap-3 border-t ink-divider pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>¡Exacto! ✨</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  <span>
                    Era{' '}
                    <strong>
                      {mode === 'guess-term'
                        ? currentWord.term
                        : `${users[currentWord.authorId].avatar} ${users[currentWord.authorId].name}`}
                    </strong>
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="accent-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
