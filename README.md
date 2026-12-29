# Ora — Catholic Prayer

A calm, mobile-friendly Catholic prayer companion. Anyone can switch the interface **and** the prayer texts to another language at any time. The choice is saved in the browser; if nothing is saved, the app follows the browser language when that language is supported.

French is fully included (`Français` in the language switcher), along with English, Spanish, Portuguese, Italian, German, Polish, Latin, Tagalog, Vietnamese, Korean, Chinese (Simplified), and Swahili.

## Features

- Prayer library grouped as Basic, Marian, Daily, and Night prayer
- Search and favorites
- Interactive Rosary: weekday mystery suggestion, bead-by-bead steps, progress
- Chaplet of Divine Mercy guide
- Adjustable text size and light / dark / system appearance
- Installable as a simple PWA; a service worker caches the app for offline use after the first visit

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

## Language switcher

The language control is always visible in the top bar. Changing it updates:

- every interface label
- prayer titles and texts
- Rosary mystery names
- Chaplet prayers

The selected locale is stored in `localStorage` under `ora.locale`.

## Add a language

1. Copy `src/locales/en.json` to `src/locales/xx.json`, using a short locale code (`xx`).
2. Translate the `ui`, `categories`, `weekdays`, `guides`, `chaplet`, and `mysteries` sections.
3. Add Church-approved prayer texts under `prayers`. Use the traditional wording prayed in that language. Do not machine-translate liturgical texts.
4. Register the locale in `src/i18n.ts` inside the `LOCALES` array:

```ts
{ code: "xx", nativeName: "Native name", englishName: "English name" },
```

5. Restart the dev server. Missing strings automatically fall back to English.

If a prayer text is omitted from a locale file, the app shows the English text and a short note on the prayer page.

## Prayer texts

English texts follow the forms published by the USCCB. French texts follow the forms used by the Church in France (for example *Notre Père* and *Je vous salue, Marie*). Other languages use widely prayed, Church-approved forms for the prayers included in that locale.

Where a confident traditional text was not available for a less common language, that prayer is left out of the locale file and falls back to English. This currently applies mainly to some Marian, daily, and night prayers in Tagalog, Vietnamese, Korean, Chinese, and Swahili, and to some secondary prayers in Spanish, Portuguese, Italian, German, and Polish. Basic prayers used for the Rosary are included in every listed language.

## Project layout

```
src/locales/     one JSON file per language
src/i18n.ts      locale detection, persistence, and English fallback
src/catalog.ts   prayer list, categories, weekday mysteries
src/guides.ts    Rosary and Chaplet step sequences
src/main.ts      screens and interactions
```
