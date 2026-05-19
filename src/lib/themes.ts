/** Curated daisyUI themes — easier to browse than all 32 defaults */
export const DAISY_THEMES = [
  "cupcake",
  "light",
  "dark",
  "corporate",
  "synthwave",
  "forest",
  "dracula",
  "nord",
] as const;

export type DaisyTheme = (typeof DAISY_THEMES)[number];

export const THEME_STORAGE_KEY = "concert-cost-theme";

export const DEFAULT_THEME: DaisyTheme = "cupcake";
