import { PageHeader } from "@/components/PageHeader";
import {
  ChartCardSkeleton,
  StatCardSkeleton,
} from "@/components/ui/PageSkeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle="Your concert spending and fun at a glance."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <ChartCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
