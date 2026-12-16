import type { FontId, PaletteId, PaperId } from '../types';

export interface PaletteMeta {
  id: PaletteId;
  name: string;
  preview: [string, string, string];
  vars: Record<string, string>;
}

export const PALETTES: Record<PaletteId, PaletteMeta> = {
  cream: {
    id: 'cream',
    name: 'Libreta Crema',
    preview: ['#f6efe4', '#c2410c', '#fffdf8'],
    vars: {
      '--bg-page': '#f6efe4',
      '--bg-card': '#fffdf8',
      '--bg-subtle': '#efe5d6',
      '--text-main': '#2c221e',
      '--text-muted': '#6f5e53',
      '--accent': '#c2410c',
      '--accent-soft': '#ffedd5',
      '--border-color': '#e2d4c0',
    },
  },
  matcha: {
    id: 'matcha',
    name: 'Matcha & Papel',
    preview: ['#eef4eb', '#2f6f4e', '#fbfdf9'],
    vars: {
      '--bg-page': '#eef4eb',
      '--bg-card': '#fbfdf9',
      '--bg-subtle': '#dfebda',
      '--text-main': '#1d2d24',
      '--text-muted': '#51695b',
      '--accent': '#2f6f4e',
      '--accent-soft': '#d7f0e1',
      '--border-color': '#cde0c8',
    },
  },
  rose: {
    id: 'rose',
    name: 'Scrapbook Rosa',
    preview: ['#fdf2f6', '#be185d', '#fffbfd'],
    vars: {
      '--bg-page': '#fdf2f6',
      '--bg-card': '#fffbfd',
      '--bg-subtle': '#f8e2eb',
      '--text-main': '#361927',
      '--text-muted': '#7a4d63',
      '--accent': '#be185d',
      '--accent-soft': '#fce7f3',
      '--border-color': '#f0ccdc',
    },
  },
  sunset: {
    id: 'sunset',
    name: 'Atardecer Retro',
    preview: ['#fef3e7', '#d97706', '#fffaf3'],
    vars: {
      '--bg-page': '#fef3e7',
      '--bg-card': '#fffaf3',
      '--bg-subtle': '#fde4c8',
      '--text-main': '#312014',
      '--text-muted': '#7b583f',
      '--accent': '#d97706',
      '--accent-soft': '#fef3c7',
      '--border-color': '#f4cfa4',
    },
  },
  midnight: {
    id: 'midnight',
    name: 'Noche Neón',
    preview: ['#141624', '#f472b6', '#1e2235'],
    vars: {
      '--bg-page': '#141624',
      '--bg-card': '#1e2235',
      '--bg-subtle': '#282d46',
      '--text-main': '#f4f4f8',
      '--text-muted': '#a6adc8',
      '--accent': '#f472b6',
      '--accent-soft': '#3d223c',
      '--border-color': '#323856',
    },
  },
};

export const PAPERS: { id: PaperId; name: string; description: string }[] = [
  { id: 'dots', name: 'Puntos (Bullet)', description: 'Cuaderno de puntos sutiles' },
  { id: 'grid', name: 'Cuadriculado', description: 'Hoja de cuadrícula clásica' },
  { id: 'lined', name: 'Rayado', description: 'Renglones de libreta escolar' },
  { id: 'cork', name: 'Corcho', description: 'Textura cálida de tablero' },
  { id: 'plain', name: 'Liso', description: 'Minimalista sin textura' },
];

export const FONTS: { id: FontId; name: string; heading: string; body: string }[] = [
  {
    id: 'editorial',
    name: 'Editorial',
    heading: "'Fraunces', Georgia, serif",
    body: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: 'handwritten',
    name: 'Diario a Mano',
    heading: "'Caveat', cursive",
    body: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: 'modern',
    name: 'Limpia',
    heading: "'Plus Jakarta Sans', system-ui, sans-serif",
    body: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: 'retro',
    name: 'Máquina Retro',
    heading: "'JetBrains Mono', monospace",
    body: "'JetBrains Mono', monospace",
  },
];

export const WEEKLY_PROMPTS: string[] = [
  'Agrega una palabra que resuma cómo estuvo tu semana.',
  '¿Qué frase repetimos demasiado últimamente? ¡Regístrala!',
  'Inventa un apodo nuevo para un momento random de hoy.',
  'Sube una foto graciosa y ponle su definición oficial.',
  'Graba una nota de voz diciendo tu palabra favorita del diccionario.',
  'Escribe una contra-definición a una palabra vieja que haya creado la otra persona.',
];
