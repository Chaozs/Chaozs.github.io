// Who stands in the hall, in walking order. General words only: no addresses, names of machines or versions.
// "what" is plain fact and the same in both worlds. "call" is what a visitor can type in the opening's command bar.
export type Keeper = { id: string; call: string; name: string; souls: string; matrix: string; what: string; unfinished?: string };
export type Wing = { id: "everyday" | "agents" | "guards" | "deep"; keepers: Keeper[] };

export const WINGS: Wing[] = [
  { id: "everyday", keepers: [
    { id: "sausage", call: "sausage", name: "Sausage game", souls: "Hungry. Always hungry. Flip me another.", matrix: "while (hungry) flip(sausage);", what: "A one-button physics game with 15 levels: soft-body simulation, hand-drawn canvas art and no game engine." },
    { id: "ha", call: "lights", name: "Smart home", souls: "A thousand wicks, and I know which one you left burning.", matrix: "lights.filter(on).forEach(judge);", what: "Runs the lights from one place, whatever brand they are.", unfinished: "A voice assistant with a personality of its own is being built. It may only touch a short list of simple devices." },
    { id: "paperless", call: "archive", name: "Document archive", souls: "Bring me paper. I read by candle, and I forget nothing.", matrix: "paper.map(ocr).sort(byDate);", what: "Turns scans into searchable text and files them by rules. The text recognition runs on the server itself, not in someone else's cloud." },
    { id: "storage", call: "storage", name: "Private storage", souls: "The water took the archive. I had arms enough to save it.", matrix: "Eight arms, eight open files.", what: "Self-hosted files on any device, behind the same single sign-on as everything else." },
    { id: "games", call: "worlds", name: "Game servers", souls: "Every sword in this heap was someone's last try.", matrix: "Players may join. The wyrm is already in the lobby.", what: "Hosts worlds for friends, each one in its own container." },
  ] },
  { id: "agents", keepers: [
    { id: "vacation", call: "vacation", name: "Vacation planner", souls: "Climb up, there's room in the town. Where are we walking?", matrix: "Route found. Speed: tortoise.", what: "An AI agent that plans trips, keeps the documents and suggests edits. Nothing changes until a person approves it." },
    { id: "house", call: "household", name: "Household helper", souls: "I stood up once to look for a leak. I never sat down again.", matrix: "house.walk() returned true. Unexpected.", what: "An AI agent for upkeep and household notes, with a monthly spending limit it can't raise." },
    { id: "gamemaster", call: "gamemaster", name: "Game master", souls: "I count the fires still burning. I put none out while someone sits there.", matrix: "if (players > 0) return ask(human);", what: "An AI agent that starts, stops and adds game servers from a chat. It looks for players first, and asks before it interrupts anyone." },
    { id: "restaurant", call: "restaurant", name: "Restaurant bot", souls: "I have tasted a thousand feasts. You will still end up at the same place.", matrix: "Group of 6. Opinions: 9.", what: "An AI agent in Discord that helps a group of friends agree on somewhere to eat." },
    { id: "invest", call: "investments", name: "Investment reports", souls: "We see every price at once. We touch none of them.", matrix: "Eyes: many. Write access: none.", what: "An AI agent that writes reports from market data. By design, it has no way to trade." },
    { id: "pc", call: "doctor", name: "PC doctor", souls: "Put the broken thing on my back. Mind the hammer.", matrix: "Shell: hardened. Hammer: loaded.", what: "An AI agent that helps find out what's wrong with a computer, one step at a time." },
    { id: "status", call: "status", name: "Server status", souls: "Hush. I am listening to its heart.", matrix: "Pulse steady. Listening on every channel.", what: "An AI agent that explains the server's health in plain language, and can only look. Checks run every 15 minutes." },
    { id: "workshop", call: "workshop", name: "Workshop", souls: "Too many hands, one bench. Somehow nobody loses a finger.", matrix: "git worktree add ../another-pair-of-hands", what: "Where AI coding assistants work on the server itself, even with my computer off. Each chat edits its own copy of the code, so several can work side by side." },
  ] },
  { id: "guards", keepers: [
    { id: "auth", call: "signin", name: "Single sign-on", souls: "The lock is in my hood. The key is on my tail. Ask nicely.", matrix: "One key, many doors. Hissss.", what: "One login for the household's apps, instead of a password for each. New people ask for access and wait for approval." },
    { id: "tailscale", call: "network", name: "Private network", souls: "Pull any thread, and I will know whose hand it was.", matrix: "Tunnel up. Eight legs, zero open ports.", what: "Lets trusted devices reach the server from anywhere, without opening those pages to the internet." },
    { id: "pihole", call: "adblock", name: "Ad blocker", souls: "I was only a gate. Then the adverts came, and I grew teeth.", matrix: "Request for an advert received. Eaten.", what: "Blocks adverts and trackers for whole devices at once, with nothing to install in each app." },
    { id: "kuma", call: "watchtower", name: "Watchtower", souls: "Seven eyes. One is always open.", matrix: "sleep() is not defined.", what: "Checks every service around the clock and keeps a history of when each one stopped answering." },
    { id: "backups", call: "backups", name: "Backups", souls: "I carry what you were last Sunday. You will thank me on Monday.", matrix: "cp -r yesterday/ somewhere-safer/", what: "Copies every virtual machine to a separate drive each week, and keeps the newest three copies." },
  ] },
  { id: "deep", keepers: [
    { id: "llm", call: "gateway", name: "AI gateway", souls: "Speak in any tongue. I know who should answer.", matrix: "One endpoint. Many models. No small talk.", what: "One address for models from several AI providers, walled off on a machine of its own.", unfinished: "This one has just been built and is still being switched on." },
    { id: "proxmox", call: "machine", name: "The machine itself", souls: "Each finger bears a tower. I have not dropped one yet.", matrix: "One hand, many machines.", what: "One rack server split into fifteen virtual machines, so a problem in one stays there. Each app is released on its own, tried on a development machine first, and can be undone with one command." },
  ] },
];
export const KEEPERS_SHOWN: Keeper[] = WINGS.reduce<Keeper[]>((all, wing) => all.concat(wing.keepers), []);
export const FIGURES: [string, string][] = [["15", "virtual machines on one rack server"], ["7", "AI agents I wrote, each with its own limits"], ["24", "processor threads and 94 GB of memory"], ["1", "command to undo a release"]];
