// The two worlds (Souls and Matrix), the looks, and the small game around them. Everything is kept in the visitor's own browser and nothing is sent anywhere.
export type Theme = "ember" | "dark" | "light";
export const THEMES: Theme[] = ["ember", "dark", "light"];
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

/** The world picks the words, motifs and background. Daylight is only a bright look, and it keeps the world it was in. */
export type World = "souls" | "matrix";
export const WORLDS: World[] = ["souls", "matrix"];
const WORLD_KEY = "world";
const LOOK: Record<World, Theme> = { souls: "ember", matrix: "dark" };
export const currentWorld = (): World => (document.documentElement.getAttribute("data-world") === "matrix" ? "matrix" : "souls");
export const enterWorld = (world: World) => {
  document.documentElement.setAttribute("data-world", world);
  try { window.localStorage.setItem(WORLD_KEY, world); } catch { /* private mode */ }
  applyTheme(LOOK[world]);
};
export const toggleDaylight = () => applyTheme(currentTheme() === "light" ? LOOK[currentWorld()] : "light");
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
export const shout = (detail: Shout) => tell("realm-shout", detail);
export const burst = (x: number, y: number, count = 30) => tell("realm-burst", { x, y, count });

/** Someone typed a creature's name. The hall may not be on the page yet, so the last call waits until it is. */
let called: string | null = null;
export const callKeeper = (id: string) => { called = id; tell("realm-call", id); };
export const answerCall = () => { const id = called; called = null; return id; };
