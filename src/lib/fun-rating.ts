/** Left accent bar color class from fun rating */
export function funRatingAccentClass(rating: number): string {
  if (rating >= 8) return "bg-success";
  if (rating >= 5) return "bg-warning";
  return "bg-error";
}
