import React, { useEffect, useRef } from "react";
import { calm } from "./realm";
import { WORDS } from "./words";

/** The Matrix answer to embers: clicks throw off falling glyphs. */
const WorldGlyphs: React.FC = () => {
  const layer = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onBurst = (event: Event) => {
      const box = layer.current;
      if (!box || calm()) return;
      const { x, y, count } = (event as CustomEvent<{ x: number; y: number; count: number }>).detail;
      const glyphs = WORDS.matrix.hero.glyphs;
      for (let i = 0; i < Math.min(count, 44); i += 1) {
        const glyph = document.createElement("i");
        glyph.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        glyph.style.left = `${x}px`;
        glyph.style.top = `${y}px`;
        box.append(glyph);
        const across = (Math.random() - 0.5) * 420, up = -40 - Math.random() * 170;
        glyph.animate(
          [{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${across * 0.7}px,${up}px)`, opacity: 1, offset: 0.35, easing: "ease-in" }, { transform: `translate(${across}px,${up + 420}px)`, opacity: 0 }],
          { duration: 1100 + Math.random() * 900, easing: "ease-out" },
        ).onfinish = () => glyph.remove();
      }
    };
    window.addEventListener("realm-burst", onBurst);
    return () => window.removeEventListener("realm-burst", onBurst);
  }, []);
  return <div ref={layer} className="world-glyphs" aria-hidden="true" />;
};

export default WorldGlyphs;
