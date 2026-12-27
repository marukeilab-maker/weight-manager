export type ThemePref = "system" | "light" | "dark";

const KEY = "wm_theme";

export function getThemePref(): ThemePref {
  if (typeof window === "undefined") return "system";
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" || v === "system" ? v : "system";
}

/** 設定とOSの状態から、html に dark クラスを付け外しする */
export function applyTheme(pref: ThemePref): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const dark =
    pref === "dark" ||
    (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function setThemePref(pref: ThemePref): void {
  try {
    localStorage.setItem(KEY, pref);
  } catch {}
  applyTheme(pref);
}
