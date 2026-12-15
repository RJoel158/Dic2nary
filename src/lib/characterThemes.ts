import type { CharacterDisplayMode, CharacterTheme } from '../types';

export type CharacterSource = 'cartoon' | 'anime' | 'disney' | 'pokemon';

export interface CharacterResult {
  id: string;
  name: string;
  subtitle?: string;
  source: CharacterSource;
  imageUrl: string;
  mascotUrl?: string;
  backdropUrl?: string;
  brandHex?: string;
}

const POKEMON_TYPE_HEX: Record<string, string> = {
  electric: '#eab308',
  fire: '#ef4444',
  water: '#3b82f6',
  grass: '#22c55e',
  psychic: '#ec4899',
  ghost: '#8b5cf6',
  fairy: '#f472b6',
  dark: '#6366f1',
  dragon: '#7c3aed',
  ice: '#06b6d4',
  normal: '#d97706',
  fighting: '#dc2626',
  poison: '#a855f7',
  ground: '#ca8a04',
  rock: '#a16207',
  bug: '#65a30d',
  steel: '#64748b',
  flying: '#0ea5e9',
};

// Colección instantánea de personajes queridos (1 toque, paletas cuidadas + mascota/fondo)
export const ICONIC_CHARACTER_THEMES: CharacterTheme[] = [
  {
    id: 'preset-snoopy',
    name: 'Snoopy',
    source: 'preset',
    badgeEmoji: '🐶',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/en/5/53/Snoopy_Peanuts.png',
    mascotUrl: 'https://upload.wikimedia.org/wikipedia/en/5/53/Snoopy_Peanuts.png',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/5/53/Snoopy_Peanuts.png',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#fbf7ee',
    bgCard: '#ffffff',
    bgSubtle: '#f3ebd8',
    textMain: '#1f1d1a',
    textMuted: '#635c51',
    accent: '#d93829',
    accentSecondary: '#f59e0b',
    accentSoft: '#fde4e1',
    borderColor: '#e4d8be',
  },
  {
    id: 'preset-hellokitty',
    name: 'Hello Kitty',
    source: 'preset',
    badgeEmoji: '🎀',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/en/0/05/Hello_kitty_character_portrait.png',
    mascotUrl: 'https://upload.wikimedia.org/wikipedia/en/0/05/Hello_kitty_character_portrait.png',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/0/05/Hello_kitty_character_portrait.png',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#fff1f5',
    bgCard: '#ffffff',
    bgSubtle: '#ffe0ea',
    textMain: '#381523',
    textMuted: '#8a4c65',
    accent: '#e11d48',
    accentSecondary: '#f472b6',
    accentSoft: '#ffe4ec',
    borderColor: '#f8c5d6',
  },
  {
    id: 'preset-kuromi',
    name: 'Kuromi',
    source: 'preset',
    badgeEmoji: '🖤',
    displayMode: 'both',
    darkMode: true,
    bgPage: '#191426',
    bgCard: '#241d36',
    bgSubtle: '#2f2647',
    textMain: '#f8f4ff',
    textMuted: '#b7a9d4',
    accent: '#f472b6',
    accentSecondary: '#a855f7',
    accentSoft: '#41213d',
    borderColor: '#3f335c',
  },
  {
    id: 'preset-cinnamoroll',
    name: 'Cinnamoroll',
    source: 'preset',
    badgeEmoji: '☁️',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#eef7ff',
    bgCard: '#ffffff',
    bgSubtle: '#dceeff',
    textMain: '#172b42',
    textMuted: '#537294',
    accent: '#3b82f6',
    accentSecondary: '#38bdf8',
    accentSoft: '#dbeafe',
    borderColor: '#c3dffb',
  },
  {
    id: 'preset-pikachu',
    name: 'Pikachu',
    source: 'preset',
    badgeEmoji: '⚡',
    imageUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    mascotUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif',
    backdropUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#fef9e3',
    bgCard: '#fffef7',
    bgSubtle: '#fdefbe',
    textMain: '#2e2208',
    textMuted: '#7a6121',
    accent: '#d97706',
    accentSecondary: '#ef4444',
    accentSoft: '#fef3c7',
    borderColor: '#f3dc8a',
  },
  {
    id: 'preset-gengar',
    name: 'Gengar',
    source: 'preset',
    badgeEmoji: '👻',
    imageUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png',
    mascotUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/94.gif',
    backdropUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png',
    displayMode: 'both',
    darkMode: true,
    bgPage: '#161124',
    bgCard: '#211936',
    bgSubtle: '#2c2247',
    textMain: '#f5f0ff',
    textMuted: '#b5a5d8',
    accent: '#a855f7',
    accentSecondary: '#ec4899',
    accentSoft: '#352052',
    borderColor: '#3f3063',
  },
  {
    id: 'preset-stitch',
    name: 'Stitch',
    source: 'preset',
    badgeEmoji: '🌺',
    imageUrl: 'https://static.wikia.nocookie.net/disney/images/b/b7/Profile_-_Stitch.jpg',
    mascotUrl: 'https://static.wikia.nocookie.net/disney/images/b/b7/Profile_-_Stitch.jpg',
    backdropUrl: 'https://static.wikia.nocookie.net/disney/images/b/b7/Profile_-_Stitch.jpg',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#edf4ff',
    bgCard: '#ffffff',
    bgSubtle: '#d8e7ff',
    textMain: '#152544',
    textMuted: '#4c6594',
    accent: '#2563eb',
    accentSecondary: '#f43f5e',
    accentSoft: '#dbeafe',
    borderColor: '#bfd4fb',
  },
  {
    id: 'preset-totoro',
    name: 'Totoro',
    source: 'preset',
    badgeEmoji: '🌿',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#eef3eb',
    bgCard: '#fbfdf9',
    bgSubtle: '#dfe9da',
    textMain: '#222b23',
    textMuted: '#566959',
    accent: '#3f7d58',
    accentSecondary: '#84cc16',
    accentSoft: '#d8f0e1',
    borderColor: '#cad9c4',
  },
  {
    id: 'preset-eevee',
    name: 'Eevee',
    source: 'preset',
    badgeEmoji: '🦊',
    imageUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png',
    mascotUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/133.gif',
    backdropUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#f9f2e7',
    bgCard: '#fffdf9',
    bgSubtle: '#efe1cb',
    textMain: '#2e2014',
    textMuted: '#75593f',
    accent: '#b45309',
    accentSecondary: '#f59e0b',
    accentSoft: '#fef3c7',
    borderColor: '#e2ccb0',
  },
  {
    id: 'preset-kirby',
    name: 'Kirby',
    source: 'preset',
    badgeEmoji: '⭐',
    displayMode: 'both',
    darkMode: false,
    bgPage: '#fff0f6',
    bgCard: '#fffcfe',
    bgSubtle: '#ffdce9',
    textMain: '#3b152a',
    textMuted: '#8a4c6e',
    accent: '#ec4899',
    accentSecondary: '#f59e0b',
    accentSoft: '#fce7f3',
    borderColor: '#f8c3d9',
  },
];

