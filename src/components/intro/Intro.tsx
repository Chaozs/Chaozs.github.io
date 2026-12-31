import React, { useEffect, useMemo, useRef, useState } from "react";
import Typed from "typed.js";
import AppIcon from "../shared/AppIcon";
import hearthArt from "../../realm/hearth";
import corridorArt from "../../realm/corridor";
import { KEEPERS_SHOWN } from "../../realm/hall";
import { WORLDS, burst, callKeeper, currentTheme, earn, enterWorld, shout, toggleDaylight, type World } from "../../realm/realm";
import { WORDS, useWords, useWorld } from "../../realm/words";

const FINAL_NAME = "Thien Trandinh";
const CREATOR_TIME_ZONE = "America/Toronto";
const CREATOR_NODE = "Toronto";
const HERO_COMMANDS = ["profile", "experiences", "projects", "server", "games", "contact", "souls", "matrix", "daylight"];
type HeroCommand = string;
/** Everyone in the server's hall can be called by name */
const KEEPER_CALLS = KEEPERS_SHOWN.map(({ call }) => call);
/** Any of these may be typed in either world */
const ANY_PREFIX = /^(?:(?:cd|travel|go|to)\s+)+/;

const heroTargetMap: Partial<Record<HeroCommand, string>> = {
  profile: "about",
  experiences: "work",
  projects: "projects",
  server: "homeserver",
  games: "emulator",
  contact: "contact",
};

const heroRevealEvents: Partial<Record<string, string[]>> = {
  about: ["reveal-profile"],
  work: ["reveal-experiences"],
  projects: ["reveal-experiences", "reveal-projects"],
  homeserver: ["reveal-profile", "reveal-experiences", "reveal-projects", "reveal-homeserver"],
  emulator: ["reveal-profile", "reveal-experiences", "reveal-projects", "reveal-homeserver"],
  contact: ["reveal-profile", "reveal-experiences", "reveal-projects", "reveal-homeserver"],
};

const clampCommandSelection = (input: HTMLInputElement | null, prefix: string) => {
  if (!input) {
    return;
  }

  const prefixLength = prefix.length;
  const nextStart = Math.max(input.selectionStart ?? prefixLength, prefixLength);
  const nextEnd = Math.max(input.selectionEnd ?? nextStart, prefixLength);

  if (nextStart !== input.selectionStart || nextEnd !== input.selectionEnd) {
    input.setSelectionRange(nextStart, nextEnd);
  }
};

const scheduleCommandSelectionClamp = (input: HTMLInputElement | null, prefix: string) => {
  requestAnimationFrame(() => {
    clampCommandSelection(input, prefix);
  });
};

/** Selects everything after the opening word, so typing replaces the example. A part the visitor selected is kept. */
const scheduleCommandSelectAll = (input: HTMLInputElement | null, prefix: string) => {
  requestAnimationFrame(() => {
    if (input && document.activeElement === input && input.selectionStart === input.selectionEnd) {
      input.setSelectionRange(prefix.length, input.value.length);
    }
  });
};

const coerceHeroCommandValue = (rawValue: string, prefix: string): string => {
  const trimmedValue = rawValue.trim();
  if (!trimmedValue) {
    return prefix;
  }

  if (rawValue.toLowerCase().startsWith(prefix)) {
    return `${prefix}${rawValue.slice(prefix.length)}`;
  }

  return `${prefix}${normalizeHeroCommand(rawValue)}`;
};

const normalizeHeroCommand = (input: string): string => {
  const normalizedInput = input.trim().toLowerCase();
  if (!normalizedInput) {
    return "";
  }

  return normalizedInput.replace(ANY_PREFIX, "");
};

const formatUptime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
};

const getTelemetrySnapshot = () => {
  const now = new Date();
  const localTime = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: CREATOR_TIME_ZONE,
  });

  return {
    localNode: CREATOR_NODE,
    localTime,
  };
};

const getCommandMatch = (input: string): HeroCommand | null => {
  const normalizedInput = normalizeHeroCommand(input);
  if (!normalizedInput) {
    return null;
  }

  return HERO_COMMANDS.concat(KEEPER_CALLS).find((command) => command.startsWith(normalizedInput)) ?? null;
};

