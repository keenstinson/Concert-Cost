export function normalizeLocation(value: string): string {
  return value.trim().toLowerCase();
}

export function matchesLocation(
  event: { city: string; state: string },
  profile: { home_city: string | null; home_state: string | null },
): boolean {
  if (!profile.home_city?.trim() || !profile.home_state?.trim()) {
    return false;
  }
  return (
    normalizeLocation(event.city) === normalizeLocation(profile.home_city) &&
    normalizeLocation(event.state) === normalizeLocation(profile.home_state)
  );
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}
