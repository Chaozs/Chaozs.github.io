import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import KEEPERS from "./keepers";
import Traveller from "./Traveller";
import { KEEPERS_SHOWN, WINGS } from "./hall";
import { calm } from "./realm";
import { useWords } from "./words";

const Creature: React.FC<{ id: string; mood: string }> = ({ id, mood }) => {
  const holder = useRef<HTMLSpanElement | null>(null);
  const art = useMemo(() => ({ __html: KEEPERS.art(id, { bare: true }) as string }), [id]);
  useEffect(() => { holder.current?.firstElementChild?.setAttribute("data-mood", mood); }, [mood]);
  return <span ref={holder} className="walk-creature" aria-hidden="true" dangerouslySetInnerHTML={art} />;
};

type Props = { chosen: number; met: string[]; onChoose: (index: number, x: number, y: number) => void };

/** The hall as one long road. It scrolls by itself (swipe, wheel or keys), and the traveller walks to whoever was chosen. */
const HallWalk: React.FC<Props> = ({ chosen, met, onChoose }) => {
  const words = useWords().server;
  const road = useRef<HTMLDivElement | null>(null);
  const spots = useRef<(HTMLButtonElement | null)[]>([]);
  const [walker, setWalker] = useState({ x: 0, seconds: 0, left: false });
  const [walking, setWalking] = useState(false);

  const goTo = useCallback((index: number, jump: boolean) => {
    const box = road.current, spot = spots.current[index];
    if (!box || !spot) return;
    const still = jump || calm(), x = spot.offsetLeft - 14;
    setWalker((before) => ({ x, left: x < before.x, seconds: still ? 0 : Math.min(1.8, Math.max(0.5, Math.abs(x - before.x) / 420)) }));
    box.scrollTo({ left: spot.offsetLeft + spot.offsetWidth / 2 - box.clientWidth / 2, behavior: still ? "auto" : "smooth" });
  }, []);

  const first = useRef(true);
  useLayoutEffect(() => { goTo(chosen, first.current); first.current = false; }, [chosen, goTo]);
  useEffect(() => {
    if (!walker.seconds) return;
    setWalking(true);
    const timer = window.setTimeout(() => setWalking(false), walker.seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [walker]);
  useEffect(() => {
    const again = () => goTo(chosen, true);
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, [chosen, goTo]);

  // Creatures out of sight stand still, and the hills behind move slower than the road
  useEffect(() => {
    const box = road.current;
    if (!box) return;
    const onScroll = () => box.style.setProperty("--far", `${-box.scrollLeft * 0.25}px`);
    box.addEventListener("scroll", onScroll, { passive: true });
    const watcher = "IntersectionObserver" in window
      ? new IntersectionObserver((seen) => seen.forEach((entry) => entry.target.classList.toggle("asleep", !entry.isIntersecting)), { rootMargin: "0px 60px" })
      : null;
    spots.current.forEach((spot) => { if (spot) watcher?.observe(spot); });
    return () => { box.removeEventListener("scroll", onScroll); watcher?.disconnect(); };
  }, []);

  const step = (by: number, focus: boolean) => {
    const next = chosen + by, spot = spots.current[next];
    if (!spot || !KEEPERS_SHOWN[next]) return;
    if (focus) spot.focus({ preventScroll: true });
    const box = road.current?.getBoundingClientRect();
    onChoose(next, box ? box.left + box.width / 2 : 0, box ? box.top + box.height * 0.6 : 0);
  };

  let index = -1;
  return (
    <div className="walk">
      <div ref={road} className="walk-road" role="group" aria-label={words.group}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1, true);
        }}>
        <div className="walk-ground">
          {WINGS.map((wing) => (
            <div key={wing.id} className="walk-wing">
              <p className="walk-sign">{words.wings[wing.id]}</p>
              <div className="walk-spots">
                {wing.keepers.map((keeper) => {
                  index += 1;
                  const at = index, here = at === chosen;
                  return (
                    <button key={keeper.id} ref={(node) => { spots.current[at] = node; }} type="button" aria-pressed={here}
                      className={`walk-spot${here ? " is-here" : ""}${met.includes(`met-${keeper.id}`) ? " is-met" : ""}`}
                      onClick={(event) => { const box = event.currentTarget.getBoundingClientRect(); onChoose(at, box.left + box.width / 2, box.top + box.height / 2); }}>
                      <Creature id={keeper.id} mood={here ? "working" : "idle"} />
                      <span className="walk-name">{keeper.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className={`walker${walking ? " is-walking" : ""}${walker.left ? " is-left" : ""}`} style={{ transform: `translateX(${walker.x}px)`, transitionDuration: `${walker.seconds}s` }}><Traveller /></div>
        </div>
      </div>
      <div className="walk-bar">
        <button type="button" className="walk-step" onClick={() => step(-1, false)} disabled={chosen === 0} aria-label={words.back}>←</button>
        <p>{words.met(KEEPERS_SHOWN.filter(({ id }) => met.includes(`met-${id}`)).length, KEEPERS_SHOWN.length)}</p>
        <button type="button" className="walk-step" onClick={() => step(1, false)} disabled={chosen === KEEPERS_SHOWN.length - 1} aria-label={words.next}>→</button>
      </div>
    </div>
  );
};

export default HallWalk;
