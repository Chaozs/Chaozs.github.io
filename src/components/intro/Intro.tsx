import React, { useEffect, useMemo, useRef, useState } from "react";
import Typed from "typed.js";
import AppIcon from "../shared/AppIcon";
import hearthArt from "../../realm/hearth";
import { THEME_NAMES, burst, currentTheme, earn, shout } from "../../realm/realm";

const FINAL_NAME = "Thien Trandinh";
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*";
const CREATOR_TIME_ZONE = "America/Toronto";
const CREATOR_NODE = "Toronto";
const HERO_COMMANDS = ["profile", "experiences", "server", "mission", "contact"] as const;
const HERO_COMMAND_PREFIX = "cd ";

const heroTargetMap: Record<(typeof HERO_COMMANDS)[number], string> = {
  profile: "about",
  experiences: "work",
  server: "homeserver",
  mission: "emulator",
  contact: "contact",
};

const heroRevealEvents: Partial<Record<string, string[]>> = {
  about: ["reveal-profile"],
  work: ["reveal-experiences"],
  homeserver: ["reveal-profile", "reveal-experiences", "reveal-projects", "reveal-homeserver"],
  emulator: ["reveal-profile", "reveal-experiences", "reveal-projects", "reveal-homeserver"],
  contact: ["reveal-profile", "reveal-experiences", "reveal-projects", "reveal-homeserver"],
};

const clampCommandSelection = (input: HTMLInputElement | null) => {
  if (!input) {
    return;
  }

  const prefixLength = HERO_COMMAND_PREFIX.length;
  const nextStart = Math.max(input.selectionStart ?? prefixLength, prefixLength);
  const nextEnd = Math.max(input.selectionEnd ?? nextStart, prefixLength);

  if (nextStart !== input.selectionStart || nextEnd !== input.selectionEnd) {
    input.setSelectionRange(nextStart, nextEnd);
  }
};

const scheduleCommandSelectionClamp = (input: HTMLInputElement | null) => {
  requestAnimationFrame(() => {
    clampCommandSelection(input);
  });
};

const coerceHeroCommandValue = (rawValue: string): string => {
  const trimmedValue = rawValue.trim();
  if (!trimmedValue) {
    return HERO_COMMAND_PREFIX;
  }

  if (rawValue.toLowerCase().startsWith(HERO_COMMAND_PREFIX)) {
    return `${HERO_COMMAND_PREFIX}${rawValue.slice(HERO_COMMAND_PREFIX.length)}`;
  }

  return `${HERO_COMMAND_PREFIX}${normalizeHeroCommand(rawValue)}`;
};

const normalizeHeroCommand = (input: string): string => {
  const normalizedInput = input.trim().toLowerCase();
  if (!normalizedInput) {
    return "";
  }

  if (normalizedInput.startsWith(HERO_COMMAND_PREFIX)) {
    return normalizedInput.slice(HERO_COMMAND_PREFIX.length).trimStart();
  }

  return normalizedInput;
};

const formatUptime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
};

