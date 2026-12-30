// The game around the Ember look: souls, bonfires and big words. Everything is kept in the visitor's own browser and nothing is sent anywhere.
export type Theme = "ember" | "dark" | "light";
export const THEMES: Theme[] = ["ember", "dark", "light"];
export const THEME_NAMES: Record<Theme, string> = { ember: "Ember", dark: "Terminal", light: "Daylight" };
const THEME_KEY = "theme-v3";

/** Fill this in to add a "play it on the server itself" link. It shows the server's public address to every visitor. */
export const SERVER_GAME_URL = "https://play.tail68ff80.ts.net";

export const currentTheme = (): Theme => {
  const now = document.documentElement.getAttribute("data-theme") as Theme | null;
  return now && THEMES.includes(now) ? now : "ember";
};
export const applyTheme = (theme: Theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  try { window.localStorage.setItem(THEME_KEY, theme); } catch { /* private mode */ }
};
export const nextTheme = (theme: Theme): Theme => THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Journey = { souls: number; done: string[] };
const JOURNEY_KEY = "realm-journey";
const read = (): Journey => {
  try { return { souls: 0, done: [], ...JSON.parse(window.localStorage.getItem(JOURNEY_KEY) ?? "{}") }; } catch { return { souls: 0, done: [] }; }
};
let journey = read();
export const getJourney = () => journey;
export type Shout = { text: string; under?: string; tone?: string };
const tell = <T,>(name: string, detail: T) => window.dispatchEvent(new CustomEvent(name, { detail }));
/** Gives souls once for each deed. True the first time. */
export const earn = (deed: string, souls: number): boolean => {
  if (journey.done.includes(deed)) return false;
  journey = { souls: journey.souls + souls, done: [...journey.done, deed] };
  try { window.localStorage.setItem(JOURNEY_KEY, JSON.stringify(journey)); } catch { /* private mode */ }
  tell("realm-journey", journey);
  return true;
};
export const shout = (detail: Shout) => { if (currentTheme() === "ember") tell("realm-shout", detail); };
export const burst = (x: number, y: number, count = 30) => tell("realm-burst", { x, y, count });
