import { PageHeader } from "@/components/PageHeader";
import { ConcertCardSkeleton } from "@/components/ui/PageSkeleton";

export default function CommunityLoading() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Community"
        subtitle="Discuss upcoming and past shows with other fans."
      />
      <div className="skeleton h-12 w-full max-w-md rounded-lg" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <ConcertCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
