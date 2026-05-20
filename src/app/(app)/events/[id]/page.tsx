import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { EventAttendees } from "@/components/EventAttendees";
import {
  EventMessageBoard,
  type MessageWithAuthor,
} from "@/components/EventMessageBoard";
import { formatDate } from "@/lib/metrics";
import { displayNameFromProfile } from "@/lib/threads";
import type { ConcertThread, ThreadMessage } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: thread } = await supabase
    .from("concert_threads")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!thread) {
    notFound();
  }

  const event = thread as ConcertThread;

  const [messagesRes, profilesRes, attendeeRes] = await Promise.all([
    supabase
      .from("thread_messages")
      .select("*")
      .eq("thread_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("user_profiles").select("user_id, display_name"),
    supabase
      .from("thread_attendees")
      .select("status")
      .eq("thread_id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const profileMap = new Map(
    (profilesRes.data ?? []).map((p) => [p.user_id, p.display_name]),
  );

  const messages: MessageWithAuthor[] = ((messagesRes.data ?? []) as ThreadMessage[]).map(
    (msg) => ({
      ...msg,
      authorName:
        profileMap.get(msg.user_id)?.trim() ||
        displayNameFromProfile(null, msg.user_id.slice(0, 8)),
    }),
  );

  return (
    <div className="space-y-8">
      <Link href="/nearby" className="btn btn-ghost btn-sm gap-1 w-fit">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to Nearby
      </Link>

      <header className="app-card shadow-sm">
        <div className="card-body gap-2">
          <h1 className="text-2xl font-bold">{event.artist}</h1>
          <p className="text-lg text-base-content/80">{event.concert_name}</p>
          <p className="flex items-center gap-1 text-sm text-base-content/70">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden />
            {event.venue} · {event.city}, {event.state}
          </p>
          <p className="text-sm text-base-content/70">
            {formatDate(event.concert_date)}
            {event.is_upcoming && (
              <span className="badge badge-primary badge-sm ml-2">
                Upcoming
              </span>
            )}
          </p>
        </div>
      </header>

      <EventAttendees
        threadId={id}
        initialStatus={attendeeRes.data?.status ?? null}
      />

      <EventMessageBoard
        threadId={id}
        initialMessages={messages}
        currentUserId={user.id}
      />
    </div>
  );
}
