export interface GiphyStickerResult {
  id: string;
  title: string;
  previewUrl: string;
  fullUrl: string;
}

const giphyApiKey = (import.meta.env.VITE_GIPHY_API_KEY as string | undefined)?.trim();

export const isGiphyConfigured = Boolean(giphyApiKey);

export async function searchGiphyStickers(
  query: string,
  limit = 12
): Promise<GiphyStickerResult[]> {
  if (!giphyApiKey || !query.trim()) return [];

  const url =
    `https://api.giphy.com/v1/stickers/search` +
    `?api_key=${encodeURIComponent(giphyApiKey)}` +
    `&q=${encodeURIComponent(query.trim())}` +
    `&limit=${limit}&rating=g&lang=es`;

  const res = await fetch(url);
  if (!res.ok) return [];

  const json = (await res.json()) as {
    data?: Array<{
      id: string;
      title?: string;
      images?: {
        fixed_height_small?: { url?: string };
        fixed_height?: { url?: string };
        original?: { url?: string };
      };
    }>;
  };

  return (json.data ?? [])
    .map((item) => {
      const previewUrl =
        item.images?.fixed_height_small?.url ||
        item.images?.fixed_height?.url ||
        item.images?.original?.url ||
        '';
      const fullUrl =
        item.images?.fixed_height?.url ||
        item.images?.original?.url ||
        previewUrl;
      return {
        id: item.id,
        title: (item.title || query).replace(/\s*sticker\s*/gi, ' ').trim() || query,
        previewUrl,
        fullUrl,
      };
    })
    .filter((item) => Boolean(item.previewUrl));
}