export async function searchCharacters(
  query: string,
  source: CharacterSource
): Promise<CharacterResult[]> {
  const q = query.trim();
  if (!q) return [];

  // 1. Caricaturas, Sanrio, Series (Wikipedia con pilicense=any)
  if (source === 'cartoon') {
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(q)}&gsrlimit=8` +
      `&prop=pageimages|description&piprop=thumbnail&pilicense=any&pithumbsize=320` +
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
    return Object.values(json.query?.pages ?? {})
      .filter((p) => Boolean(p.thumbnail?.source))
      .slice(0, 6)
      .map((p) => ({
        id: `wiki-${p.pageid}`,
        name: p.title,
        subtitle: p.description,
        source: 'cartoon' as const,
        imageUrl: p.thumbnail!.source!,
        mascotUrl: p.thumbnail!.source!,
        backdropUrl: p.thumbnail!.source!,
      }));
  }

  // 2. Anime y Manga via AniList (trae personaje + banner panorámico + color oficial de la serie!)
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
                nodes {
                  title { romaji }
                  bannerImage
                  coverImage { color }
                }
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
            media?: {
              nodes?: Array<{
                title?: { romaji?: string };
                bannerImage?: string | null;
                coverImage?: { color?: string | null };
              }>;
            };
          }>;
        };
      };
    };
    return (json.data?.Page?.characters ?? [])
      .filter((c) => Boolean(c.image?.large || c.image?.medium))
      .map((c) => {
        const media = c.media?.nodes?.[0];
        const portrait = c.image!.large || c.image!.medium!;
        return {
          id: `anilist-${c.id}`,
          name: c.name.full,
          subtitle: media?.title?.romaji,
          source: 'anime' as const,
          imageUrl: portrait,
          mascotUrl: portrait,
          backdropUrl: media?.bannerImage || portrait,
          brandHex: media?.coverImage?.color || undefined,
        };
      });
  }

  // 3. Disney API (Stitch, Winnie the Pooh, Mickey, Baymax, Simba, Elsa, Wall-E...)
  if (source === 'disney') {
    const res = await fetch(
      `https://api.disneyapi.dev/character?name=${encodeURIComponent(q)}&pageSize=6`
    );
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?:
        | Array<{
            _id: number;
            name: string;
            imageUrl?: string;
            films?: string[];
          }>
        | {
            _id: number;
            name: string;
            imageUrl?: string;
            films?: string[];
          };
    };
    const items = Array.isArray(json.data) ? json.data : json.data ? [json.data] : [];
    return items
      .filter((d) => Boolean(d.imageUrl))
      .slice(0, 6)
      .map((d) => ({
        id: `disney-${d._id}`,
        name: d.name,
        subtitle: d.films?.[0],
        source: 'disney' as const,
        imageUrl: d.imageUrl!,
        mascotUrl: d.imageUrl!,
        backdropUrl: d.imageUrl!,
      }));
  }

  // 4. Pokémon via PokeAPI (arte HD transparente + GIF animado Showdown + color real del tipo!)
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
        showdown?: { front_default?: string };
      };
      front_default?: string;
    };
  };
  const artwork =
    p.sprites?.other?.['official-artwork']?.front_default || p.sprites?.front_default || '';
  const animated = p.sprites?.other?.showdown?.front_default || artwork;
  if (!artwork) return [];
  const primaryType = p.types?.[0]?.type?.name ?? 'normal';
  const titleName = p.name.charAt(0).toUpperCase() + p.name.slice(1);
  return [
    {
      id: `pokemon-${p.id}`,
      name: titleName,
      subtitle: p.types?.map((t) => t.type.name).join(' · '),
      source: 'pokemon',
      imageUrl: artwork,
      mascotUrl: animated,
      backdropUrl: artwork,
      brandHex: POKEMON_TYPE_HEX[primaryType],
    },
  ];
}

