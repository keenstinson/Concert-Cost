import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConcertThread } from "@/lib/database.types";

type ThreadFields = {
  artist: string;
  concert_name: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
};

/** Find an existing shared thread for the same show, or create one for past concerts. */
export async function findOrCreateThread(
  supabase: SupabaseClient,
  userId: string,
  fields: ThreadFields,
  isUpcoming: boolean,
): Promise<{ threadId: string | null; error: string | null }> {
  const { data: existing } = await supabase
    .from("concert_threads")
    .select("id")
    .eq("artist", fields.artist.trim())
    .eq("venue", fields.venue.trim())
    .eq("concert_date", fields.concert_date)
    .eq("city", fields.city.trim())
    .eq("state", fields.state.trim())
    .maybeSingle();

  if (existing?.id) {
    return { threadId: existing.id, error: null };
  }

  const { data: created, error } = await supabase
    .from("concert_threads")
    .insert({
      artist: fields.artist.trim(),
      concert_name: fields.concert_name.trim(),
      venue: fields.venue.trim(),
      city: fields.city.trim(),
      state: fields.state.trim(),
      concert_date: fields.concert_date,
      is_upcoming: isUpcoming,
      created_by: userId,
    })
    .select("id")
    .single();

  if (error) {
    return { threadId: null, error: error.message };
  }

  return { threadId: created.id, error: null };
}

export function displayNameFromProfile(
  profile: { display_name: string | null } | null,
  email: string,
): string {
  if (profile?.display_name?.trim()) {
    return profile.display_name.trim();
  }
  return email.split("@")[0] ?? "Fan";
}

export type ThreadWithMeta = ConcertThread;
