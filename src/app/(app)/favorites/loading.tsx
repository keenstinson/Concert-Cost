import { PageHeader } from "@/components/PageHeader";
import { ConcertCardSkeleton } from "@/components/ui/PageSkeleton";

export default function FavoritesLoading() {
  return (
    <div className="space-y-8">
      <PageHeader title="Favorites" subtitle="Loading your library…" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <ConcertCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
