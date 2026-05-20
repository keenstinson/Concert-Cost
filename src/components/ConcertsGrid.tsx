"use client";

import type { Concert } from "@/lib/database.types";
import { ConcertCard } from "@/components/ConcertCard";

export function ConcertsGrid({ concerts }: { concerts: Concert[] }) {
  return (
    <div className="page-enter grid grid-cols-1 gap-4 lg:grid-cols-2">
      {concerts.map((concert) => (
        <ConcertCard key={concert.id} concert={concert} />
      ))}
    </div>
  );
}
