"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Music2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import type { LibraryFavorite } from "@/lib/database.types";

export function FavoritesList({
  initialFavorites,
}: {
  initialFavorites: LibraryFavorite[];
}) {
  const [favorites, setFavorites] = useState(initialFavorites);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function removeFavorite(id: string) {
    setRemovingId(id);
    const supabase = createClient();
    const { error } = await supabase
      .from("library_favorites")
      .delete()
      .eq("id", id);

    setRemovingId(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    setFavorites((prev) => prev.filter((f) => f.id !== id));
    toast.success("Removed from favorites.");
  }

  if (favorites.length === 0) {
    return (
      <div className="app-card bg-base-200/40">
        <div className="card-body items-center py-14 text-center">
          <Music2
            className="empty-icon-bounce h-14 w-14 text-primary opacity-90"
            aria-hidden
          />
          <p className="mt-4 max-w-md text-base text-base-content/80">
            Save artists and songs from your concerts to build your library.
          </p>
          <Link href="/concerts" className="btn btn-primary btn-md mt-6">
            Go to My Concerts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ul className="page-enter grid grid-cols-1 gap-4 lg:grid-cols-2">
      {favorites.map((fav) => (
        <li key={fav.id} className="app-card shadow-sm">
          <div className="card-body gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Heart
                    className="h-4 w-4 shrink-0 fill-primary text-primary"
                    aria-hidden
                  />
                  <span className="badge badge-outline badge-sm capitalize">
                    {fav.item_type}
                  </span>
                </div>
                <h3 className="mt-2 truncate text-lg font-semibold">
                  {fav.name}
                </h3>
                {fav.item_type === "song" && fav.artist_name && (
                  <p className="text-sm text-base-content/70">
                    {fav.artist_name}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-square text-error"
                onClick={() => removeFavorite(fav.id)}
                disabled={removingId === fav.id}
                aria-label="Remove favorite"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {fav.source_concert_id && (
              <p className="text-xs text-base-content/60">
                Saved from{" "}
                <Link
                  href="/concerts"
                  className="link link-primary"
                >
                  a logged concert
                </Link>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
