import { ConcertsList } from "@/components/ConcertsList";
import { PageHeader } from "@/components/PageHeader";
import type { Concert, ConcertSong, LibraryFavorite } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function MyConcertsPage() {
  const supabase = await createClient();
  const { data: concerts } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const { data: songs } = await supabase.from("concert_songs").select("*");

  const { data: favorites } = await supabase.from("library_favorites").select("*");

  return (
    <div className="space-y-8">
      <PageHeader
        title="My Concerts"
        subtitle="Every show you have logged, with costs and fun scores."
      />
      <ConcertsList
        concerts={(concerts ?? []) as Concert[]}
        songs={(songs ?? []) as ConcertSong[]}
        favorites={(favorites ?? []) as LibraryFavorite[]}
      />
    </div>
  );
}
