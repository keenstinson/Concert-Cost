import { PageHeader } from "@/components/PageHeader";
import { ConcertCardSkeleton } from "@/components/ui/PageSkeleton";

export default function NearMeLoading() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Near Me"
        subtitle="Set your home area and track upcoming shows you care about."
      />
      <div className="skeleton h-32 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <ConcertCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
