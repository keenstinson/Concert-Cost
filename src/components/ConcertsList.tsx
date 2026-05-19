"use client";

import { useRouter } from "next/navigation";
import type { Concert, ConcertSong, LibraryFavorite } from "@/lib/database.types";
import { ConcertCard } from "@/components/ConcertCard";
import { EmptyState } from "@/components/EmptyState";

export function ConcertsList({
  concerts,
  songs,
  favorites,
}: {
  concerts: Concert[];
  songs: ConcertSong[];
  favorites: LibraryFavorite[];
}) {
  const router = useRouter();

  if (concerts.length === 0) {
    return (
      <EmptyState
        message="No concerts logged yet. Add your first concert to start seeing your dashboard."
        hint="Your shows will appear here with costs and fun scores."
      />
    );
  }

  return (
    <div className="page-enter grid grid-cols-1 gap-4 lg:grid-cols-2">
      {concerts.map((concert) => (
        <ConcertCard
          key={concert.id}
          concert={concert}
          songs={songs.filter((s) => s.concert_id === concert.id)}
          favorites={favorites}
          onFavoritesChange={() => router.refresh()}
        />
      ))}
    </div>
  );
}
