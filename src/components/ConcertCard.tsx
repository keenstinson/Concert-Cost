"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, MapPin, MessageSquare, Star } from "lucide-react";
import type { Concert } from "@/lib/database.types";
import { funRatingAccentClass } from "@/lib/fun-rating";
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

export function ConcertCard({ concert }: { concert: Concert }) {
  const total = totalCost(concert);
  const perHour = costPerHour(total, Number(concert.hours_at_event));
  const funPer100 = funPointsPer100(concert.fun_rating, total);
  const categories = getMainCostCategories(concert);
  const accent = funRatingAccentClass(concert.fun_rating);
  const [favoriting, setFavoriting] = useState<"artist" | "song" | null>(null);
  const [songPrompt, setSongPrompt] = useState(false);
  const [customSong, setCustomSong] = useState("");

  async function saveFavorite(
    itemType: "artist" | "song",
    name: string,
    artistName?: string,
  ) {
    setFavoriting(itemType);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You must be logged in.");
      setFavoriting(null);
      return;
    }

    const { error } = await supabase.from("library_favorites").insert({
      user_id: user.id,
      item_type: itemType,
      name: name.trim(),
      artist_name: artistName?.trim() ?? null,
      source_concert_id: concert.id,
    });

    setFavoriting(null);
    setSongPrompt(false);
    setCustomSong("");

    if (error) {
      if (error.code === "23505") {
        toast.error("Already in your favorites.");
      } else {
        toast.error(error.message);
      }
      return;
    }

    toast.success(
      itemType === "artist" ? "Artist saved to Favorites." : "Song saved to Favorites.",
    );
  }

  function handleFavoriteSong() {
    if (concert.highlight_song?.trim()) {
      void saveFavorite("song", concert.highlight_song, concert.artist);
      return;
    }
    setSongPrompt(true);
  }

  return (
    <article className="app-card flex min-h-[14rem] overflow-hidden shadow-sm transition-shadow hover:shadow-md">
      <div className={`w-1 shrink-0 ${accent}`} aria-hidden />
      <div className="card-body min-w-0 flex-1 gap-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold" title={concert.concert_name}>
              {concert.concert_name}
            </h3>
            <p className="truncate text-sm font-medium text-base-content/80">
              {concert.artist}
            </p>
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
        <p className="text-sm text-base-content/70">
          {formatDate(concert.concert_date)}
        </p>

        {concert.highlight_song && (
          <p className="text-sm italic text-base-content/70">
            Favorite song: {concert.highlight_song}
          </p>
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
            <div className="stat-value text-base sm:text-lg">
              {formatCurrency(perHour)}
            </div>
          </div>
          <div className="stat py-2 px-3">
            <div className="stat-title text-xs">Fun Points per $100</div>
            <div className="stat-value text-base sm:text-lg">
              {funPer100.toFixed(2)}
            </div>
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

        <div className="flex flex-wrap gap-2 border-t border-base-300/50 pt-3">
          <button
            type="button"
            className="btn btn-outline btn-xs gap-1"
            onClick={() => saveFavorite("artist", concert.artist)}
            disabled={favoriting !== null}
          >
            <Heart className="h-3 w-3" aria-hidden />
            {favoriting === "artist" ? "Saving…" : "Favorite artist"}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-xs gap-1"
            onClick={handleFavoriteSong}
            disabled={favoriting !== null}
          >
            <Heart className="h-3 w-3" aria-hidden />
            {favoriting === "song" ? "Saving…" : "Favorite song"}
          </button>
          {concert.thread_id && (
            <Link
              href={`/events/${concert.thread_id}`}
              className="btn btn-primary btn-xs gap-1"
            >
              <MessageSquare className="h-3 w-3" aria-hidden />
              Community board
            </Link>
          )}
        </div>

        {songPrompt && (
          <div className="flex flex-wrap items-end gap-2 rounded-lg bg-base-200/80 p-3">
            <input
              type="text"
              className="input input-bordered input-sm flex-1"
              placeholder="Song title"
              value={customSong}
              onChange={(e) => setCustomSong(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (!customSong.trim()) {
                  toast.error("Enter a song title.");
                  return;
                }
                void saveFavorite("song", customSong, concert.artist);
              }}
            >
              Save
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSongPrompt(false)}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
