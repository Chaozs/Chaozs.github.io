import React, { useEffect, useMemo, useRef, useState } from "react";
import SectionShell from "../components/shared/SectionShell";
import SectionHeader from "../components/shared/SectionHeader";
import KEEPERS from "./keepers";
import "./keepers.css";
import { SERVER_GAME_URL, burst, calm, earn, shout } from "./realm";
import { useWords, useWorld } from "./words";

type Keeper = { id: string; name: string; souls: string; matrix: string; what: string };

// What each part does, in general words only: no addresses, names of machines or versions. "what" is plain fact and the same in both worlds
const KEEPERS_SHOWN: Keeper[] = [
  { id: "sausage", name: "Sausage game", souls: "Hungry. Always hungry. Flip me another.", matrix: "while (hungry) flip(sausage);", what: "A one-button physics game with 15 levels: soft-body simulation, hand-drawn canvas art and no game engine." },
  { id: "vacation", name: "Vacation planner", souls: "Climb up, there's room in the town. Where are we walking?", matrix: "Route found. Speed: tortoise.", what: "An AI agent that plans trips, keeps the documents and suggests edits. Nothing changes until a person approves it." },
  { id: "house", name: "Household helper", souls: "I stood up once to look for a leak. I never sat down again.", matrix: "house.walk() returned true. Unexpected.", what: "An AI agent for upkeep and household notes, with a monthly spending limit it can't raise." },
  { id: "invest", name: "Investment reports", souls: "We see every price at once. We touch none of them.", matrix: "Eyes: many. Write access: none.", what: "An AI agent that writes reports from market data. By design, it has no way to trade." },
  { id: "status", name: "Server status", souls: "Hush. I am listening to its heart.", matrix: "Pulse steady. Listening on every channel.", what: "Explains the server's health in plain language, and can only look. Checks run every 15 minutes." },
  { id: "pc", name: "PC doctor", souls: "Put the broken thing on my back. Mind the hammer.", matrix: "Shell: hardened. Hammer: loaded.", what: "An AI agent that helps find out what's wrong with a computer, one step at a time." },
  { id: "storage", name: "Private storage", souls: "The water took the archive. I had arms enough to save it.", matrix: "Eight arms, eight open files.", what: "Self-hosted files on any device, behind the same single sign-on as everything else." },
  { id: "pihole", name: "Ad blocker", souls: "I was only a gate. Then the adverts came, and I grew teeth.", matrix: "Request for an advert received. Eaten.", what: "Network-wide blocking, so every device in the house gets it without installing anything." },
  { id: "kuma", name: "Watchtower", souls: "Seven eyes. One is always open.", matrix: "sleep() is not defined.", what: "Checks every service around the clock and raises the alarm when one stops answering." },
  { id: "auth", name: "Single sign-on", souls: "The lock is in my hood. The key is on my tail. Ask nicely.", matrix: "One key, many doors. Hissss.", what: "One login for the household's apps, instead of a password for each." },
  { id: "games", name: "Game servers", souls: "Every sword in this heap was someone's last try.", matrix: "Players may join. The wyrm is already in the lobby.", what: "Hosts worlds for friends, each one in its own container." },
  { id: "proxmox", name: "The machine itself", souls: "Each finger bears a tower. I have not dropped one yet.", matrix: "One hand, many machines.", what: "One rack server split into virtual machines. Each app is released on its own, tried on a development machine first, and can be undone with one command." },
];

const Portrait: React.FC<{ id: string; mood: string }> = ({ id, mood }) => {
  const holder = useRef<HTMLSpanElement | null>(null);
  const art = useMemo(() => ({ __html: KEEPERS.art(id) as string }), [id]);
  useEffect(() => { holder.current?.firstElementChild?.setAttribute("data-mood", mood); }, [mood, id]);
  return <span ref={holder} className="realm-portrait" dangerouslySetInnerHTML={art} />;
};

