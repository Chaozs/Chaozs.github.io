// Every decorative word on the page, once for each world. Facts (names, employers, dates, job content) live in content.ts and are the same in both.
import { useSyncExternalStore } from "react";
import { currentWorld, type World } from "./realm";

export type SectionId = "home" | "about" | "work" | "projects" | "homeserver" | "emulator" | "contact";
const roman = (n: number) => ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n - 1] ?? String(n);

const souls = {
  worldName: "Souls",
  menu: { home: "Bonfire", about: "Profile", work: "Work", projects: "Projects", homeserver: "Server", emulator: "Games", contact: "Contact" } as Record<SectionId, string>,
  index: (n: number) => roman(n),
  /** Title anyone understands, then a line in the voice of this world */
  heads: {
    about: ["Profile", "Who sits by this fire"],
    work: ["Work experience", "Battles fought, and what was won"],
    projects: ["Personal projects", "Things forged between battles"],
    homeserver: ["Home server", "A hall of creatures below the house"],
    emulator: ["Playable games", "Old worlds behind the fog"],
    contact: ["Contact", "Leave a message on the stones"],
  } as Record<Exclude<SectionId, "home">, [string, string]>,
  nav: { source: "Source code", resume: "Scroll", versions: "Versions", past: "Past lives of this site", menu: "Open the map", close: "Close the map" },
  hero: {
    stats: ["World", "Time rested", "Home", "Hour there"], glyphs: "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ",
    prefix: "travel ", goTo: "Where will you travel?", go: "Go", lost: "No road leads there. Try profile, experiences, projects, server, games or contact, or something on the server, like backups.",
    scene: "Rest at the bonfire", fire: ["Bonfire lit", "Welcome. 100 souls for stopping by.", "Rest as long as you like."],
    secret: ["Rested", "A hidden path. 200 souls.", "The fire knows you."], fall: ["You died", "That road leads nowhere. Try one of the names below."],
  },
  profile: {
    close: "Hide in fog", closeLabel: "Hide the profile behind fog", name: "Keeper of this fire", skills: "Skills mastered", openLabel: "Walk through the fog to open the profile",
    core: "Fog", eyebrow: "Beyond the fog", title: ["The way is veiled", "The fog is parting"], chips: ["Veiled", "Parting"], cls: "Class: Software Engineer",
    text: ["A portrait, a story, the skills learned on the road, and two very bored cats.", "Step through. The hall behind is warming up."], hint: "Touch the fog",
  },
  work: {
    eyebrow: "Chapter", state: ["Closed", "Open"], open: "Read", close: "Close book", stamp: "Deed recorded", notes: "The story", highlights: "Great deeds", mark: "†", number: roman,
    preview: "A window into skillfite.io", launch: "Look through the window", launchHint: "Click to load skillfite.io here.",
  },
  games: { pick: "Choose a world", phone: "These worlds need a keyboard. Visit them from a computer.", start: "Touch the fog to enter", loading: "Gathering the fog...", entering: (n: string) => `Entering ${n}...`, lead: (n: string) => `Yes, this site can run ${n}.`, begin: "to begin.", tip: "Tip: click the game first, so it hears your keys. Controls are in its top-right corner." },
  contact: { eyebrow: "By raven", title: "Write to me", meta: "Send", send: "Release the raven", otherEyebrow: "Other roads", otherTitle: "Find me elsewhere" },
  server: { lead: "I run a server at home: AI agents, storage, game worlds and the tools that keep them safe. A creature guards each part. Walk the hall and choose one to hear what it does.", play: ["Feed the cauldron", "Leave the kitchen"], full: "Open it full size", own: "Play it on the server itself", sealed: "This gate is sealed. Only the household may enter.", group: "Creatures of the home server", unfinished: "Still being forged", back: "Walk back", next: "Walk on",
    met: (n: number, all: number) => (n === all ? "You have met every creature" : `You have met ${n} of ${all} creatures`),
    wings: { everyday: "Everyday", agents: "The agents", guards: "The guards", deep: "The deep" },
    trials: { title: "Trials", lead: "Try to break it. These are simulations of how the real server behaves, and nothing you do here reaches it.", names: { disk: "Break a disk", release: "Ship a release", agent: "Tempt an agent" } },
    all: ["The hall knows you", "You spoke to every creature. 300 souls."] },
  game: { lit: "Bonfire lit:", boss: "The Unread Portfolio", coins: "souls", coinsTitle: "Souls you've collected here. Kept only in your browser.", done: ["Page conquered", "500 souls. You read all of it.", "Again? You must like it here."], arrive: ["The fire is lit", "World: Souls"] },
};

