import type { Concert } from "@/lib/database.types";

export type CostFields = Pick<
  Concert,
  | "ticket_cost"
  | "ticket_fees"
  | "parking_cost"
  | "food_drink_cost"
  | "merchandise_cost"
  | "lodging_cost"
  | "travel_cost"
  | "other_cost"
>;

export const COST_CATEGORIES: {
  key: keyof CostFields;
  label: string;
}[] = [
  { key: "ticket_cost", label: "Tickets" },
  { key: "ticket_fees", label: "Ticket fees" },
  { key: "parking_cost", label: "Parking" },
  { key: "food_drink_cost", label: "Food & drink" },
  { key: "merchandise_cost", label: "Merchandise" },
  { key: "lodging_cost", label: "Hotel / lodging" },
  { key: "travel_cost", label: "Travel / gas" },
  { key: "other_cost", label: "Other" },
];

export function totalCost(costs: CostFields): number {
  return (
    Number(costs.ticket_cost) +
    Number(costs.ticket_fees) +
    Number(costs.parking_cost) +
    Number(costs.food_drink_cost) +
    Number(costs.merchandise_cost) +
    Number(costs.lodging_cost) +
    Number(costs.travel_cost) +
    Number(costs.other_cost)
  );
}

export function costPerHour(total: number, hours: number): number {
  if (hours <= 0) return 0;
  return total / hours;
}

export function funPointsPer100(funRating: number, total: number): number {
  if (total <= 0) return 0;
  return (funRating / total) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getMainCostCategories(concert: Concert): string[] {
  return COST_CATEGORIES.filter((c) => Number(concert[c.key]) > 0).map(
    (c) => c.label,
  );
}

export function concertLabel(concert: Concert): string {
  return concert.concert_name || concert.artist;
}
