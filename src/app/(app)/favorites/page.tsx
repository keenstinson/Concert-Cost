import { FavoritesList } from "@/components/FavoritesList";
import { PageHeader } from "@/components/PageHeader";
import type { LibraryFavorite } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data: favorites } = await supabase
    .from("library_favorites")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Favorites"
        subtitle="Artists and songs you have saved from your shows."
      />
      <FavoritesList initialFavorites={(favorites ?? []) as LibraryFavorite[]} />
    </div>
  );
}
