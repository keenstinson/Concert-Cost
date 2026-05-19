/** Read daisyUI theme colors from CSS variables for Recharts */
export function getChartColors(): string[] {
  if (typeof window === "undefined") {
    return [
      "oklch(0.55 0.2 264)",
      "oklch(0.6 0.18 300)",
      "oklch(0.65 0.2 350)",
      "oklch(0.7 0.15 60)",
      "oklch(0.6 0.15 160)",
      "oklch(0.65 0.12 200)",
      "oklch(0.68 0.18 40)",
      "oklch(0.62 0.14 130)",
    ];
  }

  const root = document.documentElement;
  const vars = [
    "--color-primary",
    "--color-secondary",
    "--color-accent",
    "--color-info",
    "--color-success",
    "--color-warning",
    "--color-error",
    "--p",
  ];

  const colors = vars
    .map((v) => {
      const val = getComputedStyle(root).getPropertyValue(v).trim();
      return val || null;
    })
    .filter((c): c is string => Boolean(c));

  if (colors.length >= 4) return colors;

  return [
    "var(--color-primary)",
    "var(--color-secondary)",
    "var(--color-accent)",
    "var(--color-info)",
    "var(--color-success)",
    "var(--color-warning)",
    "var(--color-error)",
    "var(--color-neutral)",
  ];
}

export function getPrimaryChartColor(): string {
  if (typeof window === "undefined") return "oklch(0.55 0.2 264)";
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--color-primary")
      .trim() || "var(--color-primary)"
  );
}

export function getAccentChartColor(): string {
  if (typeof window === "undefined") return "oklch(0.65 0.2 350)";
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--color-accent")
      .trim() || "var(--color-accent)"
  );
}

export function getSuccessChartColor(): string {
  if (typeof window === "undefined") return "oklch(0.6 0.15 160)";
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--color-success")
      .trim() || "var(--color-success)"
  );
}
