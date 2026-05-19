"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { UpcomingWatchlist } from "@/lib/database.types";
import { formatDate } from "@/lib/metrics";
import { isReminderDue } from "@/lib/reminders";

export function ReminderBanner({ items }: { items: UpcomingWatchlist[] }) {
  const due = items.filter((i) => isReminderDue(i));
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const visible = due.filter((i) => !dismissed.has(i.id));

  if (visible.length === 0) return null;

  async function dismiss(id: string) {
    setDismissed((prev) => new Set(prev).add(id));
    const supabase = createClient();
    await supabase
      .from("upcoming_watchlist")
      .update({ reminded_at: new Date().toISOString() })
      .eq("id", id);
  }

  return (
    <div className="space-y-2">
      {visible.map((item) => (
        <div key={item.id} role="alert" className="alert alert-info shadow-sm">
          <div className="flex-1">
            <p className="font-medium">Coming up soon</p>
            <p className="text-sm">
              {item.artist} at {item.venue} on {formatDate(item.event_date)}
            </p>
            <Link href="/near-me" className="link link-hover text-xs">
              View watchlist
            </Link>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => dismiss(item.id)}
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}
