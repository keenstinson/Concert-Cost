import { PageHeader } from "@/components/PageHeader";
import { ConcertCardSkeleton } from "@/components/ui/PageSkeleton";

export default function ConcertsLoading() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="My Concerts"
        subtitle="Every show you have logged, with costs and fun scores."
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <ConcertCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
