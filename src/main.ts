import "./styles.css";
import {
  CATEGORIES,
  MYSTERY_SETS,
  PRAYERS,
  UNIQUE_PRAYER_IDS,
  mysteriesForWeekday,
  type CategoryId,
  type MysterySetId,
  type PrayerId,
} from "./catalog";
import { buildChapletSteps, buildRosarySteps, type GuideStep } from "./guides";
import {
  LOCALES,
  hasOwnPrayer,
  prayerText,
  prayerTitle,
  t,
  tList,
  type LocaleCode,
} from "./i18n";
import {
  loadState,
  resolvedTheme,
  saveChaplet,
  saveFavorites,
  saveLocale,
  saveRosary,
  saveTextScale,
  saveTheme,
  type AppState,
  type ThemeMode,
} from "./store";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("Missing #app");
const app: HTMLDivElement = root;

let state: AppState = loadState();
let route = parseRoute();
let categoryFilter: CategoryId | "all" = "all";
let searchQuery = "";

function parseRoute(): { name: string; id?: string } {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === "prayer" && parts[1]) return { name: "prayer", id: parts[1] };
  if (parts[0] === "rosary") return { name: "rosary" };
  if (parts[0] === "chaplet") return { name: "chaplet" };
  if (parts[0] === "favorites") return { name: "favorites" };
  if (parts[0] === "settings") return { name: "settings" };
  if (parts[0] === "prayers") return { name: "prayers" };
  return { name: "home" };
}

function applyChrome(): void {
  const theme = resolvedTheme(state.theme);
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = state.locale === "zh" ? "zh-Hans" : state.locale;
  document.documentElement.style.setProperty("--text-scale", String(state.textScale));
  document.title = `${t(state.locale, "ui.appName")} — ${t(state.locale, "ui.appSubtitle")}`;
  const skip = document.querySelector(".skip-link");
  if (skip) skip.textContent = t(state.locale, "ui.skip");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", theme === "dark" ? "#121820" : "#1e3a5f");
}

function isFavorite(id: string): boolean {
  return state.favorites.includes(id);
}

function toggleFavorite(id: string): void {
  state.favorites = isFavorite(id)
    ? state.favorites.filter((item) => item !== id)
    : [...state.favorites, id];
  saveFavorites(state.favorites);
  render();
}

function setLocale(locale: LocaleCode): void {
  state.locale = locale;
  saveLocale(locale);
  render();
}

function suggestedMystery(): MysterySetId {
  return mysteriesForWeekday(new Date().getDay());
}

function currentMystery(): MysterySetId {
  const stored = state.rosaryMystery;
  if (stored && MYSTERY_SETS.includes(stored as MysterySetId)) {
    return stored as MysterySetId;
  }
  return suggestedMystery();
}

