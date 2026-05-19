"use client";

import { useEffect, useState } from "react";
import { Palette } from "lucide-react";
import {
  DAISY_THEMES,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  type DaisyTheme,
} from "@/lib/themes";

function applyTheme(theme: string) {
  document.documentElement.setAttribute("data-theme", theme);
  window.dispatchEvent(new CustomEvent("theme-change"));
}

export function ThemeSelector({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const [theme, setTheme] = useState<DaisyTheme>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as DaisyTheme | null;
    const initial =
      stored && DAISY_THEMES.includes(stored) ? stored : DEFAULT_THEME;
    setTheme(initial);
    applyTheme(initial);
    setMounted(true);
  }, []);

  function handleChange(next: string) {
    const value = next as DaisyTheme;
    setTheme(value);
    localStorage.setItem(THEME_STORAGE_KEY, value);
    applyTheme(value);
  }

  if (!mounted) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {!compact && <Palette className="h-4 w-4 opacity-60" aria-hidden />}
        <select
          className="select select-bordered select-sm max-w-[9rem]"
          disabled
          aria-label="Theme"
        >
          <option>…</option>
        </select>
      </div>
    );
  }

  return (
    <label className={`flex items-center gap-2 ${className}`}>
      {!compact && (
        <>
          <Palette className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
          <span className="text-sm font-medium">Theme</span>
        </>
      )}
      <select
        className={`select select-bordered select-sm ${compact ? "max-w-[8.5rem]" : "max-w-[9rem]"}`}
        value={theme}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Choose app theme"
      >
        {DAISY_THEMES.map((t) => (
          <option key={t} value={t}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </option>
        ))}
      </select>
    </label>
  );
}
