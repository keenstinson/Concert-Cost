import { NearbyView } from "@/components/NearbyView";
import { PageHeader } from "@/components/PageHeader";
import type {
  ConcertThread,
  UserNotification,
  UserProfile,
} from "@/lib/database.types";
import { todayIsoDate } from "@/lib/nearby";
import { createClient } from "@/lib/supabase/server";

export default async function NearbyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const today = todayIsoDate();

  const [profileRes, eventsRes, notifsRes] = await Promise.all([
    user
      ? supabase
          .from("user_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("concert_threads")
      .select("*")
      .eq("is_upcoming", true)
      .gte("concert_date", today)
      .order("concert_date", { ascending: true }),
    user
      ? supabase
          .from("user_notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30)
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Nearby"
        subtitle="Set your location, discover community shows, and get in-app alerts."
      />
      <NearbyView
        initialProfile={(profileRes.data as UserProfile | null) ?? null}
        initialEvents={(eventsRes.data ?? []) as ConcertThread[]}
        initialNotifications={(notifsRes.data ?? []) as UserNotification[]}
      />
    </div>
  );
}
