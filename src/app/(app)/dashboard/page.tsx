import { DashboardView } from "@/components/DashboardView";
import { PageHeader } from "@/components/PageHeader";
import type { Concert } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: concerts } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle="Your concert spending and fun at a glance."
      />
      <DashboardView concerts={(concerts ?? []) as Concert[]} />
    </div>
  );
}
