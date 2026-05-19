import Script from "next/script";
import { DEFAULT_THEME, THEME_STORAGE_KEY } from "@/lib/themes";

export function ThemeScript() {
  const script = `
    (function() {
      try {
        var key = ${JSON.stringify(THEME_STORAGE_KEY)};
        var fallback = ${JSON.stringify(DEFAULT_THEME)};
        var stored = localStorage.getItem(key);
        document.documentElement.setAttribute('data-theme', stored || fallback);
      } catch (e) {}
    })();
  `;
  return <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: script }} />;
}