// --- Utilidades de color para paletas legibles y vibrantes ---

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return null;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return null;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sNorm = s / 100;
  const lNorm = l / 100;
  const k = (n: number) => (n + hue / 30) % 12;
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

// Extrae tono principal y secundario mediante histograma de 12 cubetas de color
async function extractColorPair(
  imageUrl: string,
  fallbackName: string
): Promise<{ primaryHue: number; secondaryHue: number }> {
  return new Promise((resolve) => {
    const fallback = hashHue(fallbackName);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ primaryHue: fallback, secondaryHue: (fallback + 38) % 360 });
          return;
        }
        ctx.drawImage(img, 0, 0, 32, 32);
        const data = ctx.getImageData(0, 0, 32, 32).data;
        const buckets = Array.from({ length: 12 }, () => ({ weight: 0, hueSum: 0 }));

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 160) continue;
          const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
          if (s < 18 || l < 14 || l > 88) continue;
          const idx = Math.floor(((h % 360) / 360) * 12) % 12;
          const weight = (s / 100) * (1 - Math.abs(l - 50) / 55);
          buckets[idx].weight += weight;
          buckets[idx].hueSum += h * weight;
        }

        const sorted = buckets
          .map((b, idx) => ({
            idx,
            weight: b.weight,
            hue: b.weight > 0 ? Math.round(b.hueSum / b.weight) : idx * 30,
          }))
          .filter((b) => b.weight > 0.2)
          .sort((a, b) => b.weight - a.weight);

        if (sorted.length === 0) {
          resolve({ primaryHue: fallback, secondaryHue: (fallback + 38) % 360 });
          return;
        }

        const primaryHue = sorted[0].hue;
        const second = sorted.find((b) => Math.abs(b.hue - primaryHue) >= 35);
        const secondaryHue = second ? second.hue : (primaryHue + 42) % 360;
        resolve({ primaryHue, secondaryHue });
      } catch {
        resolve({ primaryHue: fallback, secondaryHue: (fallback + 38) % 360 });
      }
    };
    img.onerror = () => resolve({ primaryHue: fallback, secondaryHue: (fallback + 38) % 360 });
    img.src = imageUrl;
  });
}

