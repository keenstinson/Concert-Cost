"use client";

import { useMemo, useState } from "react";
import { Heart, Music2, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { LibraryFavorite, LibraryItemType } from "@/lib/database.types";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/forms/FormField";
import { toast } from "@/lib/toast";

const inputClass = "input input-bordered input-primary w-full";

type Filter = "all" | "artist" | "song";

export function LibraryView({
  initialFavorites,
}: {
  initialFavorites: LibraryFavorite[];
}) {
  const [favorites, setFavorites] = useState(initialFavorites);
  const [filter, setFilter] = useState<Filter>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [itemType, setItemType] = useState<LibraryItemType>("artist");
  const [name, setName] = useState("");
  const [artistName, setArtistName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const filtered = useMemo(() => {
    if (filter === "all") return favorites;
    return favorites.filter((f) => f.item_type === filter);
  }, [favorites, filter]);

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase
      .from("library_favorites")
      .select("*")
      .order("created_at", { ascending: false });
    setFavorites((data ?? []) as LibraryFavorite[]);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in.");
      setLoading(false);
      return;
    }
    if (itemType === "song" && !artistName.trim()) {
      toast.error("Please enter the artist for this song.");
      setLoading(false);
      return;
    }
    const { error } = await supabase.from("library_favorites").insert({
      user_id: user.id,
      item_type: itemType,
      name: name.trim(),
      artist_name: itemType === "song" ? artistName.trim() : null,
      notes: notes.trim() || null,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Added to your library!");
    setName("");
    setArtistName("");
    setNotes("");
    setShowAdd(false);
    await refresh();
  }

  async function remove(id: string) {
    const supabase = createClient();
    await supabase.from("library_favorites").delete().eq("id", id);
    toast.success("Removed from library.");
    await refresh();
  }

  return (
    <div className="page-enter space-y-8">
      <div className="flex flex-wrap gap-2">
        {(["all", "artist", "song"] as const).map((f) => (
          <button
            key={f}
            type="button"
            className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-outline"}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f === "artist" ? "Artists" : "Songs"}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-outline btn-primary btn-sm ml-auto"
          onClick={() => setShowAdd((v) => !v)}
        >
          {showAdd ? "Cancel" : "Add manually"}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="app-card shadow-sm">
          <div className="card-body space-y-4">
            <h3 className="font-semibold">Add to library</h3>
            <FormField label="Type" htmlFor="item_type">
              <select
                id="item_type"
                className="select select-bordered select-primary w-full"
                value={itemType}
                onChange={(e) => setItemType(e.target.value as LibraryItemType)}
              >
                <option value="artist">Artist</option>
                <option value="song">Song</option>
              </select>
            </FormField>
            <FormField
              label={itemType === "artist" ? "Artist name" : "Song title"}
              htmlFor="lib_name"
              required
            >
              <input
                id="lib_name"
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </FormField>
            {itemType === "song" && (
              <FormField label="Artist" htmlFor="lib_artist" required>
                <input
                  id="lib_artist"
                  className={inputClass}
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  required
                />
              </FormField>
            )}
            <FormField label="Notes" htmlFor="lib_notes">
              <input
                id="lib_notes"
                className={inputClass}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </FormField>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving…" : "Save to library"}
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          message="No favorites saved yet."
          hint="Tap the heart on a concert card or add artists and songs manually."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.map((f) => (
            <div key={f.id} className="app-card shadow-sm">
              <div className="card-body gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {f.item_type === "artist" ? (
                      <User className="h-5 w-5 text-primary" aria-hidden />
                    ) : (
                      <Music2 className="h-5 w-5 text-secondary" aria-hidden />
                    )}
                    <div>
                      <p className="font-semibold">{f.name}</p>
                      {f.item_type === "song" && f.artist_name && (
                        <p className="text-sm text-base-content/70">{f.artist_name}</p>
                      )}
                      <p className="text-xs capitalize text-base-content/50">
                        {f.item_type}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-circle text-error"
                    onClick={() => remove(f.id)}
                    aria-label="Remove from library"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                </div>
                {f.notes && (
                  <p className="text-sm text-base-content/70">{f.notes}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
