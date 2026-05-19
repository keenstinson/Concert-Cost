import type { UpcomingWatchlist } from "@/lib/database.types";

export function isReminderDue(item: UpcomingWatchlist, today = new Date()) {
  if (item.reminded_at) return false;
  const event = new Date(item.event_date + "T12:00:00");
  const remindFrom = new Date(event);
  remindFrom.setDate(remindFrom.getDate() - item.remind_days_before);
  const startOfToday = new Date(today);
  startOfToday.setHours(0, 0, 0, 0);
  return startOfToday >= remindFrom && startOfToday <= event;
}
