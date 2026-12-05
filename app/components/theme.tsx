"use client";

import { useSyncExternalStore } from "react";
import { translate, type Locale } from "../content/translations";

export type Theme = "light" | "dark";

// The theme lives on <html data-theme>, set before paint by the inline script in layout.tsx.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const onStorage = (e: StorageEvent) => {
    if (e.key === "theme" && (e.newValue === "dark" || e.newValue === "light")) applyTheme(e.newValue, false);
  };
  window.addEventListener("storage", onStorage);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}

const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Current theme; `null` while server rendering / hydrating. */
export function useTheme(): Theme | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function applyTheme(theme: Theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  if (!persist) return;
  try {
    localStorage.setItem("theme", theme);
  } catch {}
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Reduced-motion preference; `null` while server rendering / hydrating. */
export function useReducedMotion(): boolean | null {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedQuery).matches, () => null);
}

export function ThemeToggle({ locale }: { locale: Locale }) {
  const theme = useTheme();
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => applyTheme(read() === "dark" ? "light" : "dark")}
      aria-label={translate(locale, theme ? `Switch to ${next} mode` : "Switch theme")}
    >
      {/* which icon shows is decided by CSS from data-theme, so there's no flash before hydration */}
      <svg className="i-moon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">
        <path d="M13.5 9.6A5.7 5.7 0 0 1 6.4 2.5a5.7 5.7 0 1 0 7.1 7.1z" />
      </svg>
      <svg className="i-sun" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
        <circle cx="8" cy="8" r="3" />
        <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1" />
      </svg>
    </button>
  );
}