const HomeServerSection: React.FC = () => {
  const words = useWords().server;
  const world = useWorld();
  const [chosen, setChosen] = useState(0);
  const [said, setSaid] = useState("");
  const [playing, setPlaying] = useState(false);
  const hall = useRef<HTMLDivElement | null>(null);
  const keeper = KEEPERS_SHOWN[chosen];
  const line = keeper[world];
  const look = KEEPERS.look(keeper.id) as { title: string; place: string; glow: string };

  // The keeper's words are typed out; everything is there at once with less motion
  useEffect(() => {
    if (calm()) { setSaid(line); return; }
    let shown = 0;
    setSaid("");
    const timer = window.setInterval(() => { shown += 1; setSaid(line.slice(0, shown)); if (shown >= line.length) window.clearInterval(timer); }, 24);
    return () => window.clearInterval(timer);
  }, [line]);

  // Their eyes follow the pointer
  useEffect(() => {
    const box = hall.current;
    if (!box || calm()) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const spots = Array.from(box.querySelectorAll<SVGElement>(".keeper")).map((svg) => [svg, svg.getBoundingClientRect()] as const);
        spots.forEach(([svg, r]) => {
          const dx = Math.max(-1, Math.min(1, (event.clientX - r.left - r.width / 2) / 420)), dy = Math.max(-1, Math.min(1, (event.clientY - r.top - r.height * 0.32) / 420));
          svg.querySelectorAll<SVGElement>(".eyes").forEach((eyes) => { eyes.style.transform = `translate(${dx * 6}px, ${dy * 5}px)`; });
        });
      });
    };
    box.addEventListener("pointermove", onMove);
    return () => { cancelAnimationFrame(frame); box.removeEventListener("pointermove", onMove); };
  }, []);

  const choose = (index: number, event: React.MouseEvent) => {
    setChosen(index);
    burst(event.clientX, event.clientY, 18);
    earn(`met-${KEEPERS_SHOWN[index].id}`, 50);
    if (KEEPERS_SHOWN.every(({ id }) => id === "sausage" || id === KEEPERS_SHOWN[index].id || localStorage.getItem("realm-journey")?.includes(`met-${id}`)) && earn("met-everyone", 300)) {
      shout({ text: words.all[0], under: words.all[1] });
    }
  };

  return (
    <SectionShell id="homeserver" className="sect-pt4">
      <SectionHeader section="homeserver" />
      <div ref={hall} className="realm-hall">
        <p className="realm-lead">
          {words.lead}
        </p>
        <div className="realm-stage" style={{ "--c": look.glow } as React.CSSProperties}>
          <div className="realm-stage__art"><Portrait key={keeper.id} id={keeper.id} mood="working" /></div>
          <div className="realm-stage__text">
            <p className="realm-stage__title">{look.title}, {look.place}</p>
            <h3>{keeper.name}</h3>
            <p className="realm-stage__said" aria-label={line}><span aria-hidden="true">{said}</span></p>
            <p className="realm-stage__what">{keeper.what}</p>
            {keeper.id === "sausage" ? (
              <p className="realm-stage__doors">
                <button type="button" className="realm-button" onClick={() => { setPlaying((now) => !now); earn("played-sausage", 150); }}>{words.play[playing ? 1 : 0]}</button>
                <a className="realm-link" href="/sausage/index.html" target="_blank" rel="noopener noreferrer">{words.full}</a>
                {SERVER_GAME_URL ? <a className="realm-link" href={SERVER_GAME_URL} target="_blank" rel="noopener noreferrer">{words.own}</a> : null}
              </p>
            ) : <p className="realm-stage__sealed">{words.sealed}</p>}
          </div>
        </div>
        {playing && keeper.id === "sausage" ? <iframe className="realm-game" src="/sausage/index.html" title="Wurst Case Scenario, a sausage-flipping game" /> : null}
        <div className="realm-row" role="group" aria-label={words.group}>
          {KEEPERS_SHOWN.map((item, index) => (
            <button key={item.id} type="button" className="realm-pick" aria-pressed={index === chosen} onClick={(event) => choose(index, event)}>
              <Portrait id={item.id} mood={index === chosen ? "ready" : "idle"} />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </SectionShell>
  );
};

export default HomeServerSection;
