import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SectionShell from "../components/shared/SectionShell";
import SectionHeader from "../components/shared/SectionHeader";
import KEEPERS from "./keepers";
import "./keepers.css";
import "./hall.css";
import HallWalk from "./HallWalk";
import Trials from "./Trials";
import { FIGURES, KEEPERS_SHOWN } from "./hall";
import { SERVER_GAME_URL, answerCall, burst, calm, earn, getJourney, shout } from "./realm";
import { useWords, useWorld } from "./words";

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

  const [met, setMet] = useState(() => getJourney().done);
  useEffect(() => {
    const update = () => setMet(getJourney().done);
    window.addEventListener("realm-journey", update);
    return () => window.removeEventListener("realm-journey", update);
  }, []);

  const choose = useCallback((index: number, x: number, y: number) => {
    setChosen(index);
    setPlaying(false);
    burst(x, y, 18);
    earn(`met-${KEEPERS_SHOWN[index].id}`, 50);
    if (KEEPERS_SHOWN.every(({ id }) => getJourney().done.includes(`met-${id}`)) && earn("met-everyone", 300)) shout({ text: words.all[0], under: words.all[1] });
  }, [words]);

  // A name typed in the opening brings its creature forward
  useEffect(() => {
    const answer = () => {
      const id = answerCall(), index = KEEPERS_SHOWN.findIndex((item) => item.id === id);
      if (index >= 0) choose(index, window.innerWidth / 2, window.innerHeight / 2);
    };
    answer();
    window.addEventListener("realm-call", answer);
    return () => window.removeEventListener("realm-call", answer);
  }, [choose]);

  return (
    <SectionShell id="homeserver" className="sect-pt4">
      <SectionHeader section="homeserver" />
      <div ref={hall} className="realm-hall">
        <p className="realm-lead">
          {words.lead}
        </p>
        <ul className="realm-figures">
          {FIGURES.map(([figure, text]) => <li key={text}><b>{figure}</b><span>{text}</span></li>)}
        </ul>
        <HallWalk chosen={chosen} met={met} onChoose={choose} />
        <div className="realm-stage" style={{ "--c": look.glow } as React.CSSProperties}>
          <div className="realm-stage__art"><Portrait key={keeper.id} id={keeper.id} mood="working" /></div>
          <div className="realm-stage__text">
            <p className="realm-stage__title">{look.title}, {look.place}</p>
            <h3>{keeper.name}</h3>
            <p className="realm-stage__said" aria-label={line}><span aria-hidden="true">{said}</span></p>
            <p className="realm-stage__what">{keeper.what}</p>
            {keeper.unfinished ? <p className="realm-stage__unfinished"><b>{words.unfinished}</b> {keeper.unfinished}</p> : null}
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
        <Trials />
      </div>
    </SectionShell>
  );
};

export default HomeServerSection;
