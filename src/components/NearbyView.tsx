"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Bell, Calendar, MapPin, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import { formatDate } from "@/lib/metrics";
import { matchesLocation, todayIsoDate } from "@/lib/nearby";
import type {
  ConcertThread,
  UserNotification,
  UserProfile,
} from "@/lib/database.types";
import { FormField } from "@/components/forms/FormField";

const inputClass = "input input-bordered input-primary w-full";

const emptyEventForm = {
  artist: "",
  concert_name: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
};

export function NearbyView({
  initialProfile,
  initialEvents,
  initialNotifications,
}: {
  initialProfile: UserProfile | null;
  initialEvents: ConcertThread[];
  initialNotifications: UserNotification[];
}) {
  const [profile, setProfile] = useState({
    home_city: initialProfile?.home_city ?? "",
    home_state: initialProfile?.home_state ?? "",
    display_name: initialProfile?.display_name ?? "",
    notify_local_events: initialProfile?.notify_local_events ?? true,
  });
  const [events, setEvents] = useState(initialEvents);
  const [notifications, setNotifications] =
    useState<UserNotification[]>(initialNotifications);
  const [eventForm, setEventForm] = useState(emptyEventForm);
  const [savingProfile, setSavingProfile] = useState(false);
  const [postingEvent, setPostingEvent] = useState(false);

  const profileForMatch: UserProfile | null = profile.home_city && profile.home_state
    ? {
        user_id: initialProfile?.user_id ?? "",
        home_city: profile.home_city,
        home_state: profile.home_state,
        display_name: profile.display_name || null,
        notify_local_events: profile.notify_local_events,
        created_at: initialProfile?.created_at ?? "",
        updated_at: initialProfile?.updated_at ?? "",
      }
    : null;

  const localEvents = profileForMatch
    ? events.filter((e) => matchesLocation(e, profileForMatch))
    : [];

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const refreshData = useCallback(async () => {
    const supabase = createClient();
    const today = todayIsoDate();

    const [eventsRes, notifsRes] = await Promise.all([
      supabase
        .from("concert_threads")
        .select("*")
        .eq("is_upcoming", true)
        .gte("concert_date", today)
        .order("concert_date", { ascending: true }),
      supabase
        .from("user_notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

    if (eventsRes.data) setEvents(eventsRes.data as ConcertThread[]);
    if (notifsRes.data) setNotifications(notifsRes.data as UserNotification[]);
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in.");
      setSavingProfile(false);
      return;
    }

    const row = {
      user_id: user.id,
      home_city: profile.home_city.trim() || null,
      home_state: profile.home_state.trim() || null,
      display_name: profile.display_name.trim() || null,
      notify_local_events: profile.notify_local_events,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("user_profiles").upsert(row);
    setSavingProfile(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Location saved.");
    await refreshData();
  }

  async function postEvent(e: React.FormEvent) {
    e.preventDefault();
    setPostingEvent(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in.");
      setPostingEvent(false);
      return;
    }

    const { error } = await supabase.from("concert_threads").insert({
      artist: eventForm.artist.trim(),
      concert_name: eventForm.concert_name.trim() || eventForm.artist.trim(),
      venue: eventForm.venue.trim(),
      city: eventForm.city.trim(),
      state: eventForm.state.trim(),
      concert_date: eventForm.concert_date,
      is_upcoming: true,
      created_by: user.id,
    });

    setPostingEvent(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Show posted to the community.");
    setEventForm(emptyEventForm);
    await refreshData();
  }

  async function markAllRead() {
    const supabase = createClient();
    const unreadIds = notifications.filter((n) => !n.read_at).map((n) => n.id);
    if (unreadIds.length === 0) return;

    const now = new Date().toISOString();
    const { error } = await supabase
      .from("user_notifications")
      .update({ read_at: now })
      .in("id", unreadIds);

    if (error) {
      toast.error(error.message);
      return;
    }

    setNotifications((prev) =>
      prev.map((n) => (n.read_at ? n : { ...n, read_at: now })),
    );
    toast.success("All notifications marked read.");
  }

  async function markOneRead(id: string) {
    const supabase = createClient();
    const now = new Date().toISOString();
    await supabase
      .from("user_notifications")
      .update({ read_at: now })
      .eq("id", id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: now } : n)),
    );
  }

  return (
    <div className="page-enter space-y-8">
      <section className="app-card shadow-sm">
        <div className="card-body space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <MapPin className="h-5 w-5 text-primary" aria-hidden />
            Your location
          </h2>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="City" htmlFor="home_city" required>
                <input
                  id="home_city"
                  className={inputClass}
                  value={profile.home_city}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, home_city: e.target.value }))
                  }
                  required
                  disabled={savingProfile}
                />
              </FormField>
              <FormField label="State" htmlFor="home_state" required>
                <input
                  id="home_state"
                  className={inputClass}
                  value={profile.home_state}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, home_state: e.target.value }))
                  }
                  required
                  disabled={savingProfile}
                />
              </FormField>
            </div>
            <FormField
              label="Display name"
              htmlFor="display_name"
              helper="Shown on community message boards"
            >
              <input
                id="display_name"
                className={inputClass}
                value={profile.display_name}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, display_name: e.target.value }))
                }
                disabled={savingProfile}
              />
            </FormField>
            <label className="label cursor-pointer justify-start gap-3">
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={profile.notify_local_events}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    notify_local_events: e.target.checked,
                  }))
                }
                disabled={savingProfile}
              />
              <span className="label-text">
                Notify me about shows in my area
              </span>
            </label>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingProfile}
            >
              {savingProfile ? "Saving…" : "Save location"}
            </button>
          </form>
        </div>
      </section>

      <section className="app-card shadow-sm">
        <div className="card-body space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Bell className="h-5 w-5 text-primary" aria-hidden />
              Notifications
              {unreadCount > 0 && (
                <span className="badge badge-primary badge-sm">
                  {unreadCount}
                </span>
              )}
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={markAllRead}
              >
                Mark all read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-base-content/70">
              No notifications yet. Post or discover shows in your city to get
              alerts.
            </p>
          ) : (
            <ul className="space-y-2">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`rounded-lg border p-3 ${
                    n.read_at
                      ? "border-base-300/50 bg-base-200/30"
                      : "border-primary/30 bg-primary/5"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{n.title}</p>
                      <p className="text-sm text-base-content/80">{n.body}</p>
                    </div>
                    {n.thread_id && (
                      <Link
                        href={`/events/${n.thread_id}`}
                        className="btn btn-ghost btn-xs"
                        onClick={() => !n.read_at && markOneRead(n.id)}
                      >
                        View
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="app-card shadow-sm">
        <div className="card-body space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Calendar className="h-5 w-5 text-primary" aria-hidden />
            Upcoming shows near you
          </h2>
          {!profile.home_city || !profile.home_state ? (
            <p className="text-sm text-base-content/70">
              Save your city and state above to see community shows in your area.
            </p>
          ) : localEvents.length === 0 ? (
            <p className="text-sm text-base-content/70">
              No upcoming shows in {profile.home_city}, {profile.home_state}{" "}
              yet. Be the first to add one below.
            </p>
          ) : (
            <ul className="space-y-3">
              {localEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-base-300/50 p-4"
                >
                  <div>
                    <p className="font-semibold">{ev.artist}</p>
                    <p className="text-sm text-base-content/80">
                      {ev.venue} · {ev.city}, {ev.state}
                    </p>
                    <p className="text-sm text-base-content/60">
                      {formatDate(ev.concert_date)}
                    </p>
                  </div>
                  <Link
                    href={`/events/${ev.id}`}
                    className="btn btn-primary btn-sm"
                  >
                    View board
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="app-card shadow-sm">
        <div className="card-body space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Plus className="h-5 w-5 text-primary" aria-hidden />
            Add a show to the community
          </h2>
          <form onSubmit={postEvent} className="space-y-4">
            <FormField label="Artist" htmlFor="ev_artist" required>
              <input
                id="ev_artist"
                className={inputClass}
                value={eventForm.artist}
                onChange={(e) =>
                  setEventForm((f) => ({ ...f, artist: e.target.value }))
                }
                required
                disabled={postingEvent}
              />
            </FormField>
            <FormField label="Concert name" htmlFor="ev_concert_name">
              <input
                id="ev_concert_name"
                className={inputClass}
                placeholder="Optional — defaults to artist"
                value={eventForm.concert_name}
                onChange={(e) =>
                  setEventForm((f) => ({ ...f, concert_name: e.target.value }))
                }
                disabled={postingEvent}
              />
            </FormField>
            <FormField label="Venue" htmlFor="ev_venue" required>
              <input
                id="ev_venue"
                className={inputClass}
                value={eventForm.venue}
                onChange={(e) =>
                  setEventForm((f) => ({ ...f, venue: e.target.value }))
                }
                required
                disabled={postingEvent}
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="City" htmlFor="ev_city" required>
                <input
                  id="ev_city"
                  className={inputClass}
                  value={eventForm.city}
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, city: e.target.value }))
                  }
                  required
                  disabled={postingEvent}
                />
              </FormField>
              <FormField label="State" htmlFor="ev_state" required>
                <input
                  id="ev_state"
                  className={inputClass}
                  value={eventForm.state}
                  onChange={(e) =>
                    setEventForm((f) => ({ ...f, state: e.target.value }))
                  }
                  required
                  disabled={postingEvent}
                />
              </FormField>
            </div>
            <FormField label="Date" htmlFor="ev_date" required>
              <input
                id="ev_date"
                type="date"
                className={inputClass}
                min={todayIsoDate()}
                value={eventForm.concert_date}
                onChange={(e) =>
                  setEventForm((f) => ({ ...f, concert_date: e.target.value }))
                }
                required
                disabled={postingEvent}
              />
            </FormField>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={postingEvent}
            >
              {postingEvent ? "Posting…" : "Post upcoming show"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
