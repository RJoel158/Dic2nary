import type { AppState, StickerAsset } from '../types';

export const BUILTIN_STICKERS: StickerAsset[] = [
  { id: 'stk-star', label: 'Estrella', kind: 'emoji', content: '⭐', createdBy: 'system' },
  { id: 'stk-heart', label: 'Corazón', kind: 'emoji', content: '💖', createdBy: 'system' },
  { id: 'stk-fire', label: 'Fuego', kind: 'emoji', content: '🔥', createdBy: 'system' },
  { id: 'stk-coffee', label: 'Cafecito', kind: 'emoji', content: '☕', createdBy: 'system' },
  { id: 'stk-laugh', label: 'Risa', kind: 'emoji', content: '🤣', createdBy: 'system' },
  { id: 'stk-sparkles', label: 'Brillitos', kind: 'emoji', content: '✨', createdBy: 'system' },
  { id: 'stk-tape', label: 'Cinta', kind: 'emoji', content: '📌', createdBy: 'system' },
  { id: 'stk-cat', label: 'Michi', kind: 'emoji', content: '🐱', createdBy: 'system' },
  { id: 'stk-ghost', label: 'Fantasmita', kind: 'emoji', content: '👻', createdBy: 'system' },
  { id: 'stk-rainbow', label: 'Arcoíris', kind: 'emoji', content: '🌈', createdBy: 'system' },
  { id: 'stk-pizza', label: 'Pizza', kind: 'emoji', content: '🍕', createdBy: 'system' },
  { id: 'stk-music', label: 'Música', kind: 'emoji', content: '🎧', createdBy: 'system' },
  { id: 'stk-crown', label: 'Corona', kind: 'emoji', content: '👑', createdBy: 'system' },
  { id: 'stk-frog', label: 'Ranita', kind: 'emoji', content: '🐸', createdBy: 'system' },
  { id: 'stk-camera', label: 'Recuerdo', kind: 'emoji', content: '📸', createdBy: 'system' },
  { id: 'stk-flower', label: 'Flor', kind: 'emoji', content: '🌸', createdBy: 'system' },
];

export function normalizeLetter(term: string): string {
  const trimmed = term.trim();
  if (!trimmed) return '#';
  const first = trimmed[0].toUpperCase();
  if (first === 'Ñ') return 'Ñ';
  const clean = first.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return /^[A-Z]$/.test(clean) ? clean : '#';
}

export const INITIAL_STATE: AppState = {
  users: {
    user_a: {
      id: 'user_a',
      name: 'Joel',
      avatar: '🦊',
      color: '#c2410c',
      moodEmoji: '☕',
      moodText: 'Modo cafecito y chisme',
      lastActiveAt: new Date().toISOString(),
    },
    user_b: {
      id: 'user_b',
      name: 'Bestie',
      avatar: '🐰',
      color: '#be185d',
      moodEmoji: '✨',
      moodText: 'Sobreviviendo con memes',
      lastActiveAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
  },
  theme: {
    palette: 'cream',
    paper: 'dots',
    font: 'editorial',
    notebookTitle: 'Dic2nary',
    notebookSubtitle: 'Nuestro diccionario secreto de chistes internos, apodos y recuerdos.',
  },
  words: [
    {
      id: 'w-1',
      term: 'Chismecito táctico',
      letter: 'C',
      phonetic: '/chis·me·sí·to ták·ti·ko/',
      partOfSpeech: 'sustantivo',
      definition:
        'Actualización urgente de 15 minutos que inevitablemente termina durando dos horas y media con capturas de pantalla.',
      example: '«Ven, siéntate que traigo un chismecito táctico nivel rojo.»',
      origin: 'Nació aquella noche que dijimos "solo 5 minutos antes de dormir".',
      tags: ['clásico', 'noche', 'urgente'],
      authorId: 'user_a',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
      favorite: true,
      counterDefinitions: [
        {
          id: 'cd-1',
          authorId: 'user_b',
          text: 'Corrección: siempre empieza con "no es por juzgar, pero..." y requiere bebida caliente.',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
        },
      ],
      marginNotes: [
        {
          id: 'mn-1',
          authorId: 'user_b',
          text: 'Nunca falla, 10/10 recomendado.',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
        },
      ],
      reactions: {
        '🤣': ['user_a', 'user_b'],
        '🔥': ['user_b'],
      },
    },
    {
      id: 'w-2',
      term: 'Modo avión emocional',
      letter: 'M',
      phonetic: '/mó·do a·bjón/',
      partOfSpeech: 'frase',
      definition:
        'Estado temporal en el que desapareces del mundo exterior para recargar batería social, excepto para mandarnos memes.',
      example: '«Hoy ando en modo avión emocional, solo contesto stickers.»',
      origin: 'Un domingo lluvioso después de una semana eterna.',
      tags: ['mood', 'batería social'],
      authorId: 'user_b',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      favorite: false,
      counterDefinitions: [],
      marginNotes: [],
      reactions: {
        '💖': ['user_a'],
      },
    },
    {
      id: 'w-3',
      term: 'Antojo irresponsable',
      letter: 'A',
      phonetic: '/an·tó·ho/',
      partOfSpeech: 'chiste interno',
      definition:
        'Cualquier comida pedida después de las 10 p.m. que justificamos diciendo "nos lo merecemos por existir".',
      example: '«¿Y si aplicamos un antojo irresponsable de tacos?»',
      origin: 'Inspirado en nuestras decisiones financieras cuestionables.',
      tags: ['comida', 'culpable'],
      authorId: 'user_a',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      favorite: true,
      counterDefinitions: [],
      marginNotes: [],
      reactions: {
        '🍕': ['user_a', 'user_b'],
      },
    },
  ],
  stickerLibrary: BUILTIN_STICKERS,
  placedStickers: [
    {
      id: 'ps-1',
      assetId: 'stk-sparkles',
      target: 'corkboard',
      x: 86,
      y: 16,
      rotation: 12,
      scale: 1.25,
      placedBy: 'user_b',
      zIndex: 1,
    },
    {
      id: 'ps-2',
      assetId: 'stk-coffee',
      target: 'corkboard',
      x: 11,
      y: 78,
      rotation: -14,
      scale: 1.15,
      placedBy: 'user_a',
      zIndex: 2,
    },
    {
      id: 'ps-3',
      assetId: 'stk-fire',
      target: 'w-1',
      x: 90,
      y: 18,
      rotation: 15,
      scale: 1.1,
      placedBy: 'user_b',
      zIndex: 1,
    },
  ],
  postIts: [
    {
      id: 'pi-1',
      authorId: 'user_b',
      text: '¡Acuérdate de subir la palabra nueva de ayer antes de que se nos olvide! 📌',
      color: 'yellow',
      rotation: -2,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: 'pi-2',
      authorId: 'user_a',
      text: 'Hoy toca cafecito + actualizar el diccionario ☕✨',
      color: 'pink',
      rotation: 2.5,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
  ],
  weeklyPromptIndex: 0,
  updatedAt: new Date().toISOString(),
};
