import type { HearMeOutCategory } from '../types';

export interface HearMeOutCandidate {
  id: string;
  name: string;
  subtitle: string;
  imageUrl: string;
  category: Exclude<HearMeOutCategory, 'mixed'>;
}

const FAMOUS_POOL = [
  'Pedro Pascal',
  'Zendaya',
  'Timothée Chalamet',
  'Rihanna',
  'Bad Bunny',
  'Dua Lipa',
  'Keanu Reeves',
  'Scarlett Johansson',
  'Henry Cavill',
  'Margot Robbie',
  'Ryan Gosling',
  'Ana de Armas',
  'Robert Pattinson',
  'Billie Eilish',
  'Cillian Murphy',
  'Jenna Ortega',
  'Tom Holland',
  'Sabrina Carpenter',
  'Anya Taylor-Joy',
  'Harry Styles',
  'Florence Pugh',
  'Jacob Elordi',
  'Rosalía',
  'The Weeknd',
  'Chappell Roan',
  'Oscar Isaac',
  'Mads Mikkelsen',
  'Cate Blanchett',
  'Dev Patel',
  'Lana Del Rey',
  'Andrew Garfield',
  'Emma Stone',
  'SZA',
  'Jungkook',
  'Charli XCX',
  'Willem Dafoe',
  'Jack Black',
  'Danny DeVito',
  'Shrek (character)',
  'Megamind',
  'Kronk',
  'Hades (Disney)',
  'Flynn Rider',
  'Shego',
  'Lola Bunny',
  'Shadow the Hedgehog',
  'Bowser',
  'Venom (character)',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function fetchRandomAnime(limit = 10): Promise<HearMeOutCandidate[]> {
  try {
    const page = Math.floor(Math.random() * 35) + 1;
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        query: `query ($page: Int, $perPage: Int) {
          Page(page: $page, perPage: $perPage) {
            characters(sort: FAVOURITES_DESC) {
              id
              name { full }
              image { large }
              media(perPage: 1, sort: POPULARITY_DESC) {
                nodes { title { romaji } }
              }
            }
          }
        }`,
        variables: { page, perPage: limit },
      }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: {
        Page?: {
          characters?: Array<{
            id: number;
            name?: { full?: string };
            image?: { large?: string };
            media?: { nodes?: Array<{ title?: { romaji?: string } }> };
          }>;
        };
      };
    };
    const chars = json.data?.Page?.characters ?? [];
    return chars
      .filter((c) => c.name?.full && c.image?.large && !c.image.large.includes('default.jpg'))
      .map((c) => ({
        id: `hmo-ani-${c.id}`,
        name: c.name!.full!,
        subtitle: c.media?.nodes?.[0]?.title?.romaji || 'Anime',
        imageUrl: c.image!.large!,
        category: 'anime' as const,
      }));
  } catch {
    return [];
  }
}

async function fetchRandomCartoons(limit = 10): Promise<HearMeOutCandidate[]> {
  try {
    const page = Math.floor(Math.random() * 120) + 1;
    const res = await fetch(`https://api.disneyapi.dev/character?page=${page}&pageSize=24`);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: Array<{
        _id: number;
        name?: string;
        imageUrl?: string;
        films?: string[];
        tvShows?: string[];
      }>;
    };
    const list = (json.data ?? []).filter(
      (c) => c.name && c.imageUrl && !c.imageUrl.includes('image_not_available')
    );
    return shuffle(list)
      .slice(0, limit)
      .map((c) => ({
        id: `hmo-dis-${c._id}`,
        name: c.name!,
        subtitle: c.films?.[0] || c.tvShows?.[0] || 'Caricatura / Disney',
        imageUrl: c.imageUrl!,
        category: 'cartoon' as const,
      }));
  } catch {
    return [];
  }
}

async function fetchWikiCandidate(
  title: string,
  category: 'celeb' | 'cartoon'
): Promise<HearMeOutCandidate | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      pageid?: number;
      title?: string;
      description?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    const imageUrl = data.thumbnail?.source || data.originalimage?.source;
    if (!data.title || !imageUrl) return null;
    return {
      id: `hmo-wiki-${data.pageid || data.title.toLowerCase().replace(/\s+/g, '-')}`,
      name: data.title.replace(/\s*\([^)]*\)\s*$/, ''),
      subtitle: data.description || (category === 'celeb' ? 'Famoso / Cultura pop' : 'Personaje'),
      imageUrl,
      category,
    };
  } catch {
    return null;
  }
}

async function fetchRandomCelebs(limit = 8): Promise<HearMeOutCandidate[]> {
  const picks = shuffle(FAMOUS_POOL).slice(0, limit + 4);
  const settled = await Promise.all(
    picks.map((name) => {
      const isChar =
        name.includes('(') ||
        ['Megamind', 'Kronk', 'Flynn Rider', 'Shego', 'Lola Bunny', 'Shadow the Hedgehog', 'Bowser'].includes(
          name
        );
      return fetchWikiCandidate(name, isChar ? 'cartoon' : 'celeb');
    })
  );
  return settled.filter((x): x is HearMeOutCandidate => Boolean(x)).slice(0, limit);
}

export async function fetchRandomHearMeOutBatch(
  category: HearMeOutCategory,
  excludeIds: Set<string> = new Set()
): Promise<HearMeOutCandidate[]> {
  let raw: HearMeOutCandidate[] = [];
  if (category === 'anime') {
    raw = await fetchRandomAnime(12);
  } else if (category === 'cartoon') {
    raw = await fetchRandomCartoons(12);
  } else if (category === 'celeb') {
    raw = await fetchRandomCelebs(10);
  } else {
    const [ani, car, cel] = await Promise.all([
      fetchRandomAnime(5),
      fetchRandomCartoons(4),
      fetchRandomCelebs(5),
    ]);
    raw = shuffle([...ani, ...car, ...cel]);
  }

  const seen = new Set<string>(excludeIds);
  const unique: HearMeOutCandidate[] = [];
  for (const item of raw) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      unique.push(item);
    }
  }
  return unique;
}
