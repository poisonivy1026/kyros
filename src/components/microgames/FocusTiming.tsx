import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MicrogameComponentProps } from "./types";

const distractions = [
  "Stray comet passes by...",
  "Notification ping echoes...",
  "Wandering firefly",
  "Floating checklist item",
  "Curious companion wave",
  "Ambient chime",
];

const randomInRange = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const FocusTiming: React.FC<MicrogameComponentProps> = ({
  definition,
  settings,
  onComplete,
  onAbort,
}) => {
  type Phase = "intro" | "waiting" | "active" | "result";
  const totalRounds = settings.reducedMotion ? 2 : 3;
  const windowDuration = settings.reducedMotion ? 1200 : 800;
  const calmDelayRange = settings.reducedMotion ? [900, 1800] : [1200, 2600];

  const [phase, setPhase] = useState<Phase>("intro");
  const phaseRef = useRef<Phase>("intro");
  const [feedback, setFeedback] = useState("Press Start to focus the starlight beam.");
  const [round, setRound] = useState(0);
  const roundsRef = useRef(0);
  const [successCount, setSuccessCount] = useState(0);
  const successesRef = useRef(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const reactionsRef = useRef<number[]>([]);
  const [falseStarts, setFalseStarts] = useState(0);
  const [distraction, setDistraction] = useState<string | null>(null);
  const activeStartRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const startTimeRef = useRef(Date.now());

  const clearTimers = () => {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current = [];
  };

  const schedule = (callback: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((stored) => stored !== id);
      callback();
    }, delay);
    timersRef.current.push(id);
    return id;
  };

  const setPhaseSafe = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const resetState = () => {
    clearTimers();
    roundsRef.current = 0;
    successesRef.current = 0;
    reactionsRef.current = [];
    setRound(0);
    setSuccessCount(0);
    setReactionTimes([]);
    setFalseStarts(0);
    setDistraction(null);
    startTimeRef.current = Date.now();
  };

  const startRound = () => {
    setPhaseSafe("waiting");
    setFeedback("Hold steady... wait for the calm glow.");
    const delay = randomInRange(calmDelayRange[0], calmDelayRange[1]);

    schedule(() => {
      if (phaseRef.current !== "waiting") return;
      setPhaseSafe("active");
      activeStartRef.current = Date.now();
      setFeedback("Anchor now! Tap or press to lock the beam.");

      schedule(() => {
        if (phaseRef.current === "active") {
          completeRound(false, windowDuration);
        }
      }, windowDuration);
    }, delay);
  };

  const completeRound = (success: boolean, reaction: number) => {
    clearTimers();
    roundsRef.current += 1;
    setRound(roundsRef.current);

    reactionsRef.current = [...reactionsRef.current, reaction];
    setReactionTimes(reactionsRef.current);

    if (success) {
      successesRef.current += 1;
      setSuccessCount(successesRef.current);
      setFeedback("Starlight anchored! Breath steady.");
    } else {
      setFeedback(
        phaseRef.current === "active"
          ? "The beam drifted—stay patient for the next pulse."
          : "The beam slipped away."
      );
    }

    setPhaseSafe("intro");

    if (roundsRef.current >= totalRounds) {
      const averageReaction = reactionsRef.current.length
        ? reactionsRef.current.reduce((sum, value) => sum + value, 0) /
          reactionsRef.current.length
        : windowDuration;
      const efficiency = Math.max(0.2, 1 - averageReaction / (windowDuration * 1.5));
      const calmDiscipline = Math.max(0.3, 1 - falseStarts * 0.2);
      const score = Math.min(1, (efficiency + calmDiscipline) / 2);
      const requiredSuccesses = Math.ceil(totalRounds * 0.6);
      const successOutcome = successesRef.current >= requiredSuccesses;
      const durationMs = Math.max(3_000, Date.now() - startTimeRef.current);

      setPhaseSafe("result");
      setFeedback(
        successOutcome
          ? "Focus maintained! The starlight beam is stable."
          : "The beam flickered. Try breathing with the pulse."
      );

      onComplete({
        success: successOutcome,
        score,
        durationMs,
        notes: `Anchored ${successesRef.current}/${totalRounds} beams with ${falseStarts} false start(s).`,
      });
      return;
    }

    schedule(() => {
      if (phaseRef.current === "result") return;
      startRound();
    }, 900);
  };

  const registerActivation = () => {
    if (phaseRef.current === "active") {
      const reaction = Date.now() - activeStartRef.current;
      const success = reaction <= windowDuration;
      completeRound(success, reaction);
    } else if (phaseRef.current === "waiting") {
      setFalseStarts((prev) => prev + 1);
      setFeedback("False start—wait for the gentle glow.");
    }
  };

  const handleStart = () => {
    resetState();
    setPhaseSafe("waiting");
    setFeedback("Calibrating constellations... hold steady.");
    startRound();
  };

  const abort = () => {
    clearTimers();
    setPhaseSafe("intro");
    onAbort?.();
  };

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (settings.reducedMotion) {
      setDistraction(null);
      return;
    }

    if (phase === "waiting") {
      const id = window.setInterval(() => {
        setDistraction(distractions[randomInRange(0, distractions.length - 1)]);
      }, 1200);
      return () => window.clearInterval(id);
    }

    if (phase === "active") {
      setDistraction("Focus glow intensifies...");
    } else {
      setDistraction(null);
    }
  }, [phase, settings.reducedMotion]);

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => {
      if (settings.alternateInput === "tap") return;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        registerActivation();
      }
    };
    window.addEventListener("keydown", keyHandler);
    return () => window.removeEventListener("keydown", keyHandler);
  }, [settings.alternateInput]);

  const actionLabel = useMemo(() => {
    if (phase === "intro" || phase === "result") return "Start Focus Challenge";
    return "Reset";
  }, [phase]);

  return (
    <Card className="card-pixel bg-slate-950/80 border-emerald-400/40">
      <CardHeader>
        <CardTitle className="font-pixel text-lg text-emerald-300">
          {definition.name}
        </CardTitle>
        <p className="text-xs font-retro text-muted-foreground">
          {definition.subtitle}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm font-retro text-accent">{feedback}</p>

        <div className="flex flex-col items-center gap-4">
          <button
            className={cn(
              "relative flex h-32 w-32 items-center justify-center rounded-full border-4",
              phase === "active"
                ? "border-emerald-300 bg-emerald-400/30"
                : "border-emerald-700 bg-slate-900",
              settings.reducedMotion ? "transition-none" : "transition-transform duration-200",
              phase === "active" && !settings.reducedMotion ? "animate-pulse" : undefined
            )}
            onClick={registerActivation}
          >
            <span className="font-pixel text-sm text-emerald-200">
              {phase === "active" ? "LOCK" : "ARM"}
            </span>
          </button>
          {distraction && (
            <div className="rounded-md border border-emerald-400/30 bg-emerald-500/5 px-3 py-1 text-xs font-retro text-emerald-200">
              {distraction}
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-between gap-2 text-xs font-retro text-muted-foreground">
          <span>
            Anchored: {successCount}/{totalRounds}
          </span>
          <span>False starts: {falseStarts}</span>
        </div>

        <div className="space-y-1 text-xs font-retro text-muted-foreground">
          <p>
            {settings.alternateInput === "keyboard"
              ? "Press space or enter as soon as the beam glows steady."
              : settings.alternateInput === "tap"
              ? "Tap the focus orb when the glow is calm."
              : "Click, tap, or press space/enter when the beam steadies."}
          </p>
          {reactionTimes.length > 0 && (
            <p>
              Latest reaction: {reactionTimes[reactionTimes.length - 1]} ms | Average:{" "}
              {Math.round(
                reactionTimes.reduce((sum, value) => sum + value, 0) / reactionTimes.length
              )} ms
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="gaming" onClick={handleStart} disabled={phase === "waiting" || phase === "active"}>
            {actionLabel}
          </Button>
          <Button variant="secondary" onClick={registerActivation} disabled={phase === "intro"}>
            {settings.alternateInput === "tap" ? "Tap to Anchor" : "Lock Beam"}
          </Button>
          <Button variant="outline" size="sm" onClick={abort}>
            Pause / Exit
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
