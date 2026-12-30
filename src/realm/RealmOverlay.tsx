import React, { useEffect, useRef, useState } from "react";
import { burst, currentWorld, earn, getJourney, shout, type Shout } from "./realm";
import { WORDS, useWords } from "./words";

const PLACES = ["about", "work", "projects", "homeserver", "emulator", "contact"] as const;
type Place = (typeof PLACES)[number];

/** The parts of the game that lie over the page: big words, the counter and the bar that empties as you scroll. */
const RealmOverlay: React.FC = () => {
  const words = useWords();
  const [banner, setBanner] = useState<Shout | null>(null);
  const [souls, setSouls] = useState(() => getJourney().souls);
  const [lit, setLit] = useState({ place: "about" as Place, on: false });
  const [health, setHealth] = useState(1);
  const [fighting, setFighting] = useState(false);
  const beaten = useRef(false);

  useEffect(() => {
    let bannerTimer = 0, litTimer = 0, frame = 0;
    const onShout = (event: Event) => {
      setBanner((event as CustomEvent<Shout>).detail);
      window.clearTimeout(bannerTimer);
      bannerTimer = window.setTimeout(() => setBanner(null), 2600);
    };
    const onJourney = () => setSouls(getJourney().souls);
    const measure = () => {
      frame = 0;
      const range = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const left = Math.max(0, 1 - window.scrollY / (range - 4));
      setHealth(left);
      setFighting(window.scrollY > window.innerHeight * 0.6 && left > 0.004 && !beaten.current);
      // Only after every section has loaded: until then the page is shorter than it will be
      const all = PLACES.every((id) => document.getElementById(id));
      if (left <= 0.004 && all && !beaten.current) {
        beaten.current = true; setFighting(false);
        const [text, first, again] = WORDS[currentWorld()].game.done;
        shout({ text, under: earn("page-conquered", 500) ? first : again });
        burst(window.innerWidth / 2, window.innerHeight / 2, 70);
      }
      PLACES.forEach((id) => {
        const section = document.getElementById(id);
        if (!section) return;
        const box = section.getBoundingClientRect();
        if (box.top < window.innerHeight * 0.55 && box.bottom > window.innerHeight * 0.3 && earn(`bonfire-${id}`, 100)) {
          setLit({ place: id, on: true }); window.clearTimeout(litTimer); litTimer = window.setTimeout(() => setLit({ place: id, on: false }), 2800);
        }
      });
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
    window.addEventListener("realm-shout", onShout);
    window.addEventListener("realm-journey", onJourney);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(bannerTimer); window.clearTimeout(litTimer); window.cancelAnimationFrame(frame);
      window.removeEventListener("realm-shout", onShout);
      window.removeEventListener("realm-journey", onJourney);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="realm-overlay">
      <div className={`realm-banner${banner ? " is-on" : ""}`} role="status" style={banner?.tone ? ({ "--tone": banner.tone } as React.CSSProperties) : undefined}>
        <b>{banner?.text}</b>
        <span>{banner?.under}</span>
      </div>
      <div className={`realm-lit${lit.on ? " is-on" : ""}`} aria-hidden="true"><i /> {words.game.lit} {words.heads[lit.place][0]}</div>
      <div className={`realm-boss${fighting ? " is-on" : ""}`} aria-hidden="true">
        <span>{words.game.boss}</span>
        <div><i style={{ width: `${health * 100}%` }} /></div>
      </div>
      {souls > 0 ? <div className="realm-souls" title={words.game.coinsTitle}><i aria-hidden="true" /><b>{souls.toLocaleString("en")}</b><span className="visually-hidden"> {words.game.coins} collected</span></div> : null}
    </div>
  );
};

export default RealmOverlay;
