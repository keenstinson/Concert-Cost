"use client";

import { useEffect, useState } from "react";
import {
  getAccentChartColor,
  getChartColors,
  getPrimaryChartColor,
  getSuccessChartColor,
} from "@/lib/chart-colors";
import { THEME_STORAGE_KEY } from "@/lib/themes";

export function useChartColors() {
  const [colors, setColors] = useState<string[]>([]);
  const [primary, setPrimary] = useState("");
  const [accent, setAccent] = useState("");
  const [success, setSuccess] = useState("");

  function refresh() {
    setColors(getChartColors());
    setPrimary(getPrimaryChartColor());
    setAccent(getAccentChartColor());
    setSuccess(getSuccessChartColor());
  }

  useEffect(() => {
    refresh();

    const observer = new MutationObserver(() => refresh());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) refresh();
    };
    const onThemeChange = () => refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("theme-change", onThemeChange);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("theme-change", onThemeChange);
    };
  }, []);

  return { colors, primary, accent, success, ready: colors.length > 0 };
}
