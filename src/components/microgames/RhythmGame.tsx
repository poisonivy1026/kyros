import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { MicrogameComponentProps } from "./types";

const createBeatSequence = (length: number) =>
  Array.from({ length }, (_, index) => ({
    id: `beat-${index}`,
    intensity: index % 3 === 0 ? "accent" : index % 2 === 0 ? "primary" : "muted",
  }));

export const RhythmGame: React.FC<MicrogameComponentProps> = ({
  definition,
  settings,
  onComplete,
  onAbort,
}) => {
  const beatCount = settings.reducedMotion ? 6 : 10;
  const beatDuration = settings.reducedMotion ? 1100 : 820;
  const toleranceWindow = settings.reducedMotion ? 420 : 260;

  const beats = useMemo(() => createBeatSequence(beatCount), [beatCount]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(-1);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState("Press start to sync with the beat.");
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const intervalRef = useRef<number>();
  const beatTimestampRef = useRef<number>(0);
  const lastScoredBeatRef = useRef<number>(-1);

  const stopRhythm = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
    setIsRunning(false);
  };

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setCurrentBeat((prev) => prev + 1);
    }, beatDuration);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = undefined;
      }
    };
  }, [isRunning, beatDuration]);

  useEffect(() => {
    if (!isRunning) return;

    if (currentBeat >= beats.length) {
      stopRhythm();
      const totalDuration = startedAt ? Date.now() - startedAt : beats.length * beatDuration;
      const score = beats.length === 0 ? 0 : hits / beats.length;
      const success = score >= 0.6;
      onComplete({
        success,
        score,
        durationMs: totalDuration,
        notes: success
          ? "You steadied the bridge resonance with precise timing."
          : "The resonance destabilised. Try focusing on the pulse cue.",
      });
      return;
    }

    beatTimestampRef.current = Date.now();
    lastScoredBeatRef.current = -1;
    setFeedback("Catch the highlighted beat!");
  }, [currentBeat, beats.length, beatDuration, hits, isRunning, onComplete, startedAt]);

  useEffect(() => {
    if (!isRunning) return;

    const handleKey = (event: KeyboardEvent) => {
      if (settings.alternateInput === "tap") return;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        registerHit("keyboard");
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isRunning, settings.alternateInput]);

  const start = () => {
    setHits(0);
    setAttempts(0);
    setFeedback("Feel the first beat...");
    setCurrentBeat(-1);
    lastScoredBeatRef.current = -1;
    setStartedAt(Date.now());
    setIsRunning(true);
  };

  const registerHit = (inputSource: "keyboard" | "tap") => {
    if (!isRunning) return;

    const beatIndex = currentBeat;
    if (beatIndex < 0 || beatIndex >= beats.length) return;
    if (lastScoredBeatRef.current === beatIndex) return;

    const delta = Date.now() - beatTimestampRef.current;
    setAttempts((prev) => prev + 1);

    if (delta <= toleranceWindow) {
      lastScoredBeatRef.current = beatIndex;
      setHits((prev) => prev + 1);
      setFeedback(
        inputSource === "keyboard"
          ? "Great timing! The Echo Bridge stabilised."
          : "Smooth tap! Resonance aligned."
      );
    } else {
      setFeedback(
        delta > beatDuration
          ? "Missed beat - anticipate the next pulse."
          : "Early press - wait for the core to glow."
      );
    }
  };

  const abort = () => {
    stopRhythm();
    onAbort?.();
  };

  return (
    <Card className="card-pixel bg-slate-950/80 border-primary/40 shadow-glow">
      <CardHeader>
        <CardTitle className="font-pixel text-lg text-primary">
          {definition.name}
        </CardTitle>
        <p className="text-xs font-retro text-muted-foreground">
          {definition.subtitle}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm font-retro text-accent">{feedback}</p>
          <Progress value={(hits / beats.length) * 100} className="h-2" />
          <div className="flex justify-between text-xs font-retro text-muted-foreground">
            <span>Hits: {hits}</span>
            <span>Attempts: {attempts}</span>
          </div>
        </div>

        <div
          className={cn(
            "grid gap-2",
            settings.reducedMotion ? "grid-cols-3" : "grid-cols-5 md:grid-cols-10"
          )}
        >
          {beats.map((beat, index) => {
            const isActive = index === currentBeat;
            return (
              <div
                key={beat.id}
                className={cn(
                  "h-12 rounded-md border transition",
                  settings.reducedMotion ? "transition-none" : "duration-200",
                  isActive
                    ? "border-primary bg-primary/30"
                    : "border-primary/20 bg-slate-900"
                )}
                aria-hidden="true"
              />
            );
          })}
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button onClick={start} variant="gaming" disabled={isRunning}>
              Start Sequence
            </Button>
            <Button onClick={abort} variant="outline" size="sm" disabled={!isRunning}>
              Pause / Exit
            </Button>
          </div>
          <div className="flex flex-col gap-1 text-xs font-retro text-muted-foreground">
            <span>
              {!settings.alternateInput || settings.alternateInput === "mixed"
                ? "Tap the highlighted beat with spacebar, enter, or on-screen button."
                : settings.alternateInput === "keyboard"
                ? "Use spacebar or enter when the beat glows."
                : "Tap the on-screen button as the beat glows."}
            </span>
            {settings.audioCues ? (
              <span>Audio pulses are synced with the beat for timing support.</span>
            ) : (
              <span>Audio cues are disabled—focus on the visual glow.</span>
            )}
          </div>
          {(settings.alternateInput === "mixed" || settings.alternateInput === "tap") && (
            <Button
              variant="secondary"
              className="w-full text-lg"
              onClick={() => registerHit("tap")}
              disabled={!isRunning}
            >
              Tap the Beat
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
