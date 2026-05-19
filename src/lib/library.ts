import type { LibraryFavorite, LibraryItemType } from "@/lib/database.types";

export function favoriteKey(f: Pick<LibraryFavorite, "item_type" | "name" | "artist_name">) {
  return `${f.item_type}:${f.name.toLowerCase()}:${(f.artist_name ?? "").toLowerCase()}`;
}

export function isFavorited(
  favorites: LibraryFavorite[],
  itemType: LibraryItemType,
  name: string,
  artistName?: string | null,
) {
  return favorites.some(
    (f) =>
      f.item_type === itemType &&
      f.name.toLowerCase() === name.toLowerCase() &&
      (itemType === "artist" ||
        (f.artist_name ?? "").toLowerCase() === (artistName ?? "").toLowerCase()),
  );
}
