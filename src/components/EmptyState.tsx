import Link from "next/link";
import { Music2 } from "lucide-react";

export function EmptyState({
  message = "No concerts logged yet. Add your first concert to start seeing your dashboard.",
  hint = "Takes about 2 minutes to add your first show.",
  showAddLink = true,
}: {
  message?: string;
  hint?: string;
  showAddLink?: boolean;
}) {
  return (
    <div className="app-card bg-base-200/40">
      <div className="card-body items-center py-14 text-center">
        <Music2
          className="empty-icon-bounce h-14 w-14 text-primary opacity-90"
          aria-hidden
        />
        <p className="mt-4 max-w-md text-base text-base-content/80">{message}</p>
        {hint && (
          <p className="mt-2 text-sm text-base-content/60">{hint}</p>
        )}
        {showAddLink && (
          <Link href="/add" className="btn btn-primary btn-md mt-6">
            Add your first concert
          </Link>
        )}
      </div>
    </div>
  );
}
