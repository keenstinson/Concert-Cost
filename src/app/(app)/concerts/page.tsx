import { ConcertsGrid } from "@/components/ConcertsGrid";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import type { Concert } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function MyConcertsPage() {
  const supabase = await createClient();
  const { data: concerts } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const list = (concerts ?? []) as Concert[];

  return (
    <div className="space-y-8">
      <PageHeader
        title="My Concerts"
        subtitle="Every show you have logged, with costs and fun scores."
      />

      {list.length === 0 ? (
        <EmptyState
          message="No concerts logged yet. Add your first concert to start seeing your dashboard."
          hint="Your shows will appear here with costs and fun scores."
        />
      ) : (
        <ConcertsGrid concerts={list} />
      )}
    </div>
  );
}
