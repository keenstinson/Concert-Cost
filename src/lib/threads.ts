import type { ConcertThread } from "@/lib/database.types";

export function threadTitle(t: Pick<ConcertThread, "artist" | "venue" | "city" | "state">) {
  return `${t.artist} at ${t.venue}`;
}

export function threadLocation(t: Pick<ConcertThread, "city" | "state">) {
  return `${t.city}, ${t.state}`;
}

export function matchesHomeArea(
  homeCity: string | null | undefined,
  homeState: string | null | undefined,
  city: string,
  state: string,
) {
  if (!homeCity || !homeState) return false;
  return (
    homeCity.trim().toLowerCase() === city.trim().toLowerCase() &&
    homeState.trim().toLowerCase() === state.trim().toLowerCase()
  );
}

export function displayAuthor(
  displayName: string | null | undefined,
  email: string | null | undefined,
) {
  if (displayName?.trim()) return displayName.trim();
  if (email) return email.split("@")[0];
  return "Concert fan";
}
