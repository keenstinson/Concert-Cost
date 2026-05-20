"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import type { AttendeeStatus } from "@/lib/database.types";

const STATUSES: { value: AttendeeStatus; label: string }[] = [
  { value: "going", label: "Going" },
  { value: "interested", label: "Interested" },
  { value: "attended", label: "Attended" },
];

export function EventAttendees({
  threadId,
  initialStatus,
}: {
  threadId: string;
  initialStatus: string | null;
}) {
  const [status, setStatus] = useState<string | null>(initialStatus);
  const [loading, setLoading] = useState(false);

  async function setAttendance(next: AttendeeStatus) {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You must be logged in.");
      setLoading(false);
      return;
    }

    if (status === next) {
      const { error } = await supabase
        .from("thread_attendees")
        .delete()
        .eq("thread_id", threadId)
        .eq("user_id", user.id);

      setLoading(false);
      if (error) {
        toast.error(error.message);
        return;
      }
      setStatus(null);
      toast.success("Removed your status.");
      return;
    }

    const { error } = await supabase.from("thread_attendees").upsert(
      {
        thread_id: threadId,
        user_id: user.id,
        status: next,
      },
      { onConflict: "thread_id,user_id" },
    );

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setStatus(next);
    toast.success(`Marked as ${next}.`);
  }

  return (
    <section className="app-card shadow-sm">
      <div className="card-body gap-3">
        <h2 className="text-lg font-semibold">Are you going?</h2>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={`btn btn-sm ${
                status === value ? "btn-primary" : "btn-outline"
              }`}
              onClick={() => setAttendance(value)}
              disabled={loading}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
