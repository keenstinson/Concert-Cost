import { DashboardView } from "@/components/DashboardView";
import { PageHeader } from "@/components/PageHeader";
import { ReminderBanner } from "@/components/ReminderBanner";
import type { Concert, UpcomingWatchlist } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: concerts } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const { data: watchlist } = await supabase
    .from("upcoming_watchlist")
    .select("*")
    .order("event_date", { ascending: true });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle="Your concert spending and fun at a glance."
      />
      <ReminderBanner items={(watchlist ?? []) as UpcomingWatchlist[]} />
      <DashboardView concerts={(concerts ?? []) as Concert[]} />
    </div>
  );
}
