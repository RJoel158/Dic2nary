import type { TamagotchiPet } from '../types';

function gen5PixelUrl(dexId: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${dexId}.gif`;
}

function showdown3dUrl(dexId: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${dexId}.gif`;
}

export const PRESET_TAMAGOTCHIS: TamagotchiPet[] = [
  // Pixel Art animados hechos a medida (Snoopy, Sanrio y Kirby — cero imágenes estáticas)
  { id: 'pet-snoopy', name: 'Snoopy', style: 'pixel', spriteId: 'snoopy', pixelUrl: 'https://upload.wikimedia.org/wikipedia/en/5/53/Snoopy_Peanuts.png', model3dUrl: 'https://upload.wikimedia.org/wikipedia/en/5/53/Snoopy_Peanuts.png', roamEnabled: true },
  { id: 'pet-hellokitty', name: 'Hello Kitty', style: 'pixel', spriteId: 'hellokitty', pixelUrl: 'https://upload.wikimedia.org/wikipedia/en/0/05/Hello_kitty_character_portrait.png', model3dUrl: 'https://upload.wikimedia.org/wikipedia/en/0/05/Hello_kitty_character_portrait.png', roamEnabled: true },
  { id: 'pet-kuromi', name: 'Kuromi', style: 'pixel', spriteId: 'kuromi', pixelUrl: '', model3dUrl: '', roamEnabled: true },
  { id: 'pet-cinnamoroll', name: 'Cinnamoroll', style: 'pixel', spriteId: 'cinnamoroll', pixelUrl: '', model3dUrl: '', roamEnabled: true },
  { id: 'pet-mymelody', name: 'My Melody', style: 'pixel', spriteId: 'mymelody', pixelUrl: '', model3dUrl: '', roamEnabled: true },
  { id: 'pet-kirby', name: 'Kirby', style: 'pixel', spriteId: 'kirby', pixelUrl: '', model3dUrl: '', roamEnabled: true },
  // Pokémon con GIF animado oficial Gen 5 (Pixel Art) y Showdown (3D)
  { id: 'pet-25', name: 'Pikachu', style: 'pixel', pixelUrl: gen5PixelUrl(25), model3dUrl: showdown3dUrl(25), roamEnabled: true },
  { id: 'pet-133', name: 'Eevee', style: 'pixel', pixelUrl: gen5PixelUrl(133), model3dUrl: showdown3dUrl(133), roamEnabled: true },
  { id: 'pet-94', name: 'Gengar', style: 'pixel', pixelUrl: gen5PixelUrl(94), model3dUrl: showdown3dUrl(94), roamEnabled: true },
  { id: 'pet-143', name: 'Snorlax', style: 'pixel', pixelUrl: gen5PixelUrl(143), model3dUrl: showdown3dUrl(143), roamEnabled: true },
  { id: 'pet-39', name: 'Jigglypuff', style: 'pixel', pixelUrl: gen5PixelUrl(39), model3dUrl: showdown3dUrl(39), roamEnabled: true },
  { id: 'pet-151', name: 'Mew', style: 'pixel', pixelUrl: gen5PixelUrl(151), model3dUrl: showdown3dUrl(151), roamEnabled: true },
  { id: 'pet-175', name: 'Togepi', style: 'pixel', pixelUrl: gen5PixelUrl(175), model3dUrl: showdown3dUrl(175), roamEnabled: true },
  { id: 'pet-54', name: 'Psyduck', style: 'pixel', pixelUrl: gen5PixelUrl(54), model3dUrl: showdown3dUrl(54), roamEnabled: true },
  { id: 'pet-4', name: 'Charmander', style: 'pixel', pixelUrl: gen5PixelUrl(4), model3dUrl: showdown3dUrl(4), roamEnabled: true },
];

export async function searchTamagotchiPet(
  query: string,
  style: 'pixel' | '3d' = 'pixel'
): Promise<TamagotchiPet | null> {
  const slug = query.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!slug) return null;

  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(slug)}`);
  if (!res.ok) return null;
  const p = (await res.json()) as {
    id: number;
    name: string;
    sprites?: {
      front_default?: string;
      other?: { showdown?: { front_default?: string } };
      versions?: {
        'generation-v'?: {
          'black-white'?: {
            animated?: { front_default?: string };
          };
        };
      };
    };
  };

  const pixelUrl =
    p.sprites?.versions?.['generation-v']?.['black-white']?.animated?.front_default ||
    p.sprites?.front_default ||
    showdown3dUrl(p.id);

  const model3dUrl = p.sprites?.other?.showdown?.front_default || pixelUrl;
  const titleName = p.name.charAt(0).toUpperCase() + p.name.slice(1);

  return {
    id: `pet-${p.id}`,
    name: titleName,
    style,
    pixelUrl,
    model3dUrl,
    roamEnabled: true,
  };
}
