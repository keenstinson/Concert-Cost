"use client";

import { useMemo, useState } from "react";
import { toast } from "@/lib/toast";
import { createClient } from "@/lib/supabase/client";
import { FormField } from "@/components/forms/FormField";
import { FunRatingPicker } from "@/components/forms/FunRatingPicker";
import { formatCurrency, totalCost } from "@/lib/metrics";
import type { ConcertInsert } from "@/lib/database.types";
import type { CostFields } from "@/lib/metrics";
import { findOrCreateThread } from "@/lib/threads";

const emptyCosts: CostFields = {
  ticket_cost: 0,
  ticket_fees: 0,
  parking_cost: 0,
  food_drink_cost: 0,
  merchandise_cost: 0,
  lodging_cost: 0,
  travel_cost: 0,
  other_cost: 0,
};

const initialForm = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "",
  hours_at_event: "",
  notes: "",
  highlight_song: "",
  link_community_board: false,
  fun_rating: 7,
  ...Object.fromEntries(
    Object.keys(emptyCosts).map((k) => [k, "0"]),
  ) as Record<keyof CostFields, string>,
};

const COST_FIELDS = [
  ["ticket_cost", "Ticket cost"],
  ["ticket_fees", "Ticket fees"],
  ["parking_cost", "Parking cost"],
  ["food_drink_cost", "Food and drink"],
  ["merchandise_cost", "Merchandise"],
  ["lodging_cost", "Hotel or lodging"],
  ["travel_cost", "Travel or gas"],
  ["other_cost", "Other cost"],
] as const;

const inputClass = "input input-bordered input-primary w-full";

