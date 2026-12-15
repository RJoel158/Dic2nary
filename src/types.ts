export type UserId = 'user_a' | 'user_b';

export type PartOfSpeech =
  | 'sustantivo'
  | 'verbo'
  | 'adjetivo'
  | 'frase'
  | 'apodo'
  | 'chiste interno';

export interface UserProfile {
  id: UserId;
  name: string;
  avatar: string;
  photoUrl?: string;
  color: string;
  moodEmoji: string;
  moodText: string;
  lastActiveAt: string;
}

export interface CounterDefinition {
  id: string;
  authorId: UserId;
  text: string;
  example?: string;
  createdAt: string;
}

export interface MarginNote {
  id: string;
  authorId: UserId;
  text: string;
  createdAt: string;
}

export interface WordEntry {
  id: string;
  term: string;
  letter: string;
  phonetic?: string;
  partOfSpeech: PartOfSpeech;
  definition: string;
  example?: string;
  origin?: string;
  imageUrl?: string;
  voiceNoteUrl?: string;
  tags: string[];
  authorId: UserId;
  createdAt: string;
  favorite?: boolean;
  counterDefinitions: CounterDefinition[];
  marginNotes: MarginNote[];
  reactions: Record<string, UserId[]>;
}

export interface StickerAsset {
  id: string;
  label: string;
  kind: 'emoji' | 'image';
  content: string;
  createdBy: 'system' | UserId;
}

export interface PlacedSticker {
  id: string;
  assetId: string;
  target: 'corkboard' | string; // 'corkboard' or a WordEntry id
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  rotation: number; // degrees
  scale: number; // 0.6..2
  placedBy: UserId;
  zIndex: number;
}

export type PostItColor = 'yellow' | 'pink' | 'mint' | 'sky' | 'lavender';

export interface PostIt {
  id: string;
  authorId: UserId;
  text: string;
  color: PostItColor;
  rotation: number;
  createdAt: string;
}

export type PaletteId = 'cream' | 'matcha' | 'rose' | 'midnight' | 'sunset';
export type PaperId = 'plain' | 'grid' | 'dots' | 'lined' | 'cork';
export type FontId = 'editorial' | 'handwritten' | 'modern' | 'retro';

export interface ThemeConfig {
  palette: PaletteId;
  paper: PaperId;
  font: FontId;
  notebookTitle: string;
  notebookSubtitle: string;
}

export interface AppState {
  users: Record<UserId, UserProfile>;
  theme: ThemeConfig;
  words: WordEntry[];
  stickerLibrary: StickerAsset[];
  placedStickers: PlacedSticker[];
  postIts: PostIt[];
  doodleDataUrl?: string;
  weeklyPromptIndex: number;
  updatedAt: string;
  lastClientId?: string;
}
