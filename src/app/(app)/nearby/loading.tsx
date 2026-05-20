import { PageHeader } from "@/components/PageHeader";
import { ConcertCardSkeleton } from "@/components/ui/PageSkeleton";

export default function NearbyLoading() {
  return (
    <div className="space-y-8">
      <PageHeader title="Nearby" subtitle="Loading community shows…" />
      <div className="grid grid-cols-1 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <ConcertCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