const getCommandSuggestion = (input: string): string => {
  const normalizedInput = normalizeHeroCommand(input);
  const matchedCommand = getCommandMatch(input);

  if (!normalizedInput || !matchedCommand || matchedCommand === normalizedInput) {
    return "";
  }

  return matchedCommand.slice(normalizedInput.length);
};

const Intro: React.FC = () => {
  const world = useWorld();
  const words = useWords().hero;
  const prefix = words.prefix;
  const typedRef = useRef<HTMLSpanElement | null>(null);
  const commandInputRef = useRef<HTMLInputElement | null>(null);
  const justFocused = useRef(false);
  const [displayName, setDisplayName] = useState("");
  const [isNameResolved, setIsNameResolved] = useState(false);
  const misses = useRef(0);
  const scene = useMemo(() => ({ __html: world === "souls" ? (hearthArt() as string) : corridorArt() }), [world]);
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [telemetrySnapshot, setTelemetrySnapshot] = useState(getTelemetrySnapshot);
  const [commandValue, setCommandValue] = useState(`${prefix}experiences`);
  const [commandError, setCommandError] = useState("");
  const commandSuggestion = getCommandSuggestion(commandValue);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setDisplayName(FINAL_NAME);
      setIsNameResolved(true);
      return;
    }

    const glyphs = WORDS[world].hero.glyphs;
    setIsNameResolved(false);
    let revealProgress = 0;
    const revealStep = 0.45;
    const intervalId = window.setInterval(() => {
      revealProgress += revealStep;
      const lockedCount = Math.floor(revealProgress);

      const scrambledName = FINAL_NAME
        .split("")
        .map((char, index) => {
          if (char === " ") {
            return " ";
          }
          if (index < lockedCount) {
            return FINAL_NAME[index];
          }
          return glyphs[Math.floor(Math.random() * glyphs.length)];
        })
        .join("");

      setDisplayName(scrambledName);

      if (lockedCount >= FINAL_NAME.length) {
        window.clearInterval(intervalId);
        setDisplayName(FINAL_NAME);
        setIsNameResolved(true);
      }
    }, 48);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [world]);

  // What was typed stays when the world changes; only the word before it is swapped
  useEffect(() => {
    setCommandValue((typed) => `${prefix}${normalizeHeroCommand(typed)}`);
    setCommandError("");
  }, [prefix]);

  const navigateToSection = (sectionId: string) => {
    const nav = document.getElementById("mainNav");
    const navHeight = nav?.offsetHeight ?? 0;
    const revealEvents = heroRevealEvents[sectionId] ?? [];

    const scrollToTarget = () => {
      const target = document.getElementById(sectionId);
      if (!target) {
        return false;
      }

      window.scrollTo({
        top: target.offsetTop - navHeight + 5,
        behavior: "smooth",
      });

      return true;
    };

    const attemptScroll = (remainingAttempts = 10) => {
      if (scrollToTarget() || remainingAttempts <= 0) {
        return;
      }

      window.setTimeout(() => {
        attemptScroll(remainingAttempts - 1);
      }, 180);
    };

    if (revealEvents.length > 0) {
      revealEvents.forEach((eventName) => {
        window.dispatchEvent(new Event(eventName));
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          attemptScroll();
        });
      });
      return;
    }

    scrollToTarget();
  };

  const handleCommandSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedCommand = normalizeHeroCommand(commandValue) as HeroCommand;
    if (["bonfire", "rest", "reboot"].includes(normalizedCommand)) {
      setCommandError("");
      burst(window.innerWidth / 2, window.innerHeight * 0.75, 80);
      shout({ text: words.secret[0], under: earn("secret-bonfire", 200) ? words.secret[1] : words.secret[2] });
      return;
    }
    if (WORLDS.includes(normalizedCommand as World)) {
      const next = normalizedCommand as World;
      if (next === world && currentTheme() !== "light") {
        setCommandError(`You are already in ${WORDS[next].worldName}.`);
        return;
      }
      enterWorld(next);
      shout({ text: WORDS[next].game.arrive[0], under: WORDS[next].game.arrive[1] });
      return;
    }
    if (normalizedCommand === "daylight") {
      setCommandError("");
      toggleDaylight();
      return;
    }
    const keeper = KEEPERS_SHOWN.find(({ call }) => call === normalizedCommand);
    if (keeper) {
      setCommandError("");
      callKeeper(keeper.id);
      navigateToSection("homeserver");
      return;
    }
    const targetId = heroTargetMap[normalizedCommand];

    if (!targetId) {
      setCommandError(words.lost);
      misses.current += 1;
      if (misses.current % 3 === 0) {
        shout({ text: words.fall[0], under: words.fall[1], tone: world === "souls" ? "#c8322a" : undefined });
      }
      return;
    }

    setCommandError("");
    navigateToSection(targetId);
  };

  useEffect(() => {
    if (!isNameResolved || !typedRef.current) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      typedRef.current.textContent = "Software Engineer, Full Stack Developer";
      return;
    }

    typedRef.current.textContent = "";
    const typed = new Typed(typedRef.current, {
      strings: ["Software Engineer", "Full Stack Developer"],
      typeSpeed: 30,
      backDelay: 1100,
      backSpeed: 20,
      loop: true,
      startDelay: 120,
    });

    return () => {
      typed.destroy();
    };
  }, [isNameResolved]);

  useEffect(() => {
    const tick = () => {
      setUptimeSeconds((prev) => prev + 1);
      setTelemetrySnapshot(getTelemetrySnapshot());
    };

    const intervalId = window.setInterval(tick, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div
      id="home"
      className="intro bg-image"
    >
      <div className="intro-hearth">
        <div className="intro-hearth__art" aria-hidden="true" dangerouslySetInnerHTML={scene} />
        <button
          type="button"
          className="intro-hearth__fire"
          aria-label={words.scene}
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            burst(box.left + box.width / 2, box.top + box.height * 0.6, 60);
            shout({ text: words.fire[0], under: earn("bonfire-home", 100) ? words.fire[1] : words.fire[2] });
          }}
        />
      </div>
      <div className="intro-content">
          <div className="container intro-stagger">
            <h1 className="intro-title mb-4 intro-stagger-item">
              <span className="intro-title__text" aria-label={FINAL_NAME} style={{ position: "relative", display: "inline-block" }}>
                {/* Reserve layout space with the final name, always invisible */}
                <span aria-hidden="true" style={{ visibility: "hidden", whiteSpace: "pre-wrap" }}>
                  {FINAL_NAME}
                </span>
                {/* Scrambled name overlaid absolutely so it never affects layout */}
                <span aria-hidden="true" style={{ position: "absolute", inset: 0, whiteSpace: "pre-wrap" }}>
                  {displayName || FINAL_NAME}
                </span>
              </span>
              <span className={`intro-title__cursor${isNameResolved ? " is-hidden" : ""}`} aria-hidden="true">
                _
              </span>
            </h1>
            <p className={`intro-subtitle intro-stagger-item intro-subtitle--signal${isNameResolved ? " is-ready" : ""}`}>
              <strong className="text-slider">
                <span ref={typedRef}></span>
              </strong>
            </p>
            <div className="intro-telemetry intro-stagger-item" aria-label="About this visit">
              <div className="intro-telemetry__grid">
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">{words.stats[0]}</span>
                  <span className="intro-telemetry__value">{WORDS[world].worldName}</span>
                </div>
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">{words.stats[1]}</span>
                  <span className="intro-telemetry__value">{formatUptime(uptimeSeconds)}</span>
                </div>
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">{words.stats[2]}</span>
                  <span className="intro-telemetry__value">{telemetrySnapshot.localNode}</span>
                </div>
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">{words.stats[3]}</span>
                  <span className="intro-telemetry__value">{telemetrySnapshot.localTime}</span>
                </div>
              </div>
            </div>
            <div className="pt-3 intro-stagger-item">
              <form className="intro-command-bar" onSubmit={handleCommandSubmit}>
                <div
                  className="intro-command-bar__shell"
                  onClick={(event) => {
                    const target = event.target as HTMLElement | null;
                    if (target?.closest(".intro-command-bar__hint")) {
                      return;
                    }
                    commandInputRef.current?.focus();
                  }}
                >
                  <div className="intro-command-bar__titlebar">
                    {world === "matrix" ? <span className="intro-command-bar__titlebar-comment">// </span> : null}{words.goTo}
                  </div>
                  <div className="intro-command-bar__body">
                  <span className="intro-command-bar__prompt" aria-hidden="true">
                    {world === "souls" ? "†" : ">"}
                  </span>
                  <span className="intro-command-bar__command-line">
                    <span className="intro-command-bar__input-wrap">
                      <span className="intro-command-bar__input-measure" aria-hidden="true">
                        {commandValue || "\u00a0"}
                      </span>
                      <input
                        ref={commandInputRef}
                        id="hero-command-input"
                        className="intro-command-bar__input"
                        type="text"
                        value={commandValue}
                        size={Math.max(commandValue.length, 1)}
                        onChange={(event) => {
                          setCommandValue(coerceHeroCommandValue(event.target.value, prefix));
                          if (commandError) {
                            setCommandError("");
                          }
                          scheduleCommandSelectionClamp(commandInputRef.current, prefix);
                        }}
                        onKeyDown={(event) => {
                          justFocused.current = false;
                          const input = event.currentTarget;
                          const prefixLength = prefix.length;
                          const selectionStart = input.selectionStart ?? prefixLength;
                          const selectionEnd = input.selectionEnd ?? selectionStart;
                          const hasSelection = selectionEnd > selectionStart;

                          if (event.key === "Home") {
                            event.preventDefault();
                            input.setSelectionRange(prefixLength, prefixLength);
                            return;
                          }

                          if (event.key === "ArrowLeft" && !event.shiftKey && selectionStart <= prefixLength) {
                            event.preventDefault();
                            input.setSelectionRange(prefixLength, prefixLength);
                            return;
                          }

                          if (
                            (event.key === "Backspace" &&
                              selectionStart <= prefixLength &&
                              (!hasSelection || selectionEnd <= prefixLength)) ||
                            (event.key === "Delete" &&
                              selectionStart < prefixLength &&
                              (!hasSelection || selectionEnd <= prefixLength))
                          ) {
                            event.preventDefault();
                            input.setSelectionRange(prefixLength, prefixLength);
                            return;
                          }

                          if (event.key !== "Tab") {
                            return;
                          }

                          const matchedCommand = getCommandMatch(commandValue);
                          if (!matchedCommand) {
                            return;
                          }

                          event.preventDefault();
                          setCommandValue(`${prefix}${matchedCommand}`);
                          if (commandError) {
                            setCommandError("");
                          }
                          scheduleCommandSelectionClamp(commandInputRef.current, prefix);
                        }}
                        onKeyUp={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current, prefix);
                        }}
                        onFocus={() => {
                          justFocused.current = true;
                          scheduleCommandSelectAll(commandInputRef.current, prefix);
                        }}
                        onClick={() => {
                          // Only the first click selects it all; the next one places the cursor
                          if (justFocused.current) scheduleCommandSelectAll(commandInputRef.current, prefix);
                          else scheduleCommandSelectionClamp(commandInputRef.current, prefix);
                          justFocused.current = false;
                        }}
                        onMouseUp={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current, prefix);
                        }}
                        onSelect={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current, prefix);
                        }}
                        autoComplete="off"
                        spellCheck={false}
                        aria-label="Go to profile, experiences, projects, server, games or contact, switch to souls or matrix, or name something on the server, like backups"
                        aria-invalid={Boolean(commandError)}
                        aria-describedby={commandError ? "hero-command-error" : undefined}
                      />
                      {commandSuggestion ? (
                        <span className="intro-command-bar__ghost" aria-hidden="true">
                          {commandSuggestion}
                        </span>
                      ) : null}
                    </span>
                    <span className="intro-command-bar__cursor" aria-hidden="true"></span>
                  </span>
                  <button type="submit" className="intro-command-bar__hint">
                    <span className="intro-command-bar__hint-label">{words.go}</span>
                    <span className="intro-command-bar__hint-icon" aria-hidden="true">
                      <AppIcon name="arrow-right" />
                    </span>
                  </button>
                  </div>
                </div>
                {commandError ? (
                  <div id="hero-command-error" className="intro-command-bar__error">
                    {commandError}
                  </div>
                ) : null}
              </form>
            </div>
          </div>
      </div>
    </div>
  );
};

export default Intro;