function prayerMatches(id: PrayerId, query: string): boolean {
  if (!query) return true;
  const hay = `${prayerTitle(state.locale, id)} ${prayerText(state.locale, id)} ${prayerTitle("en", id)}`.toLowerCase();
  return hay.includes(query.toLowerCase());
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function languageSwitcher(): string {
  const options = LOCALES.map(
    (locale) =>
      `<option value="${locale.code}" ${locale.code === state.locale ? "selected" : ""}>${escapeHtml(locale.nativeName)}</option>`,
  ).join("");
  return `
    <div class="lang-switch">
      <label for="language">${escapeHtml(t(state.locale, "ui.language"))}</label>
      <select id="language" aria-label="${escapeHtml(t(state.locale, "ui.language"))}">
        ${options}
      </select>
    </div>
  `;
}

function header(): string {
  return `
    <header class="topbar">
      <a class="brand" href="#/">
        <img class="brand-mark" src="./favicon.svg" alt="" />
        <span class="brand-text">
          <span class="brand-name">${escapeHtml(t(state.locale, "ui.appName"))}</span>
          <span class="brand-sub">${escapeHtml(t(state.locale, "ui.appSubtitle"))}</span>
        </span>
      </a>
      <div class="topbar-actions">
        ${languageSwitcher()}
        <a class="icon-btn" href="#/settings" aria-label="${escapeHtml(t(state.locale, "ui.settings"))}">⚙</a>
      </div>
    </header>
  `;
}

function nav(): string {
  const items = [
    ["#/", "home", "ui.navHome", "⌂"],
    ["#/prayers", "prayers", "ui.navPrayers", "✝"],
    ["#/rosary", "rosary", "ui.navRosary", "○"],
    ["#/chaplet", "chaplet", "ui.navChaplet", "✚"],
    ["#/favorites", "favorites", "ui.navFavorites", "★"],
  ] as const;
  return `
    <nav class="nav" aria-label="${escapeHtml(t(state.locale, "ui.primaryNav"))}">
      ${items
        .map(([href, name, key, glyph]) => {
          const current =
            route.name === name || (name === "prayers" && route.name === "prayer")
              ? 'aria-current="page"'
              : "";
          return `<a href="${href}" ${current}><span class="glyph" aria-hidden="true">${glyph}</span>${escapeHtml(t(state.locale, key))}</a>`;
        })
        .join("")}
    </nav>
  `;
}

function prayerCards(ids: PrayerId[]): string {
  if (!ids.length) {
    return `<p class="empty">${escapeHtml(t(state.locale, "ui.noResults"))}</p>`;
  }
  return `<div class="grid">${ids
    .map((id) => {
      const meta = PRAYERS.find((prayer) => prayer.id === id);
      const category = meta ? t(state.locale, `categories.${meta.category}`) : "";
      return `
        <article class="prayer-card">
          <a href="#/prayer/${id}" style="text-decoration:none;color:inherit;flex:1">
            <strong>${escapeHtml(prayerTitle(state.locale, id))}</strong>
            <span>${escapeHtml(category)}</span>
          </a>
          <button class="fav-btn" data-fav="${id}" aria-pressed="${isFavorite(id)}" aria-label="${escapeHtml(t(state.locale, isFavorite(id) ? "ui.removeFavorite" : "ui.addFavorite"))}">
            ${isFavorite(id) ? "★" : "☆"}
          </button>
        </article>
      `;
    })
    .join("")}</div>`;
}

function homeView(): string {
  const mystery = suggestedMystery();
  const weekday = tList(state.locale, "weekdays")[new Date().getDay()] ?? "";
  return `
    <section class="hero">
      <h1>${escapeHtml(t(state.locale, "ui.homeTitle"))}</h1>
      <p>${escapeHtml(t(state.locale, "ui.homeLede"))}</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#/rosary">${escapeHtml(t(state.locale, "ui.prayRosary"))}</a>
        <a class="btn btn-ghost" href="#/prayers">${escapeHtml(t(state.locale, "ui.browsePrayers"))}</a>
      </div>
    </section>
    <div class="section-title">
      <h2>${escapeHtml(t(state.locale, "ui.today"))}</h2>
    </div>
    <article class="panel" style="padding:16px">
      <p style="margin:0 0 8px;color:var(--ink-soft)">${escapeHtml(weekday)}</p>
      <h3 style="margin:0 0 8px">${escapeHtml(t(state.locale, `mysteries.${mystery}.name`))}</h3>
      <p style="margin:0 0 14px">${escapeHtml(t(state.locale, "ui.todayMystery"))}</p>
      <a class="btn btn-navy" href="#/rosary">${escapeHtml(t(state.locale, "ui.startTodaysRosary"))}</a>
    </article>
    <div class="section-title">
      <h2>${escapeHtml(t(state.locale, "ui.basicPrayers"))}</h2>
      <a class="back-link" href="#/prayers">${escapeHtml(t(state.locale, "ui.seeAll"))}</a>
    </div>
    ${prayerCards(PRAYERS.filter((p) => p.category === "basic").map((p) => p.id))}
  `;
}

function prayersView(): string {
  const chips = (["all", ...CATEGORIES] as const)
    .map((id) => {
      const label = id === "all" ? t(state.locale, "ui.allCategories") : t(state.locale, `categories.${id}`);
      return `<button class="chip" data-category="${id}" aria-pressed="${categoryFilter === id}">${escapeHtml(label)}</button>`;
    })
    .join("");
  const ids = UNIQUE_PRAYER_IDS.filter((id) => {
    const inCategory =
      categoryFilter === "all" ||
      PRAYERS.some((prayer) => prayer.id === id && prayer.category === categoryFilter);
    return inCategory && prayerMatches(id, searchQuery);
  });
  return `
    <h1>${escapeHtml(t(state.locale, "ui.prayerLibrary"))}</h1>
    <p class="lede">${escapeHtml(t(state.locale, "ui.prayerLibraryLede"))}</p>
    <div class="search">
      <input id="search" type="search" value="${escapeHtml(searchQuery)}" placeholder="${escapeHtml(t(state.locale, "ui.searchPlaceholder"))}" aria-label="${escapeHtml(t(state.locale, "ui.searchPlaceholder"))}" />
    </div>
    <div class="chips" role="group" aria-label="${escapeHtml(t(state.locale, "ui.categories"))}">${chips}</div>
    ${prayerCards(ids)}
  `;
}

function prayerView(id: string): string {
  if (!UNIQUE_PRAYER_IDS.includes(id as PrayerId)) {
    return `<p class="empty">${escapeHtml(t(state.locale, "ui.prayerMissing"))}</p>`;
  }
  const fallback = state.locale !== "en" && !hasOwnPrayer(state.locale, id);
  return `
    <a class="back-link" href="#/prayers">${escapeHtml(t(state.locale, "ui.backToLibrary"))}</a>
    <div class="prayer-view">
      <h1 class="prayer-title">${escapeHtml(prayerTitle(state.locale, id))}</h1>
      <div class="meta-row">
        <button class="btn btn-navy" data-fav="${id}">${escapeHtml(t(state.locale, isFavorite(id) ? "ui.removeFavorite" : "ui.addFavorite"))}</button>
      </div>
      ${fallback ? `<p class="fallback-note">${escapeHtml(t(state.locale, "ui.fallbackNote"))}</p>` : ""}
      <div class="prayer-text">${escapeHtml(prayerText(state.locale, id))}</div>
    </div>
  `;
}

function favoritesView(): string {
  const ids = state.favorites.filter((id): id is PrayerId =>
    UNIQUE_PRAYER_IDS.includes(id as PrayerId),
  );
  return `
    <h1>${escapeHtml(t(state.locale, "ui.favorites"))}</h1>
    <p class="lede">${escapeHtml(t(state.locale, "ui.favoritesLede"))}</p>
    ${ids.length ? prayerCards(ids) : `<p class="empty">${escapeHtml(t(state.locale, "ui.favoritesEmpty"))}</p>`}
  `;
}

function settingsView(): string {
  const scales = [0.9, 1, 1.15, 1.3, 1.45];
  return `
    <h1>${escapeHtml(t(state.locale, "ui.settings"))}</h1>
    <p class="lede">${escapeHtml(t(state.locale, "ui.settingsLede"))}</p>
    <div class="settings-list">
      <section class="setting">
        <h2>${escapeHtml(t(state.locale, "ui.language"))}</h2>
        ${languageSwitcher()}
      </section>
      <section class="setting">
        <h2>${escapeHtml(t(state.locale, "ui.textSize"))}</h2>
        <div class="scale-row">
          ${scales
            .map(
              (scale) =>
                `<button class="chip" data-scale="${scale}" aria-pressed="${state.textScale === scale}">${Math.round(scale * 100)}%</button>`,
            )
            .join("")}
        </div>
      </section>
      <section class="setting">
        <h2>${escapeHtml(t(state.locale, "ui.appearance"))}</h2>
        <div class="theme-row">
          ${(["light", "dark", "system"] as ThemeMode[])
            .map(
              (theme) =>
                `<button class="chip" data-theme-choice="${theme}" aria-pressed="${state.theme === theme}">${escapeHtml(t(state.locale, `ui.theme.${theme}`))}</button>`,
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function stepBody(step: GuideStep, mystery: MysterySetId): { title: string; text: string } {
  const title = t(state.locale, step.titleKey, {
    decade: step.decade ?? "",
    n: step.mysteryIndex !== undefined ? step.mysteryIndex + 1 : "",
  });
  if (step.prayerId) {
    return { title, text: prayerText(state.locale, step.prayerId) };
  }
  if (step.customKey?.startsWith("mysteries.")) {
    const name = t(state.locale, `mysteries.${mystery}.${step.mysteryIndex}.name`);
    const fruit = t(state.locale, `mysteries.${mystery}.${step.mysteryIndex}.fruit`);
    return {
      title: t(state.locale, "guides.decadeMystery", { n: (step.mysteryIndex ?? 0) + 1 }),
      text: `${name}\n\n${t(state.locale, "guides.fruit")}: ${fruit}`,
    };
  }
  return { title, text: t(state.locale, step.customKey ?? "") };
}

function beadsMarkup(steps: GuideStep[], index: number): string {
  return `<div class="beads" aria-hidden="true">${steps
    .map((step, i) => {
      const large = !step.beadInDecade;
      const cls = ["bead", large ? "large" : "", i < index ? "done" : "", i === index ? "current" : ""]
        .filter(Boolean)
        .join(" ");
      return `<span class="${cls}"></span>`;
    })
    .join("")}</div>`;
}

function rosaryView(): string {
  const mystery = currentMystery();
  const steps = buildRosarySteps(mystery);
  const index = Math.min(Math.max(state.rosaryStep, 0), steps.length - 1);
  const step = steps[index];
  const body = stepBody(step, mystery);
  const weekday = tList(state.locale, "weekdays")[new Date().getDay()] ?? "";
  const picker = MYSTERY_SETS.map((id) => {
    const suggested = id === suggestedMystery();
    return `
      <button class="mystery-card" data-mystery="${id}" aria-pressed="${mystery === id}">
        <small>${suggested ? escapeHtml(t(state.locale, "ui.suggestedToday", { day: weekday })) : "&nbsp;"}</small>
        <strong style="display:block;font-family:var(--serif);font-size:1.2rem;margin-top:4px">${escapeHtml(t(state.locale, `mysteries.${id}.name`))}</strong>
      </button>
    `;
  }).join("");

  return `
    <h1>${escapeHtml(t(state.locale, "ui.rosaryTitle"))}</h1>
    <p class="lede">${escapeHtml(t(state.locale, "ui.rosaryLede"))}</p>
    <div class="mystery-grid">${picker}</div>
    <section class="panel guide" style="padding:16px;margin-top:16px">
      <div class="meta-row">
        <strong>${escapeHtml(t(state.locale, "ui.stepOf", { current: index + 1, total: steps.length }))}</strong>
        ${step.countLabel ? `<span>${escapeHtml(step.countLabel)}</span>` : ""}
        ${step.decade ? `<span>${escapeHtml(t(state.locale, "guides.decade", { n: step.decade }))}</span>` : ""}
      </div>
      <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="${index + 1}">
        <span style="width:${((index + 1) / steps.length) * 100}%"></span>
      </div>
      ${beadsMarkup(steps, index)}
      <h2>${escapeHtml(body.title)}</h2>
      <div class="prayer-text">${escapeHtml(body.text)}</div>
      <div class="guide-nav">
        <button class="btn btn-ghost" data-rosary="-1" ${index === 0 ? "disabled" : ""}>${escapeHtml(t(state.locale, "ui.previous"))}</button>
        <button class="btn btn-navy" data-rosary="1">${escapeHtml(index === steps.length - 1 ? t(state.locale, "ui.finish") : t(state.locale, "ui.next"))}</button>
      </div>
    </section>
  `;
}

function chapletView(): string {
  const steps = buildChapletSteps();
  const index = Math.min(Math.max(state.chapletStep, 0), steps.length - 1);
  const step = steps[index];
  const body = stepBody(step, "sorrowful");
  return `
    <h1>${escapeHtml(t(state.locale, "ui.chapletTitle"))}</h1>
    <p class="lede">${escapeHtml(t(state.locale, "ui.chapletLede"))}</p>
    <section class="panel guide" style="padding:16px">
      <div class="meta-row">
        <strong>${escapeHtml(t(state.locale, "ui.stepOf", { current: index + 1, total: steps.length }))}</strong>
        ${step.countLabel ? `<span>${escapeHtml(step.countLabel)}</span>` : ""}
        ${step.decade ? `<span>${escapeHtml(t(state.locale, "guides.decade", { n: step.decade }))}</span>` : ""}
      </div>
      <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="${index + 1}">
        <span style="width:${((index + 1) / steps.length) * 100}%"></span>
      </div>
      ${beadsMarkup(steps, index)}
      <h2>${escapeHtml(body.title)}</h2>
      <div class="prayer-text">${escapeHtml(body.text)}</div>
      <div class="guide-nav">
        <button class="btn btn-ghost" data-chaplet="-1" ${index === 0 ? "disabled" : ""}>${escapeHtml(t(state.locale, "ui.previous"))}</button>
        <button class="btn btn-navy" data-chaplet="1">${escapeHtml(index === steps.length - 1 ? t(state.locale, "ui.finish") : t(state.locale, "ui.next"))}</button>
      </div>
    </section>
  `;
}

function view(): string {
  switch (route.name) {
    case "prayers":
      return prayersView();
    case "prayer":
      return prayerView(route.id ?? "");
    case "rosary":
      return rosaryView();
    case "chaplet":
      return chapletView();
    case "favorites":
      return favoritesView();
    case "settings":
      return settingsView();
    default:
      return homeView();
  }
}

function render(): void {
  applyChrome();
  app.innerHTML = `${header()}<main id="main">${view()}</main>${nav()}`;
  bind();
}

function bind(): void {
  document.querySelectorAll<HTMLSelectElement>("#language").forEach((select) => {
    select.addEventListener("change", () => setLocale(select.value as LocaleCode));
  });
  document.querySelectorAll<HTMLButtonElement>("[data-fav]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      toggleFavorite(button.dataset.fav ?? "");
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      categoryFilter = (button.dataset.category as CategoryId | "all") ?? "all";
      render();
    });
  });
  const search = document.querySelector<HTMLInputElement>("#search");
  if (search) {
    search.addEventListener("input", () => {
      searchQuery = search.value;
      const ids = UNIQUE_PRAYER_IDS.filter((id) => {
        const inCategory =
          categoryFilter === "all" ||
          PRAYERS.some((prayer) => prayer.id === id && prayer.category === categoryFilter);
        return inCategory && prayerMatches(id, searchQuery);
      });
      const gridHost = document.querySelector("main");
      const current = gridHost?.querySelector(".grid, .empty");
      if (current) current.outerHTML = prayerCards(ids);
      bindFavoritesOnly();
    });
  }
  document.querySelectorAll<HTMLButtonElement>("[data-mystery]").forEach((button) => {
    button.addEventListener("click", () => {
      const mystery = button.dataset.mystery as MysterySetId;
      state.rosaryMystery = mystery;
      state.rosaryStep = 0;
      saveRosary(mystery, 0);
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-rosary]").forEach((button) => {
    button.addEventListener("click", () => {
      const steps = buildRosarySteps(currentMystery());
      const delta = Number(button.dataset.rosary);
      if (delta > 0 && state.rosaryStep >= steps.length - 1) {
        state.rosaryStep = 0;
      } else {
        state.rosaryStep = Math.min(Math.max(state.rosaryStep + delta, 0), steps.length - 1);
      }
      saveRosary(currentMystery(), state.rosaryStep);
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-chaplet]").forEach((button) => {
    button.addEventListener("click", () => {
      const steps = buildChapletSteps();
      const delta = Number(button.dataset.chaplet);
      if (delta > 0 && state.chapletStep >= steps.length - 1) {
        state.chapletStep = 0;
      } else {
        state.chapletStep = Math.min(Math.max(state.chapletStep + delta, 0), steps.length - 1);
      }
      saveChaplet(state.chapletStep);
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-scale]").forEach((button) => {
    button.addEventListener("click", () => {
      state.textScale = Number(button.dataset.scale);
      saveTextScale(state.textScale);
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-theme-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      state.theme = button.dataset.themeChoice as ThemeMode;
      saveTheme(state.theme);
      render();
    });
  });
}

function bindFavoritesOnly(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-fav]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      toggleFavorite(button.dataset.fav ?? "");
    });
  });
}

window.addEventListener("hashchange", () => {
  route = parseRoute();
  render();
});

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (state.theme === "system") render();
});

document.addEventListener("keydown", (event) => {
  if (route.name === "rosary") {
    if (event.key === "ArrowRight") document.querySelector<HTMLButtonElement>("[data-rosary='1']")?.click();
    if (event.key === "ArrowLeft") document.querySelector<HTMLButtonElement>("[data-rosary='-1']")?.click();
  }
  if (route.name === "chaplet") {
    if (event.key === "ArrowRight") document.querySelector<HTMLButtonElement>("[data-chaplet='1']")?.click();
    if (event.key === "ArrowLeft") document.querySelector<HTMLButtonElement>("[data-chaplet='-1']")?.click();
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  });
}

render();
