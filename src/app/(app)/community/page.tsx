import { Suspense } from "react";
import { CommunityView } from "@/components/CommunityView";
import { PageHeader } from "@/components/PageHeader";
import type { ConcertThread } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function CommunityPage() {
  const supabase = await createClient();
  const { data: threads } = await supabase
    .from("concert_threads")
    .select("*")
    .order("concert_date", { ascending: true });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Community"
        subtitle="Chat with others going to the same show."
      />
      <Suspense fallback={<p className="text-center opacity-70">Loading…</p>}>
        <CommunityView threads={(threads ?? []) as ConcertThread[]} />
      </Suspense>
    </div>
  );
}
