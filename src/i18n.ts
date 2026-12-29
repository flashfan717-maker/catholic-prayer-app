export const LOCALES = [
  { code: "en", nativeName: "English", englishName: "English" },
  { code: "fr", nativeName: "Français", englishName: "French" },
  { code: "es", nativeName: "Español", englishName: "Spanish" },
  { code: "pt", nativeName: "Português", englishName: "Portuguese" },
  { code: "it", nativeName: "Italiano", englishName: "Italian" },
  { code: "de", nativeName: "Deutsch", englishName: "German" },
  { code: "pl", nativeName: "Polski", englishName: "Polish" },
  { code: "la", nativeName: "Latina", englishName: "Latin" },
  { code: "tl", nativeName: "Tagalog", englishName: "Tagalog" },
  { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese" },
  { code: "ko", nativeName: "한국어", englishName: "Korean" },
  { code: "zh", nativeName: "简体中文", englishName: "Chinese (Simplified)" },
  { code: "sw", nativeName: "Kiswahili", englishName: "Swahili" },
] as const;

export type LocaleCode = (typeof LOCALES)[number]["code"];

export const DEFAULT_LOCALE: LocaleCode = "en";
export const LOCALE_STORAGE_KEY = "ora.locale";

type Dict = Record<string, unknown>;

const localeModules = import.meta.glob<{ default: Dict }>("./locales/*.json", {
  eager: true,
});

const catalogs = new Map<string, Dict>();

for (const [path, mod] of Object.entries(localeModules)) {
  const match = path.match(/\/([a-z]{2})\.json$/);
  if (match) catalogs.set(match[1], mod.default);
}

export function isLocaleCode(value: string): value is LocaleCode {
  return LOCALES.some((locale) => locale.code === value);
}

export function normalizeLocale(input: string | null | undefined): LocaleCode | null {
  if (!input) return null;
  const lower = input.trim().toLowerCase().replace("_", "-");
  if (isLocaleCode(lower)) return lower;
  const base = lower.split("-")[0];
  if (base === "fil") return "tl";
  if (base === "zh") return "zh";
  if (isLocaleCode(base)) return base;
  return null;
}

export function detectLocale(): LocaleCode {
  try {
    const stored = normalizeLocale(localStorage.getItem(LOCALE_STORAGE_KEY));
    if (stored) return stored;
  } catch {
    /* private mode */
  }
  const candidates = [
    ...(navigator.languages ?? []),
    navigator.language,
  ];
  for (const candidate of candidates) {
    const matched = normalizeLocale(candidate);
    if (matched) return matched;
  }
  return DEFAULT_LOCALE;
}

function lookup(dict: Dict | undefined, path: string): unknown {
  if (!dict) return undefined;
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Dict)) {
      return (acc as Dict)[key];
    }
    return undefined;
  }, dict);
}

export function t(locale: LocaleCode, path: string, vars?: Record<string, string | number>): string {
  const primary = lookup(catalogs.get(locale), path);
  const fallback = lookup(catalogs.get(DEFAULT_LOCALE), path);
  const value = typeof primary === "string" && primary.trim() ? primary : fallback;
  if (typeof value !== "string") return path;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] === undefined ? `{${key}}` : String(vars[key]),
  );
}

export function tList(locale: LocaleCode, path: string): string[] {
  const primary = lookup(catalogs.get(locale), path);
  const fallback = lookup(catalogs.get(DEFAULT_LOCALE), path);
  const value = Array.isArray(primary) && primary.length ? primary : fallback;
  return Array.isArray(value) ? value.map(String) : [];
}

export function prayerTitle(locale: LocaleCode, id: string): string {
  return t(locale, `prayers.${id}.title`);
}

export function prayerText(locale: LocaleCode, id: string): string {
  return t(locale, `prayers.${id}.text`);
}

export function hasOwnPrayer(locale: LocaleCode, id: string): boolean {
  const value = lookup(catalogs.get(locale), `prayers.${id}.text`);
  return typeof value === "string" && value.trim().length > 0;
}

export function localeMeta(code: LocaleCode) {
  return LOCALES.find((locale) => locale.code === code) ?? LOCALES[0];
}