const matrix: typeof souls = {
  worldName: "Matrix",
  menu: { home: "Boot", about: "Profile", work: "Work", projects: "Projects", homeserver: "Server", emulator: "Games", contact: "Contact" },
  index: (n) => `0x${n}`,
  heads: {
    about: ["Profile", "render(profile)"],
    work: ["Work experience", "for (const job of career)"],
    projects: ["Personal projects", "import * as projects"],
    homeserver: ["Home server", "ps --all --home-server"],
    emulator: ["Playable games", "new Emulator()"],
    contact: ["Contact", "stdin.open()"],
  },
  nav: { source: "Source code", resume: "PDF", versions: "Versions", past: "Earlier builds", menu: "Open the menu", close: "Close the menu" },
  hero: {
    stats: ["World", "Uptime", "Host", "Local time"], glyphs: "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾﾀﾁﾂﾃﾄﾅﾆﾇﾈﾊﾋﾌﾍﾎ0123456789",
    prefix: "cd ", goTo: "Go to", go: "Enter", lost: "Not found. Try profile, experiences, projects, server, games or contact, or something on the server, like backups.",
    scene: "Restart the simulation", fire: ["Simulation restarted", "Welcome. 100 bits for stopping by.", "Everything looks the same. Mostly."],
    secret: ["Rebooted", "A hidden command. 200 bits.", "Nothing was lost."], fall: ["Stack overflow", "Three wrong paths. Try one of the names below."],
  },
  profile: {
    close: "Unload profile", closeLabel: "Unload the profile", name: "const name =", skills: "Skills loaded", openLabel: "Load the profile",
    core: "Load", eyebrow: "profile.tsx", title: ["Profile not loaded", "Resolving the code"], chips: ["Paused", "Loading"], cls: "role: Software Engineer",
    text: ["Contains a portrait, a background summary, technical skills and two very bored cats.", "Turning falling code into a person."], hint: "Click to load",
  },
  work: {
    eyebrow: "Module", state: ["Idle", "Running"], open: "Run", close: "Stop", stamp: "Build passed", notes: "Output", highlights: "highlights.log", mark: ">", number: (n) => String(n).padStart(2, "0"),
    preview: "Live preview: skillfite.io", launch: "Start live preview", launchHint: "Click to load skillfite.io here.",
  },
  games: { pick: "Installed programs", phone: "These programs need a keyboard. Run them on a computer.", start: "Click to run", loading: "Starting the emulator...", entering: (n) => `Running ${n}...`, lead: (n) => `Yes, this site can run ${n}.`, begin: "to begin.", tip: "Tip: click the game first, so it hears your keys. Controls are in its top-right corner." },
  contact: { eyebrow: "new Message()", title: "Write to me", meta: "Send", send: "Send message", otherEyebrow: "Links", otherTitle: "Find me elsewhere" },
  server: { lead: "I run a server at home: AI agents, storage, game worlds and the tools that keep them safe. Each part is drawn as a creature. Walk the corridor and select a process to see what it does.", play: ["Run it here", "Stop"], full: "Open it full size", own: "Play it on the server itself", sealed: "Port closed. This one only answers inside the house.", group: "Parts of the home server", unfinished: "Still compiling", back: "Previous", next: "Next",
    met: (n, all) => `${n} of ${all} processes inspected`,
    wings: { everyday: "/everyday", agents: "/agents", guards: "/guards", deep: "/kernel" },
    trials: { title: "npm run chaos", lead: "Try to break it. These are simulations of how the real server behaves, and nothing you do here reaches it.", names: { disk: "Break a disk", release: "Ship a release", agent: "Tempt an agent" } },
    all: ["All processes found", "You inspected every one. 300 bits."] },
  game: { lit: "Loaded:", boss: "Portfolio left to decode", coins: "bits", coinsTitle: "Bits you've collected here. Kept only in your browser.", done: ["Portfolio decoded", "500 bits. You read all of it.", "Decoded twice. Thorough."], arrive: ["Code resolved", "World: Matrix"] },
};

export type Words = typeof souls;
export const WORDS: Record<World, Words> = { souls, matrix };

const follow = (changed: () => void) => {
  const watcher = new MutationObserver(changed);
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-world", "data-theme"] });
  return () => watcher.disconnect();
};
export const useWorld = (): World => useSyncExternalStore(follow, currentWorld);
export const useWords = (): Words => WORDS[useWorld()];
