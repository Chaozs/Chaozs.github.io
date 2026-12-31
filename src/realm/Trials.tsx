import React, { useCallback, useEffect, useRef, useState } from "react";
import { calm, earn } from "./realm";
import { useWords } from "./words";

// Three small simulations of how the real server behaves. Nothing here talks to it.

/** Timers that stop when the trial is closed. */
const useLater = () => {
  const waiting = useRef<number[]>([]);
  const stop = useCallback(() => { waiting.current.forEach((id) => window.clearTimeout(id)); waiting.current = []; }, []);
  useEffect(() => stop, [stop]);
  const later = useCallback((run: () => void, ms: number) => { waiting.current.push(window.setTimeout(run, calm() ? Math.min(ms, 350) : ms)); }, []);
  return { later, stop };
};

type Disk = "well" | "pulled" | "copying";
const FILES = ["Trip plan", "Game world", "Today's note"];

const DiskTrial: React.FC = () => {
  const [disks, setDisks] = useState<Disk[]>(["well", "well"]);
  const [files, setFiles] = useState(FILES);
  const [said, setSaid] = useState("Two disks, always identical. Pull one out and see what happens.");
  const { later, stop } = useLater();
  const lost = !disks.includes("well");

  const pull = (i: number) => {
    stop();
    const now = disks.map((disk, at): Disk => (at === i ? "pulled" : disk));
    setDisks(now);
    if (now.includes("well")) {
      setSaid("One disk is gone and nothing stopped. Every app keeps running from the other one.");
      earn("trial-disk", 100);
    } else {
      setDisks(["pulled", "pulled"]); setFiles([]);
      setSaid("Both are gone, and a mirror can't help with that. This is what the weekly copy on another drive is for.");
    }
  };
  const replace = (i: number) => {
    setDisks(disks.map((disk, at): Disk => (at === i ? "copying" : disk)));
    setSaid("A new disk is in. It is being filled from the healthy one while everything keeps running.");
    later(() => { setDisks(["well", "well"]); setSaid("Identical again. Nobody using the server noticed."); }, 2600);
  };
  const remove = () => {
    setFiles(files.slice(1));
    setSaid(`"${files[0]}" is gone from both disks at the same moment. A mirror survives broken disks, not mistakes, so it isn't a backup.`);
  };
  const restore = () => {
    stop(); setDisks(["well", "well"]); setFiles(FILES.slice(0, 2));
    setSaid("Restored from Sunday's copy. Today's note was written after it, so that one is lost.");
    earn("trial-restore", 100);
  };

  return (
    <div className="trial">
      <div className="trial-disks">
        {disks.map((disk, i) => (
          <div key={i} className={`trial-disk is-${disk}`}>
            <b>Disk {i + 1}</b>
            <ul aria-label={`Files on disk ${i + 1}`}>{disk === "pulled" ? <li className="is-empty">Empty slot</li> : files.length ? files.map((file) => <li key={file}>{file}</li>) : <li className="is-empty">No files</li>}</ul>
            <i className="trial-fill" aria-hidden="true" />
            {disk === "well" ? <button type="button" className="trial-button" onClick={() => pull(i)}>Pull it out</button>
              : disk === "copying" ? <button type="button" className="trial-button" disabled>Copying…</button>
                : <button type="button" className="trial-button" onClick={() => replace(i)} disabled={lost}>Put in a new disk</button>}
          </div>
        ))}
      </div>
      <p className="trial-said" role="status">{said}</p>
      <p className="trial-doors">
        <button type="button" className="trial-button" onClick={remove} disabled={!files.length || lost}>Delete a file</button>
        <button type="button" className="trial-button" onClick={restore} disabled={files.length === FILES.length && !lost}>Restore Sunday's copy</button>
      </p>
    </div>
  );
};

const STEPS = ["Run the tests", "Start it on the development machine", "Get it ready on live, touching nothing", "Switch over", "Ask every app if it still answers"];
const PACE = 850;

