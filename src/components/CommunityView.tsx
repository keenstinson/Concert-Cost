"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageSquare, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ConcertThread } from "@/lib/database.types";
import { FormField } from "@/components/forms/FormField";
import { formatDate } from "@/lib/metrics";
import { threadLocation, threadTitle } from "@/lib/threads";
import { toast } from "@/lib/toast";

const inputClass = "input input-bordered input-primary w-full";

export function CommunityView({ threads }: { threads: ConcertThread[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(
    Boolean(searchParams.get("artist")),
  );
  const [artist, setArtist] = useState(searchParams.get("artist") ?? "");
  const [venue, setVenue] = useState(searchParams.get("venue") ?? "");
  const [city, setCity] = useState(searchParams.get("city") ?? "");
  const [state, setState] = useState(searchParams.get("state") ?? "");
  const [concertDate, setConcertDate] = useState(searchParams.get("date") ?? "");
  const [loading, setLoading] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.artist.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.venue.toLowerCase().includes(q),
    );
  }, [threads, query]);

  async function createThread(e: React.FormEvent) {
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

    const { data: existing } = await supabase
      .from("concert_threads")
      .select("id")
      .eq("artist", artist.trim())
      .eq("venue", venue.trim())
      .eq("city", city.trim())
      .eq("state", state.trim())
      .eq("concert_date", concertDate)
      .maybeSingle();

    if (existing) {
      setLoading(false);
      router.push(`/community/${existing.id}`);
      return;
    }

    const { data, error } = await supabase
      .from("concert_threads")
      .insert({
        artist: artist.trim(),
        venue: venue.trim(),
        city: city.trim(),
        state: state.trim(),
        concert_date: concertDate,
        created_by: user.id,
      })
      .select("id")
      .single();

    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push(`/community/${data.id}`);
  }

  return (
    <div className="page-enter space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          className="input input-bordered input-primary flex-1 min-w-[12rem]"
          placeholder="Search artist or city…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-primary btn-sm gap-1"
          onClick={() => setShowCreate((v) => !v)}
        >
          <Plus className="h-4 w-4" aria-hidden />
          Start discussion
        </button>
      </div>

      {showCreate && (
        <form onSubmit={createThread} className="app-card shadow-sm">
          <div className="card-body space-y-4">
            <h3 className="font-semibold">Start a message board for a show</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Artist" htmlFor="t_artist" required>
                <input
                  id="t_artist"
                  className={inputClass}
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  required
                />
              </FormField>
              <FormField label="Venue" htmlFor="t_venue" required>
                <input
                  id="t_venue"
                  className={inputClass}
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  required
                />
              </FormField>
              <FormField label="City" htmlFor="t_city" required>
                <input
                  id="t_city"
                  className={inputClass}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </FormField>
              <FormField label="State" htmlFor="t_state" required>
                <input
                  id="t_state"
                  className={inputClass}
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
              </FormField>
              <FormField label="Concert date" htmlFor="t_date" required>
                <input
                  id="t_date"
                  type="date"
                  className={inputClass}
                  value={concertDate}
                  onChange={(e) => setConcertDate(e.target.value)}
                  required
                />
              </FormField>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Creating…" : "Open message board"}
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <p className="text-center text-base-content/70">
          No discussions yet. Start one for a show you are attending!
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((t) => (
            <li key={t.id}>
              <Link
                href={`/community/${t.id}`}
                className="app-card block shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="card-body flex items-center gap-3">
                  <MessageSquare className="h-8 w-8 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="font-semibold">{threadTitle(t)}</p>
                    <p className="text-sm text-base-content/70">
                      {threadLocation(t)} · {formatDate(t.concert_date)}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
