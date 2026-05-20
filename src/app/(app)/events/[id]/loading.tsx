import { ConcertCardSkeleton } from "@/components/ui/PageSkeleton";

export default function EventLoading() {
  return (
    <div className="space-y-8">
      <div className="skeleton h-8 w-32" />
      <ConcertCardSkeleton />
      <ConcertCardSkeleton />
    </div>
  );
}
