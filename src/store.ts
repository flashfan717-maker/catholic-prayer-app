import { detectLocale, isLocaleCode, LOCALE_STORAGE_KEY, type LocaleCode } from "./i18n";

export type ThemeMode = "light" | "dark" | "system";

export interface AppState {
  locale: LocaleCode;
  theme: ThemeMode;
  textScale: number;
  favorites: string[];
  rosaryMystery: string | null;
  rosaryStep: number;
  chapletStep: number;
}

const THEME_KEY = "ora.theme";
const SCALE_KEY = "ora.textScale";
const FAV_KEY = "ora.favorites";
const ROSARY_MYSTERY_KEY = "ora.rosaryMystery";
const ROSARY_STEP_KEY = "ora.rosaryStep";
const CHAPLET_STEP_KEY = "ora.chapletStep";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore quota / private mode */
  }
}

export function loadState(): AppState {
  const themeRaw = read(THEME_KEY);
  const theme: ThemeMode =
    themeRaw === "light" || themeRaw === "dark" || themeRaw === "system"
      ? themeRaw
      : "system";
  const scale = Number(read(SCALE_KEY));
  let favorites: string[] = [];
  try {
    const parsed = JSON.parse(read(FAV_KEY) ?? "[]");
    if (Array.isArray(parsed)) favorites = parsed.filter((item) => typeof item === "string");
  } catch {
    favorites = [];
  }
  return {
    locale: detectLocale(),
    theme,
    textScale: Number.isFinite(scale) && scale >= 0.9 && scale <= 1.6 ? scale : 1,
    favorites,
    rosaryMystery: read(ROSARY_MYSTERY_KEY),
    rosaryStep: Number(read(ROSARY_STEP_KEY)) || 0,
    chapletStep: Number(read(CHAPLET_STEP_KEY)) || 0,
  };
}

export function saveLocale(locale: LocaleCode): void {
  if (isLocaleCode(locale)) write(LOCALE_STORAGE_KEY, locale);
}

export function saveTheme(theme: ThemeMode): void {
  write(THEME_KEY, theme);
}

export function saveTextScale(scale: number): void {
  write(SCALE_KEY, String(scale));
}

export function saveFavorites(favorites: string[]): void {
  write(FAV_KEY, JSON.stringify(favorites));
}

export function saveRosary(mystery: string, step: number): void {
  write(ROSARY_MYSTERY_KEY, mystery);
  write(ROSARY_STEP_KEY, String(step));
}

export function saveChaplet(step: number): void {
  write(CHAPLET_STEP_KEY, String(step));
}

export function resolvedTheme(theme: ThemeMode): "light" | "dark" {
  if (theme === "light" || theme === "dark") return theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
