import type { CharacterTheme } from '../types';

export type CharacterSource = 'cartoon' | 'anime' | 'pokemon';

export interface CharacterResult {
  id: string;
  name: string;
  subtitle?: string;
  source: CharacterSource;
  imageUrl: string;
}

// Colección instantánea de personajes icónicos (1 toque, cero espera, colores fieles)
export const ICONIC_CHARACTER_THEMES: CharacterTheme[] = [
  {
    id: 'preset-snoopy',
    name: 'Snoopy',
    source: 'preset',
    badgeEmoji: '🐶',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/en/5/53/Snoopy_Peanuts.png',
    bgPage: '#fbf7ee',
    bgCard: '#ffffff',
    bgSubtle: '#f3ebd8',
    textMain: '#1f1d1a',
    textMuted: '#635c51',
    accent: '#d93829',
    accentSoft: '#fde4e1',
    borderColor: '#e4d8be',
  },
  {
    id: 'preset-hellokitty',
    name: 'Hello Kitty',
    source: 'preset',
    badgeEmoji: '🎀',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/en/0/05/Hello_kitty_character_portrait.png',
    bgPage: '#fff1f5',
    bgCard: '#ffffff',
    bgSubtle: '#ffe0ea',
    textMain: '#381523',
    textMuted: '#8a4c65',
    accent: '#e11d48',
    accentSoft: '#ffe4ec',
    borderColor: '#f8c5d6',
  },
  {
    id: 'preset-kuromi',
    name: 'Kuromi',
    source: 'preset',
    badgeEmoji: '🖤',
    bgPage: '#191426',
    bgCard: '#241d36',
    bgSubtle: '#2f2647',
    textMain: '#f8f4ff',
    textMuted: '#b7a9d4',
    accent: '#f472b6',
    accentSoft: '#41213d',
    borderColor: '#3f335c',
  },
  {
    id: 'preset-cinnamoroll',
    name: 'Cinnamoroll',
    source: 'preset',
    badgeEmoji: '☁️',
    bgPage: '#eef7ff',
    bgCard: '#ffffff',
    bgSubtle: '#dceeff',
    textMain: '#172b42',
    textMuted: '#537294',
    accent: '#3b82f6',
    accentSoft: '#dbeafe',
    borderColor: '#c3dffb',
  },
  {
    id: 'preset-totoro',
    name: 'Totoro',
    source: 'preset',
    badgeEmoji: '🌿',
    bgPage: '#eef3eb',
    bgCard: '#fbfdf9',
    bgSubtle: '#dfe9da',
    textMain: '#222b23',
    textMuted: '#566959',
    accent: '#3f7d58',
    accentSoft: '#d8f0e1',
    borderColor: '#cad9c4',
  },
  {
    id: 'preset-stitch',
    name: 'Stitch',
    source: 'preset',
    badgeEmoji: '🌺',
    bgPage: '#edf4ff',
    bgCard: '#ffffff',
    bgSubtle: '#d8e7ff',
    textMain: '#152544',
    textMuted: '#4c6594',
    accent: '#2563eb',
    accentSoft: '#dbeafe',
    borderColor: '#bfd4fb',
  },
  {
    id: 'preset-kirby',
    name: 'Kirby',
    source: 'preset',
    badgeEmoji: '⭐',
    bgPage: '#fff0f6',
    bgCard: '#fffcfe',
    bgSubtle: '#ffdce9',
    textMain: '#3b152a',
    textMuted: '#8a4c6e',
    accent: '#ec4899',
    accentSoft: '#fce7f3',
    borderColor: '#f8c3d9',
  },
  {
    id: 'preset-pikachu',
    name: 'Pikachu',
    source: 'preset',
    badgeEmoji: '⚡',
    imageUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    bgPage: '#fef9e3',
    bgCard: '#fffef7',
    bgSubtle: '#fdefbe',
    textMain: '#2e2208',
    textMuted: '#7a6121',
    accent: '#d97706',
    accentSoft: '#fef3c7',
    borderColor: '#f3dc8a',
  },
];

