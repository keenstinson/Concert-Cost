"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { UpcomingWatchlist, UserProfile } from "@/lib/database.types";
import { FormField } from "@/components/forms/FormField";
import { formatDate } from "@/lib/metrics";
import { matchesHomeArea } from "@/lib/threads";
import { toast } from "@/lib/toast";

const inputClass = "input input-bordered input-primary w-full";

export function NearMeView({
  profile,
  watchlist: initialWatchlist,
}: {
  profile: UserProfile | null;
  watchlist: UpcomingWatchlist[];
}) {
  const [profileState, setProfileState] = useState(profile);
  const [watchlist, setWatchlist] = useState(initialWatchlist);
  const [homeCity, setHomeCity] = useState(profile?.home_city ?? "");
  const [homeState, setHomeState] = useState(profile?.home_state ?? "");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [artist, setArtist] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [remindDays, setRemindDays] = useState("7");
  const [loading, setLoading] = useState(false);

  async function saveProfile(e: React.FormEvent) {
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
    const row = {
      user_id: user.id,
      home_city: homeCity.trim(),
      home_state: homeState.trim(),
      display_name: displayName.trim() || null,
      updated_at: new Date().toISOString(),
    };
    const { error } = profileState
      ? await supabase.from("user_profiles").update(row).eq("user_id", user.id)
      : await supabase.from("user_profiles").insert(row);
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setProfileState(row as UserProfile);
    toast.success("Location saved!");
  }

  async function addWatch(e: React.FormEvent) {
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
    const { data, error } = await supabase
      .from("upcoming_watchlist")
      .insert({
        user_id: user.id,
        artist: artist.trim(),
        venue: venue.trim(),
        city: city.trim(),
        state: state.trim(),
        event_date: eventDate,
        remind_days_before: parseInt(remindDays, 10) || 7,
      })
      .select("*")
      .single();
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setWatchlist((prev) =>
      [...prev, data as UpcomingWatchlist].sort(
        (a, b) => a.event_date.localeCompare(b.event_date),
      ),
    );
    setArtist("");
    setVenue("");
    setCity("");
    setState("");
    setEventDate("");
    toast.success("Show added to your watchlist!");
  }

  async function removeWatch(id: string) {
    const supabase = createClient();
    await supabase.from("upcoming_watchlist").delete().eq("id", id);
    setWatchlist((prev) => prev.filter((w) => w.id !== id));
    toast.success("Removed from watchlist.");
  }

  return (
    <div className="page-enter space-y-8">
      <section className="app-card shadow-sm">
        <div className="card-body space-y-4">
          <h2 className="text-lg font-semibold">Your home area</h2>
          <p className="text-sm text-base-content/70">
            We use this to highlight shows in your area on your watchlist.
          </p>
          <form onSubmit={saveProfile} className="space-y-4">
            <FormField label="Display name" htmlFor="display_name" helper="Shown on Community boards">
              <input
                id="display_name"
                className={inputClass}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Optional"
              />
            </FormField>
            <FormField label="Home city" htmlFor="home_city" required>
              <input
                id="home_city"
                className={inputClass}
                value={homeCity}
                onChange={(e) => setHomeCity(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Home state" htmlFor="home_state" required>
              <input
                id="home_state"
                className={inputClass}
                value={homeState}
                onChange={(e) => setHomeState(e.target.value)}
                required
              />
            </FormField>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              Save location
            </button>
          </form>
        </div>
      </section>

      <section className="app-card shadow-sm">
        <div className="card-body space-y-4">
          <h2 className="text-lg font-semibold">Upcoming shows to track</h2>
          <form onSubmit={addWatch} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Artist" htmlFor="w_artist" required>
              <input
                id="w_artist"
                className={inputClass}
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Venue" htmlFor="w_venue" required>
              <input
                id="w_venue"
                className={inputClass}
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
              />
            </FormField>
            <FormField label="City" htmlFor="w_city" required>
              <input
                id="w_city"
                className={inputClass}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </FormField>
            <FormField label="State" htmlFor="w_state" required>
              <input
                id="w_state"
                className={inputClass}
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Event date" htmlFor="w_date" required>
              <input
                id="w_date"
                type="date"
                className={inputClass}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
              />
            </FormField>
            <FormField
              label="Remind me (days before)"
              htmlFor="w_remind"
              helper="In-app reminder on your dashboard"
            >
              <input
                id="w_remind"
                type="number"
                min="0"
                className={inputClass}
                value={remindDays}
                onChange={(e) => setRemindDays(e.target.value)}
              />
            </FormField>
            <div className="md:col-span-2">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                Add to watchlist
              </button>
            </div>
          </form>
        </div>
      </section>

      {watchlist.length === 0 ? (
        <p className="text-center text-base-content/70">
          No upcoming shows yet. Add one above to get reminders.
        </p>
      ) : (
        <ul className="space-y-3">
          {watchlist.map((item) => {
            const inArea = matchesHomeArea(
              profileState?.home_city,
              profileState?.home_state,
              item.city,
              item.state,
            );
            return (
              <li key={item.id} className="app-card shadow-sm">
                <div className="card-body flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{item.artist}</p>
                    <p className="flex items-center gap-1 text-sm text-base-content/70">
                      <MapPin className="h-4 w-4" aria-hidden />
                      {item.venue} · {item.city}, {item.state}
                    </p>
                    <p className="text-sm">{formatDate(item.event_date)}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {inArea && (
                        <span className="badge badge-success badge-sm">In your area</span>
                      )}
                      <span className="badge badge-outline badge-sm">
                        Remind {item.remind_days_before}d before
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link
                      href={`/community?artist=${encodeURIComponent(item.artist)}&venue=${encodeURIComponent(item.venue)}&city=${encodeURIComponent(item.city)}&state=${encodeURIComponent(item.state)}&date=${item.event_date}`}
                      className="btn btn-outline btn-primary btn-sm"
                    >
                      Community
                    </Link>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm btn-circle text-error"
                      onClick={() => removeWatch(item.id)}
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