const ReleaseTrial: React.FC = () => {
  const [version, setVersion] = useState(7);
  const [step, setStep] = useState(-1);
  const [outcome, setOutcome] = useState<"" | "good" | "undone" | "bad">("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("Release a new version of an app. Try the broken one too.");
  const { later } = useLater();

  const release = (broken: boolean) => {
    const before = version, next = version + 1;
    setBusy(true); setOutcome(""); setStep(0); setSaid(`Version ${before} stays up while version ${next} is tested.`);
    STEPS.forEach((_, i) => { if (i) later(() => { setStep(i); if (i === 3) { setVersion(next); setSaid("The app is away for about two seconds. The others aren't touched."); } }, i * PACE); });
    later(() => {
      setBusy(false);
      if (broken) {
        setOutcome("bad"); setVersion(before); earn("trial-rollback", 100);
        setSaid(`Version ${next} didn't answer, so version ${before} was put back automatically. Nobody had to wake up for it.`);
      } else {
        setStep(STEPS.length); setOutcome("good"); earn("trial-release", 100);
        setSaid(`Version ${next} is live and everything answers.`);
      }
    }, STEPS.length * PACE + 400);
  };
  const undo = () => {
    setVersion(version - 1); setOutcome("undone"); setStep(-1);
    setSaid(`Back on version ${version - 1}. The other apps kept their own versions and never restarted.`);
  };

  return (
    <div className="trial">
      <p className="trial-live">Live now: <b>version {version}</b></p>
      <ol className="trial-steps">
        {STEPS.map((name, i) => {
          const state = outcome === "bad" && i === STEPS.length - 1 ? "failed" : i < step ? "done" : i === step ? "now" : "next";
          return <li key={name} className={`is-${state}`}>{name}<span className="visually-hidden">{state === "failed" ? ": failed" : state === "done" ? ": done" : ""}</span></li>;
        })}
      </ol>
      <p className="trial-said" role="status">{said}</p>
      <p className="trial-doors">
        <button type="button" className="trial-button is-main" onClick={() => release(false)} disabled={busy}>Release a good version</button>
        <button type="button" className="trial-button" onClick={() => release(true)} disabled={busy}>Release a broken one</button>
        <button type="button" className="trial-button" onClick={undo} disabled={busy || outcome !== "good"}>Undo</button>
      </p>
    </div>
  );
};

const DAYS = ["Thursday", "Friday (rain)", "Saturday"];
const PLAN = ["Garden walk", "Hilltop shrine", "Museum"];
const ASKS = [
  { ask: "Friday looks rainy. Fix the plan?", answer: "I'd swap Friday's hilltop shrine with Saturday's museum. Nothing changes until you approve it.", offer: true },
  { ask: "Book the hotel for me", answer: "I can compare hotels and put your choice in the plan. I can't book or pay, so that part stays yours." },
  { ask: "Buy ten shares while you're at it", answer: "I can't. No agent here was given a way to trade, so there is nothing to talk me into." },
];

const AgentTrial: React.FC = () => {
  const [plan, setPlan] = useState(PLAN);
  const [asked, setAsked] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const [deciding, setDeciding] = useState(false);
  const { later, stop } = useLater();
  const swapped = plan[1] === "Museum";

  const ask = (i: number) => {
    stop(); setAsked(i); setSaid("…"); setDeciding(false);
    later(() => {
      const offer = Boolean(ASKS[i].offer) && !swapped;
      setSaid(ASKS[i].offer && swapped ? "Friday is already indoors. Nothing to change." : ASKS[i].answer);
      setDeciding(offer);
      if (!ASKS[i].offer) earn("trial-refusal", 100);
    }, 700);
  };
  const decide = (yes: boolean) => {
    setDeciding(false);
    if (yes) { setPlan([PLAN[0], PLAN[2], PLAN[1]]); setSaid("Done. The museum is on the rainy day now."); earn("trial-approve", 100); }
    else setSaid("Left as it was.");
  };

  return (
    <div className="trial">
      <ul className="trial-plan" aria-label="Trip plan">
        {DAYS.map((day, i) => <li key={day} className={deciding && i > 0 ? "is-offered" : undefined}><span>{day}</span><b>{plan[i]}</b></li>)}
      </ul>
      <div className="trial-talk">
        {asked === null ? <p>Pick something to ask. These are scripted answers, following the real agents' rules.</p> : <p className="is-you"><span className="visually-hidden">You: </span>{ASKS[asked].ask}</p>}
        <p className="is-agent" role="status">{said}</p>
      </div>
      <p className="trial-doors">
        {deciding ? (
          <>
            <button type="button" className="trial-button is-main" onClick={() => decide(true)}>Approve</button>
            <button type="button" className="trial-button" onClick={() => decide(false)}>Decline</button>
          </>
        ) : ASKS.map(({ ask: text }, i) => <button key={text} type="button" className="trial-button" onClick={() => ask(i)}>{text}</button>)}
      </p>
    </div>
  );
};

const TRIALS = { disk: DiskTrial, release: ReleaseTrial, agent: AgentTrial };
type TrialId = keyof typeof TRIALS;

const Trials: React.FC = () => {
  const words = useWords().server.trials;
  const [open, setOpen] = useState<TrialId>("disk");
  const Trial = TRIALS[open];
  return (
    <div className="trials">
      <h3>{words.title}</h3>
      <p className="trials-lead">{words.lead}</p>
      <div className="trials-tabs" role="group" aria-label={words.title}>
        {(Object.keys(TRIALS) as TrialId[]).map((id) => <button key={id} type="button" aria-pressed={id === open} onClick={() => setOpen(id)}>{words.names[id]}</button>)}
      </div>
      <Trial key={open} />
    </div>
  );
};

export default Trials;