const getThemeLabel = (): string => {
  if (typeof document === "undefined") {
    return "DARK_MODE";
  }

  return THEME_NAMES[currentTheme()].toUpperCase();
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

const getCommandMatch = (input: string): (typeof HERO_COMMANDS)[number] | null => {
  const normalizedInput = normalizeHeroCommand(input);
  if (!normalizedInput) {
    return null;
  }

  return HERO_COMMANDS.find((command) => command.startsWith(normalizedInput)) ?? null;
};

const getCommandSuggestion = (input: string): string => {
  const trimmedInput = input.trimStart().toLowerCase();
  if (!trimmedInput.startsWith(HERO_COMMAND_PREFIX)) {
    return "";
  }

  const normalizedInput = normalizeHeroCommand(input);
  const matchedCommand = getCommandMatch(input);

  if (!normalizedInput || !matchedCommand || matchedCommand === normalizedInput) {
    return "";
  }

  return matchedCommand.slice(normalizedInput.length);
};

const Intro: React.FC = () => {
  const typedRef = useRef<HTMLSpanElement | null>(null);
  const commandInputRef = useRef<HTMLInputElement | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [isNameResolved, setIsNameResolved] = useState(false);
  const misses = useRef(0);
  const hearth = useMemo(() => ({ __html: hearthArt() as string }), []);
  const [themeLabel, setThemeLabel] = useState(getThemeLabel);
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [telemetrySnapshot, setTelemetrySnapshot] = useState(getTelemetrySnapshot);
  const [commandValue, setCommandValue] = useState(`${HERO_COMMAND_PREFIX}experiences`);
  const [commandError, setCommandError] = useState("");
  const commandSuggestion = getCommandSuggestion(commandValue);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setDisplayName(FINAL_NAME);
      setIsNameResolved(true);
      return;
    }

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
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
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
  }, []);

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
    const normalizedCommand = normalizeHeroCommand(commandValue) as (typeof HERO_COMMANDS)[number];
    if ((normalizedCommand as string) === "bonfire") {
      setCommandError("");
      burst(window.innerWidth / 2, window.innerHeight * 0.75, 80);
      shout({ text: "Rested", under: earn("secret-bonfire", 200) ? "A hidden command. 200 souls." : "The fire knows you." });
      return;
    }
    const targetId = heroTargetMap[normalizedCommand];

    if (!targetId) {
      setCommandError("Enter profile, experiences, server, mission, or contact.");
      misses.current += 1;
      if (misses.current % 3 === 0) {
        shout({ text: "You died", under: "That path leads nowhere. Try one of the names below.", tone: "#c8322a" });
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

  useEffect(() => {
    const updateThemeLabel = () => {
      setThemeLabel(getThemeLabel());
    };

    updateThemeLabel();

    const observer = new MutationObserver(updateThemeLabel);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      id="home"
      className="intro bg-image"
    >
      <div className="intro-hearth">
        <div className="intro-hearth__art" aria-hidden="true" dangerouslySetInnerHTML={hearth} />
        <button
          type="button"
          className="intro-hearth__fire"
          aria-label="Rest at the bonfire"
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            burst(box.left + box.width / 2, box.top + box.height * 0.6, 60);
            shout({ text: "Bonfire lit", under: earn("bonfire-home", 100) ? "Welcome. 100 souls for stopping by." : "Rest as long as you like." });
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
            <div className="intro-telemetry intro-stagger-item" aria-label="Live hero telemetry">
              <div className="intro-telemetry__grid">
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">Theme</span>
                  <span className="intro-telemetry__value">{themeLabel}</span>
                </div>
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">Uptime</span>
                  <span className="intro-telemetry__value">{formatUptime(uptimeSeconds)}</span>
                </div>
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">Creator Node</span>
                  <span className="intro-telemetry__value">{telemetrySnapshot.localNode}</span>
                </div>
                <div className="intro-telemetry__item">
                  <span className="intro-telemetry__label">Creator Clock</span>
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
                    <span className="intro-command-bar__titlebar-comment">// </span>Go to
                  </div>
                  <div className="intro-command-bar__body">
                  <span className="intro-command-bar__prompt" aria-hidden="true">
                    &gt;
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
                          setCommandValue(coerceHeroCommandValue(event.target.value));
                          if (commandError) {
                            setCommandError("");
                          }
                          scheduleCommandSelectionClamp(commandInputRef.current);
                        }}
                        onKeyDown={(event) => {
                          const input = event.currentTarget;
                          const prefixLength = HERO_COMMAND_PREFIX.length;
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
                          setCommandValue(`${HERO_COMMAND_PREFIX}${matchedCommand}`);
                          if (commandError) {
                            setCommandError("");
                          }
                          scheduleCommandSelectionClamp(commandInputRef.current);
                        }}
                        onKeyUp={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current);
                        }}
                        onFocus={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current);
                        }}
                        onClick={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current);
                        }}
                        onMouseUp={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current);
                        }}
                        onSelect={() => {
                          scheduleCommandSelectionClamp(commandInputRef.current);
                        }}
                        autoComplete="off"
                        spellCheck={false}
                        aria-label="Navigate to profile, experiences, server, mission, or contact"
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
                    <span className="intro-command-bar__hint-label">Enter</span>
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