export function AddConcertForm() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const costs: CostFields = useMemo(
    () => ({
      ticket_cost: parseFloat(form.ticket_cost) || 0,
      ticket_fees: parseFloat(form.ticket_fees) || 0,
      parking_cost: parseFloat(form.parking_cost) || 0,
      food_drink_cost: parseFloat(form.food_drink_cost) || 0,
      merchandise_cost: parseFloat(form.merchandise_cost) || 0,
      lodging_cost: parseFloat(form.lodging_cost) || 0,
      travel_cost: parseFloat(form.travel_cost) || 0,
      other_cost: parseFloat(form.other_cost) || 0,
    }),
    [form],
  );

  const liveTotal = totalCost(costs);

  function updateField(name: string, value: string | number | boolean) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFieldError(null);

    const hours = parseFloat(form.hours_at_event);
    if (!hours || hours <= 0) {
      setFieldError("hours_at_event");
      toast.error("Please enter hours at the event (must be greater than 0).");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You must be logged in to save a concert.");
      setLoading(false);
      return;
    }

    let threadId: string | null = null;
    if (form.link_community_board) {
      const isUpcoming = form.concert_date >= new Date().toISOString().slice(0, 10);
      const { threadId: id, error: threadError } = await findOrCreateThread(
        supabase,
        user.id,
        {
          artist: form.artist,
          concert_name: form.concert_name,
          venue: form.venue,
          city: form.city,
          state: form.state,
          concert_date: form.concert_date,
        },
        isUpcoming,
      );
      if (threadError) {
        toast.error(threadError);
        setLoading(false);
        return;
      }
      threadId = id;
    }

    const payload: ConcertInsert = {
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: parseFloat(form.distance_from_home) || 0,
      hours_at_event: hours,
      ticket_cost: costs.ticket_cost,
      ticket_fees: costs.ticket_fees,
      parking_cost: costs.parking_cost,
      food_drink_cost: costs.food_drink_cost,
      merchandise_cost: costs.merchandise_cost,
      lodging_cost: costs.lodging_cost,
      travel_cost: costs.travel_cost,
      other_cost: costs.other_cost,
      fun_rating: form.fun_rating,
      notes: form.notes.trim() || null,
      highlight_song: form.highlight_song.trim() || null,
      thread_id: threadId,
    };

    const { error: insertError } = await supabase
      .from("concerts")
      .insert(payload);

    setLoading(false);

    if (insertError) {
      toast.error(insertError.message);
      return;
    }

    toast.success("Concert saved! Check your dashboard or add another.");
    setForm(initialForm);
  }

  return (
    <>
      <form
        id="add-concert-form"
        onSubmit={handleSubmit}
        className="page-enter space-y-8 pb-28 md:pb-8"
      >
        <section className="app-card shadow-sm">
          <div className="card-body space-y-4">
            <h2 className="text-lg font-semibold">Concert details</h2>
            <FormField label="Concert name" htmlFor="concert_name" required>
              <input
                id="concert_name"
                className={inputClass}
                value={form.concert_name}
                onChange={(e) => updateField("concert_name", e.target.value)}
                required
                disabled={loading}
              />
            </FormField>
            <FormField label="Artist or band" htmlFor="artist" required>
              <input
                id="artist"
                className={inputClass}
                value={form.artist}
                onChange={(e) => updateField("artist", e.target.value)}
                required
                disabled={loading}
              />
            </FormField>
            <FormField label="Venue" htmlFor="venue" required>
              <input
                id="venue"
                className={inputClass}
                value={form.venue}
                onChange={(e) => updateField("venue", e.target.value)}
                required
                disabled={loading}
              />
            </FormField>
            <FormField label="City" htmlFor="city" required>
              <input
                id="city"
                className={inputClass}
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
                required
                disabled={loading}
              />
            </FormField>
            <FormField label="State" htmlFor="state" required>
              <input
                id="state"
                className={inputClass}
                value={form.state}
                onChange={(e) => updateField("state", e.target.value)}
                required
                disabled={loading}
              />
            </FormField>
            <FormField label="Concert date" htmlFor="concert_date" required>
              <input
                id="concert_date"
                type="date"
                className={inputClass}
                value={form.concert_date}
                onChange={(e) => updateField("concert_date", e.target.value)}
                required
                disabled={loading}
              />
            </FormField>
            <FormField
              label="Distance from home"
              htmlFor="distance_from_home"
              helper="Miles from your home"
            >
              <input
                id="distance_from_home"
                type="number"
                min="0"
                step="0.1"
                className={inputClass}
                value={form.distance_from_home}
                onChange={(e) =>
                  updateField("distance_from_home", e.target.value)
                }
                disabled={loading}
              />
            </FormField>
            <FormField
              label="Hours at event"
              htmlFor="hours_at_event"
              helper="Approximate time at the show"
              required
              error={
                fieldError === "hours_at_event"
                  ? "Must be greater than 0"
                  : undefined
              }
            >
              <input
                id="hours_at_event"
                type="number"
                min="0.1"
                step="0.25"
                className={inputClass}
                value={form.hours_at_event}
                onChange={(e) => updateField("hours_at_event", e.target.value)}
                required
                disabled={loading}
              />
            </FormField>
            <FormField
              label="Favorite song from the show"
              htmlFor="highlight_song"
              helper="Optional — save to Favorites later from My Concerts"
            >
              <input
                id="highlight_song"
                className={inputClass}
                value={form.highlight_song}
                onChange={(e) => updateField("highlight_song", e.target.value)}
                disabled={loading}
              />
            </FormField>
            <FormField
              label="Notes"
              htmlFor="notes"
              helper="Optional memories or details"
            >
              <textarea
                id="notes"
                className="textarea textarea-bordered textarea-primary w-full"
                rows={3}
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                disabled={loading}
              />
            </FormField>
            <label className="label cursor-pointer justify-start gap-3">
              <input
                type="checkbox"
                className="checkbox checkbox-primary"
                checked={form.link_community_board}
                onChange={(e) =>
                  updateField("link_community_board", e.target.checked)
                }
                disabled={loading}
              />
              <span className="label-text">
                Create or link a community board for this show
              </span>
            </label>
          </div>
        </section>

        <section className="app-card shadow-sm">
          <div className="card-body space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Costs</h2>
              <div className="badge badge-primary badge-lg">
                Total: {formatCurrency(liveTotal)}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {COST_FIELDS.map(([key, label]) => (
                <FormField key={key} label={label} htmlFor={key}>
                  <input
                    id={key}
                    type="number"
                    min="0"
                    step="0.01"
                    className={inputClass}
                    value={form[key]}
                    onChange={(e) => updateField(key, e.target.value)}
                    disabled={loading}
                  />
                </FormField>
              ))}
            </div>
          </div>
        </section>

        <section className="app-card shadow-sm">
          <div className="card-body">
            <h2 className="mb-4 text-lg font-semibold">How fun was it?</h2>
            <FunRatingPicker
              value={form.fun_rating}
              onChange={(n) => updateField("fun_rating", n)}
            />
          </div>
        </section>

        <button
          type="submit"
          className="btn btn-primary btn-lg hidden w-full md:flex"
          disabled={loading}
        >
          {loading && (
            <span className="loading loading-spinner loading-sm" aria-hidden />
          )}
          {loading ? "Saving…" : "Save concert"}
        </button>
      </form>

      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-base-300 bg-base-100/95 p-3 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-base-content/60">Total cost</p>
            <p className="text-lg font-bold">{formatCurrency(liveTotal)}</p>
          </div>
          <button
            type="submit"
            form="add-concert-form"
            className="btn btn-primary btn-md shrink-0"
            disabled={loading}
          >
            {loading && (
              <span className="loading loading-spinner loading-sm" aria-hidden />
            )}
            {loading ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </>
  );
}
