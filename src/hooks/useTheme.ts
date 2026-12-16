"use client";

import { useCallback, useSyncExternalStore } from "react";

/** "system" follows the OS; "dark" is Night; "light" is Parchment. */
export type ThemePref = "system" | "dark" | "light";

export const THEME_STORAGE_KEY = "gt-theme";
const CHANGE_EVENT = "gt-theme-change";

/**
 * Runs in <head> before first paint (see layout.tsx) so the right palette is there from the
 * first frame. Keep it tiny and self-contained: it cannot import anything.
 */
export const THEME_INIT_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"})()`;

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "dark" || v === "light" ? v : "system";
  } catch {
    return "system"; // storage blocked (private mode, some embeds)
  }
}

function resolve(pref: ThemePref): "dark" | "light" {
  if (pref !== "system") return pref;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(pref: ThemePref) {
  document.documentElement.dataset.theme = resolve(pref);
}

function subscribe(onChange: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const handle = () => {
    applyTheme(readPref()); // re-resolve: the OS flipped, or another tab changed the choice
    onChange();
  };
  window.addEventListener("storage", handle);
  window.addEventListener(CHANGE_EVENT, handle);
  mq.addEventListener("change", handle);
  return () => {
    window.removeEventListener("storage", handle);
    window.removeEventListener(CHANGE_EVENT, handle);
    mq.removeEventListener("change", handle);
  };
}

/** Theme preference with persistence. Server snapshot is "system", so SSR and hydration agree. */
export function useTheme() {
  const pref = useSyncExternalStore(subscribe, readPref, () => "system" as ThemePref);

  const setPref = useCallback((next: ThemePref) => {
    try {
      if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* not persisted, but still applied for this visit */
    }
    applyTheme(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { pref, setPref };
}