export function generatePaletteFromHue(
  primaryHue: number,
  secondaryHue: number,
  darkMode: boolean
) {
  if (darkMode) {
    return {
      bgPage: hslToHex(primaryHue, 28, 10),
      bgCard: hslToHex(primaryHue, 26, 15),
      bgSubtle: hslToHex(primaryHue, 24, 20),
      textMain: hslToHex(primaryHue, 18, 95),
      textMuted: hslToHex(primaryHue, 16, 72),
      accent: hslToHex(primaryHue, 82, 64),
      accentSecondary: hslToHex(secondaryHue, 76, 62),
      accentSoft: hslToHex(primaryHue, 42, 22),
      borderColor: hslToHex(primaryHue, 24, 27),
    };
  }

  return {
    bgPage: hslToHex(primaryHue, 42, 95),
    bgCard: hslToHex(primaryHue, 35, 99),
    bgSubtle: hslToHex(primaryHue, 36, 90),
    textMain: hslToHex(primaryHue, 32, 15),
    textMuted: hslToHex(primaryHue, 20, 42),
    accent: hslToHex(primaryHue, 74, 43),
    accentSecondary: hslToHex(secondaryHue, 72, 52),
    accentSoft: hslToHex(primaryHue, 75, 91),
    borderColor: hslToHex(primaryHue, 30, 82),
  };
}

export async function buildCharacterTheme(
  char: CharacterResult,
  darkMode = false,
  displayMode: CharacterDisplayMode = 'both'
): Promise<CharacterTheme> {
  let primaryHue: number;
  let secondaryHue: number;

  if (char.brandHex) {
    const rgb = hexToRgb(char.brandHex);
    if (rgb) {
      const [h] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
      primaryHue = h;
      secondaryHue = (h + 40) % 360;
    } else {
      ({ primaryHue, secondaryHue } = await extractColorPair(char.imageUrl, char.name));
    }
  } else {
    ({ primaryHue, secondaryHue } = await extractColorPair(char.imageUrl, char.name));
  }

  const colors = generatePaletteFromHue(primaryHue, secondaryHue, darkMode);

  return {
    id: char.id,
    name: char.name,
    source: char.source,
    imageUrl: char.imageUrl,
    mascotUrl: char.mascotUrl || char.imageUrl,
    backdropUrl: char.backdropUrl || char.imageUrl,
    displayMode,
    darkMode,
    ...colors,
  };
}

export function toggleCharacterThemeDarkMode(theme: CharacterTheme): CharacterTheme {
  const nextDark = !theme.darkMode;
  const rgb = hexToRgb(theme.accent);
  const primaryHue = rgb ? rgbToHsl(rgb[0], rgb[1], rgb[2])[0] : hashHue(theme.name);
  const secRgb = theme.accentSecondary ? hexToRgb(theme.accentSecondary) : null;
  const secondaryHue = secRgb
    ? rgbToHsl(secRgb[0], secRgb[1], secRgb[2])[0]
    : (primaryHue + 40) % 360;

  return {
    ...theme,
    darkMode: nextDark,
    ...generatePaletteFromHue(primaryHue, secondaryHue, nextDark),
  };
}