export async function searchCharacters(
  query: string,
  source: CharacterSource
): Promise<CharacterResult[]> {
  const q = query.trim();
  if (!q) return [];

  // 1. Caricaturas, Sanrio, Disney, Series, Cine (Wikipedia con pilicense=any y CORS origin=*)
  if (source === 'cartoon') {
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(q)}&gsrlimit=8` +
      `&prop=pageimages|description&piprop=thumbnail&pilicense=any&pithumbsize=240` +
      `&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid: number;
            title: string;
            description?: string;
            thumbnail?: { source?: string };
          }
        >;
      };
    };
    const pages = Object.values(json.query?.pages ?? {});
    return pages
      .filter((p) => Boolean(p.thumbnail?.source))
      .slice(0, 6)
      .map((p) => ({
        id: `wiki-${p.pageid}`,
        name: p.title,
        subtitle: p.description,
        source: 'cartoon' as const,
        imageUrl: p.thumbnail!.source!,
      }));
  }

  // 2. Anime y Manga via AniList GraphQL (rápido, sin rate limit agresivo, alta resolución)
  if (source === 'anime') {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        query: `query ($search: String) {
          Page(perPage: 6) {
            characters(search: $search, sort: FAVOURITES_DESC) {
              id
              name { full }
              image { large medium }
              media(perPage: 1, sort: POPULARITY_DESC) {
                nodes { title { romaji } }
              }
            }
          }
        }`,
        variables: { search: q },
      }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: {
        Page?: {
          characters?: Array<{
            id: number;
            name: { full: string };
            image?: { large?: string; medium?: string };
            media?: { nodes?: Array<{ title?: { romaji?: string } }> };
          }>;
        };
      };
    };
    return (json.data?.Page?.characters ?? [])
      .filter((c) => Boolean(c.image?.medium || c.image?.large))
      .map((c) => ({
        id: `anilist-${c.id}`,
        name: c.name.full,
        subtitle: c.media?.nodes?.[0]?.title?.romaji,
        source: 'anime' as const,
        imageUrl: c.image!.medium || c.image!.large!,
      }));
  }

  // 3. Pokémon via PokeAPI
  const slug = q.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!slug) return [];
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(slug)}`);
  if (!res.ok) return [];
  const p = (await res.json()) as {
    id: number;
    name: string;
    types?: Array<{ type: { name: string } }>;
    sprites?: {
      other?: {
        'official-artwork'?: { front_default?: string };
      };
      front_default?: string;
    };
  };
  const img =
    p.sprites?.other?.['official-artwork']?.front_default || p.sprites?.front_default || '';
  if (!img) return [];
  const titleName = p.name.charAt(0).toUpperCase() + p.name.slice(1);
  return [
    {
      id: `pokemon-${p.id}`,
      name: titleName,
      subtitle: p.types?.map((t) => t.type.name).join(' · '),
      source: 'pokemon',
      imageUrl: img,
    },
  ];
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) =>
    lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) =>
    Math.round(255 * x)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rN = r / 255;
  const gN = g / 255;
  const bN = b / 255;
  const max = Math.max(rN, gN, bN);
  const min = Math.min(rN, gN, bN);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rN:
        h = (gN - bN) / d + (gN < bN ? 6 : 0);
        break;
      case gN:
        h = (bN - rN) / d + 2;
        break;
      case bN:
        h = (rN - gN) / d + 4;
        break;
    }
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

function hashHue(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 360;
  }
  return Math.abs(hash);
}

async function extractDominantHue(imageUrl: string, fallbackName: string): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 24;
        canvas.height = 24;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(hashHue(fallbackName));
          return;
        }
        ctx.drawImage(img, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;
        let bestSat = -1;
        let bestHue = hashHue(fallbackName);

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
          if (l > 18 && l < 82 && s > bestSat) {
            bestSat = s;
            bestHue = h;
          }
        }
        resolve(bestHue);
      } catch {
        resolve(hashHue(fallbackName));
      }
    };
    img.onerror = () => resolve(hashHue(fallbackName));
    img.src = imageUrl;
  });
}

export async function buildCharacterTheme(
  char: CharacterResult,
  darkMode = false
): Promise<CharacterTheme> {
  const hue = await extractDominantHue(char.imageUrl, char.name);

  if (darkMode) {
    return {
      id: char.id,
      name: char.name,
      source: char.source,
      imageUrl: char.imageUrl,
      bgPage: hslToHex(hue, 28, 11),
      bgCard: hslToHex(hue, 26, 16),
      bgSubtle: hslToHex(hue, 24, 21),
      textMain: hslToHex(hue, 20, 95),
      textMuted: hslToHex(hue, 18, 72),
      accent: hslToHex(hue, 78, 62),
      accentSoft: hslToHex(hue, 40, 22),
      borderColor: hslToHex(hue, 24, 28),
    };
  }

  return {
    id: char.id,
    name: char.name,
    source: char.source,
    imageUrl: char.imageUrl,
    bgPage: hslToHex(hue, 38, 94),
    bgCard: hslToHex(hue, 40, 98),
    bgSubtle: hslToHex(hue, 32, 89),
    textMain: hslToHex(hue, 32, 16),
    textMuted: hslToHex(hue, 20, 42),
    accent: hslToHex(hue, 72, 42),
    accentSoft: hslToHex(hue, 70, 90),
    borderColor: hslToHex(hue, 28, 82),
  };
}
