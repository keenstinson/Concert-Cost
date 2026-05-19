import { notFound, redirect } from "next/navigation";
import { ThreadView } from "@/components/ThreadView";
import type { ConcertThread, ThreadMessage, UserProfile } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  const { threadId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: thread } = await supabase
    .from("concert_threads")
    .select("*")
    .eq("id", threadId)
    .maybeSingle();

  if (!thread) notFound();

  const { data: messages } = await supabase
    .from("thread_messages")
    .select("*")
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true });

  const userIds = [...new Set((messages ?? []).map((m) => m.user_id))];
  const profilesByUser: Record<string, UserProfile | null> = {};

  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("*")
      .in("user_id", userIds);
    for (const p of profiles ?? []) {
      profilesByUser[p.user_id] = p as UserProfile;
    }
  }

  return (
    <ThreadView
      thread={thread as ConcertThread}
      initialMessages={(messages ?? []) as ThreadMessage[]}
      profilesByUser={profilesByUser}
      currentUserId={user.id}
    />
  );
}
