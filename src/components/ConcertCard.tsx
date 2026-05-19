"use client";

import { useState } from "react";
import { Heart, MapPin, Star } from "lucide-react";
import type { Concert, ConcertSong, LibraryFavorite } from "@/lib/database.types";
import { funRatingAccentClass } from "@/lib/fun-rating";
import { isFavorited } from "@/lib/library";
import {
  costPerHour,
  formatCurrency,
  formatDate,
  funPointsPer100,
  getMainCostCategories,
  totalCost,
} from "@/lib/metrics";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

type ConcertCardProps = {
  concert: Concert;
  songs: ConcertSong[];
  favorites: LibraryFavorite[];
  onFavoritesChange?: () => void;
};

export function ConcertCard({
  concert,
  songs,
  favorites,
  onFavoritesChange,
}: ConcertCardProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const total = totalCost(concert);
  const perHour = costPerHour(total, Number(concert.hours_at_event));
  const funPer100 = funPointsPer100(concert.fun_rating, total);
  const categories = getMainCostCategories(concert);
  const accent = funRatingAccentClass(concert.fun_rating);

  const artistFav = isFavorited(favorites, "artist", concert.artist);

  async function toggleFavorite(
    itemType: "artist" | "song",
    name: string,
    artistName: string | null,
  ) {
    const key = `${itemType}:${name}:${artistName ?? ""}`;
    setBusy(key);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in.");
      setBusy(null);
      return;
    }

    const existing = favorites.find(
      (f) =>
        f.item_type === itemType &&
        f.name.toLowerCase() === name.toLowerCase() &&
        (itemType === "artist" ||
          (f.artist_name ?? "").toLowerCase() === (artistName ?? "").toLowerCase()),
    );

    if (existing) {
      await supabase.from("library_favorites").delete().eq("id", existing.id);
      toast.success("Removed from your library.");
    } else {
      await supabase.from("library_favorites").insert({
        user_id: user.id,
        item_type: itemType,
        name,
        artist_name: artistName,
        source_concert_id: concert.id,
      });
      toast.success("Saved to your library!");
    }

    setBusy(null);
    onFavoritesChange?.();
  }

  return (
    <article className="app-card flex min-h-[14rem] overflow-hidden shadow-sm transition-shadow hover:shadow-md">
      <div className={`w-1 shrink-0 ${accent}`} aria-hidden />
      <div className="card-body min-w-0 flex-1 gap-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold" title={concert.concert_name}>
              {concert.concert_name}
            </h3>
            <div className="mt-1 flex items-center gap-2">
              <p className="truncate text-sm font-medium text-base-content/80">
                {concert.artist}
              </p>
              <button
                type="button"
                className={`btn btn-ghost btn-xs btn-circle ${artistFav ? "text-error" : ""}`}
                onClick={() => toggleFavorite("artist", concert.artist, null)}
                disabled={busy !== null}
                aria-label={artistFav ? "Remove artist from library" : "Save artist to library"}
              >
                <Heart className={`h-4 w-4 ${artistFav ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>
          <div className="badge badge-primary gap-1 shrink-0">
            <Star className="h-3 w-3 fill-current" aria-hidden />
            {concert.fun_rating}/10
          </div>
        </div>

        <p className="flex items-center gap-1 text-sm text-base-content/70">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">
            {concert.venue} · {concert.city}, {concert.state}
          </span>
        </p>
        <p className="text-sm text-base-content/70">{formatDate(concert.concert_date)}</p>

        {songs.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-medium text-base-content/60">Songs you loved</p>
            <ul className="flex flex-wrap gap-1">
              {songs.map((song) => {
                const songFav = isFavorited(
                  favorites,
                  "song",
                  song.song_title,
                  concert.artist,
                );
                return (
                  <li key={song.id}>
                    <button
                      type="button"
                      className={`badge badge-sm gap-1 ${songFav ? "badge-primary" : "badge-outline"}`}
                      onClick={() =>
                        toggleFavorite("song", song.song_title, concert.artist)
                      }
                      disabled={busy !== null}
                    >
                      <Heart
                        className={`h-3 w-3 ${songFav ? "fill-current" : ""}`}
                        aria-hidden
                      />
                      {song.song_title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="stats stats-vertical w-full bg-base-200/80 shadow-none sm:stats-horizontal">
          <div className="stat py-2 px-3">
            <div className="stat-title text-xs">Total cost</div>
            <div className="stat-value text-base sm:text-lg">
              {formatCurrency(total)}
            </div>
          </div>
          <div className="stat py-2 px-3">
            <div className="stat-title text-xs">Cost per hour</div>
            <div className="stat-value text-base sm:text-lg">{formatCurrency(perHour)}</div>
          </div>
          <div className="stat py-2 px-3">
            <div className="stat-title text-xs">Fun Points per $100</div>
            <div className="stat-value text-base sm:text-lg">{funPer100.toFixed(2)}</div>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {categories.map((cat) => (
              <span key={cat} className="badge badge-outline badge-sm">
                {cat}
              </span>
            ))}
          </div>
        )}

        {concert.notes && (
          <p className="max-w-prose rounded-lg bg-base-200/80 p-3 text-sm text-base-content/80">
            {concert.notes}
          </p>
        )}
      </div>
    </article>
  );
}
