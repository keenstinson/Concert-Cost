import { LibraryView } from "@/components/LibraryView";
import { PageHeader } from "@/components/PageHeader";
import type { LibraryFavorite } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function LibraryPage() {
  const supabase = await createClient();
  const { data: favorites } = await supabase
    .from("library_favorites")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <PageHeader
        title="My Library"
        subtitle="Artists and songs you want to remember from your shows."
      />
      <LibraryView initialFavorites={(favorites ?? []) as LibraryFavorite[]} />
    </div>
  );
}
