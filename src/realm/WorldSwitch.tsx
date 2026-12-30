import React from "react";
import AppIcon from "../components/shared/AppIcon";
import { WORLDS, burst, currentTheme, enterWorld, shout } from "./realm";
import { WORDS, useWorld } from "./words";

/** Souls or Matrix: words, motifs, colours and background change at once. */
const WorldSwitch: React.FC = () => {
  const now = useWorld();
  return (
    <div className="world-switch" role="group" aria-label="World">
      {WORLDS.map((world) => (
        <button
          key={world}
          type="button"
          className="world-switch__side"
          aria-pressed={now === world}
          onClick={(event) => {
            if (now === world && currentTheme() !== "light") return;
            const box = event.currentTarget.getBoundingClientRect();
            enterWorld(world);
            const [text, under] = WORDS[world].game.arrive;
            window.setTimeout(() => { burst(box.left + box.width / 2, box.bottom, 40); shout({ text, under }); }, 60);
          }}
        >
          <AppIcon name={world === "souls" ? "flame" : "code"} />
          <span>{WORDS[world].worldName}</span>
        </button>
      ))}
    </div>
  );
};

export default WorldSwitch;
