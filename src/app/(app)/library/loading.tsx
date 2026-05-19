import { PageHeader } from "@/components/PageHeader";
import { ConcertCardSkeleton } from "@/components/ui/PageSkeleton";

export default function LibraryLoading() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="My Library"
        subtitle="Artists and songs you want to remember from your shows."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <ConcertCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
