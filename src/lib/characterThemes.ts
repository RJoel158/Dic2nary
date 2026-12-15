import type { CharacterTheme } from '../types';

export interface CharacterResult {
  id: string;
  name: string;
  subtitle?: string;
  source: 'anime' | 'pokemon';
  imageUrl: string;
}

export async function searchCharacters(
  query: string,
  source: 'anime' | 'pokemon'
): Promise<CharacterResult[]> {
  const q = query.trim();
  if (!q) return [];

  if (source === 'anime') {
    const res = await fetch(
      `https://api.jikan.moe/v4/characters?q=${encodeURIComponent(q)}&limit=8&order_by=favorites&sort=desc`
    );
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: Array<{
        mal_id: number;
        name: string;
        nicknames?: string[];
        images?: { jpg?: { image_url?: string } };
      }>;
    };
    return (json.data ?? [])
      .filter((c) => Boolean(c.images?.jpg?.image_url))
      .map((c) => ({
        id: `anime-${c.mal_id}`,
        name: c.name,
        subtitle: c.nicknames?.[0],
        source: 'anime' as const,
        imageUrl: c.images!.jpg!.image_url!,
      }));
  }

  // Pokémon via PokeAPI (búsqueda directa por nombre o prefijo común)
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

// Convierte HSL a hex para generar paletas armoniosas y legibles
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
        // Si el servidor de imagen no expone CORS para canvas, usamos un hue determinístico por personaje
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
