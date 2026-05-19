import { NearMeView } from "@/components/NearMeView";
import { PageHeader } from "@/components/PageHeader";
import type { UpcomingWatchlist, UserProfile } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function NearMePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("user_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()
    : { data: null };

  const { data: watchlist } = await supabase
    .from("upcoming_watchlist")
    .select("*")
    .order("event_date", { ascending: true });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Near Me"
        subtitle="Track upcoming shows and get reminders for your area."
      />
      <NearMeView
        profile={(profile as UserProfile) ?? null}
        watchlist={(watchlist ?? []) as UpcomingWatchlist[]}
      />
    </div>
  );
}
