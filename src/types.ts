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
  nickname?: string;
  bio?: string;
  favoriteThing?: string;
  avatar: string;
  photoUrl?: string;
  color: string;
  moodEmoji: string;
  moodText: string;
  lastActiveAt: string;
  onboardingCompleted?: boolean;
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
  audioUrl?: string;
  createdBy: 'system' | UserId;
}

export interface PlacedSticker {
  id: string;
  assetId: string;
  target: 'corkboard' | string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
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

export type PaletteId = 'cream' | 'matcha' | 'rose' | 'sunset' | 'midnight';
export type PaperId = 'plain' | 'grid' | 'dots' | 'lined' | 'cork';
export type FontId = 'editorial' | 'handwritten' | 'modern' | 'retro';

export type CharacterDisplayMode = 'both' | 'mascot' | 'backdrop' | 'colors';

export interface CharacterTheme {
  id: string;
  name: string;
  source: 'preset' | 'cartoon' | 'anime' | 'disney' | 'pokemon';
  imageUrl?: string;
  mascotUrl?: string;
  backdropUrl?: string;
  badgeEmoji?: string;
  displayMode?: CharacterDisplayMode;
  darkMode?: boolean;
  accent: string;
  accentSecondary?: string;
  bgPage: string;
  bgCard: string;
  bgSubtle: string;
  textMain: string;
  textMuted: string;
  borderColor: string;
  accentSoft: string;
}

export interface ThemeConfig {
  palette: PaletteId;
  paper: PaperId;
  font: FontId;
  notebookTitle: string;
  notebookSubtitle: string;
  characterTheme?: CharacterTheme;
}

export interface MascotMessage {
  id: string;
  from: UserId;
  text: string;
  createdAt: string;
}

export type PixelMascotId =
  | 'snoopy'
  | 'hellokitty'
  | 'kuromi'
  | 'cinnamoroll'
  | 'mymelody'
  | 'kirby';

export interface TamagotchiPet {
  id: string;
  name: string;
  style: 'pixel' | '3d';
  spriteId?: PixelMascotId;
  pixelUrl: string;
  model3dUrl: string;
  roamEnabled: boolean;
}

export interface MascotState {
  happiness: number; // 0..100
  energy: number; // 0..100
  pet?: TamagotchiPet;
  lastActionText?: string;
  lastActionBy?: UserId;
  lastMessage?: MascotMessage;
  messageHistory?: MascotMessage[];
}

export type HearMeOutCategory = 'mixed' | 'anime' | 'cartoon' | 'celeb';
export type HearMeOutVote = 'smash' | 'pass';

export interface HearMeOutItem {
  id: string;
  name: string;
  subtitle: string;
  imageUrl: string;
  category: Exclude<HearMeOutCategory, 'mixed'>;
  votes: Partial<Record<UserId, HearMeOutVote>>;
  notes?: Partial<Record<UserId, string>>;
  addedAt: string;
}

export interface AppState {
  users: Record<UserId, UserProfile>;
  theme: ThemeConfig;
  words: WordEntry[];
  stickerLibrary: StickerAsset[];
  placedStickers: PlacedSticker[];
  postIts: PostIt[];
  doodleDataUrl?: string;
  mascot?: MascotState;
  hearMeOut?: HearMeOutItem[];
  weeklyPromptIndex: number;
  updatedAt: string;
  lastClientId?: string;
}
