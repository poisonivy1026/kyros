import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MicrogameComponentProps } from "./types";

interface PuzzleStep {
  id: string;
  label: string;
  description: string;
}

const puzzleSteps: PuzzleStep[] = [
  {
    id: "input",
    label: "Prime the Input",
    description: "Stabilise the raw signal from the western antenna.",
  },
  {
    id: "gate",
    label: "Align the Logic Gate",
    description: "Set the rune gate to allow true only when both signals resonate.",
  },
  {
    id: "output",
    label: "Amplify Output",
    description: "Channel the combined signal to the bridge conductor.",
  },
];

const correctOrder = ["input", "gate", "output"];

const hints = [
  "Remember: signals stabilise before logic evaluation.",
  "Both towers must resonate before you amplify the response.",
  "The final step pushes the harmonised energy outward.",
];

export const LogicPuzzle: React.FC<MicrogameComponentProps> = ({
  definition,
  settings,
  onComplete,
  onAbort,
}) => {
  const startTimeRef = useRef(Date.now());
  const [selected, setSelected] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState("Select the steps in the correct sequence.");
  const [showHintIndex, setShowHintIndex] = useState<number | null>(null);
  const [isSolved, setIsSolved] = useState(false);

  const remainingSteps = useMemo(
    () => puzzleSteps.filter((step) => !selected.includes(step.id)),
    [selected]
  );

  useEffect(() => {
    if (selected.length !== correctOrder.length) return;

    const isCorrect = selected.every((stepId, index) => stepId === correctOrder[index]);

    if (isCorrect) {
      setIsSolved(true);
      setMessage("Circuit realigned! Power is restored.");
      const accuracy = Math.max(0.2, 1 - mistakes * 0.2);
      const score = Math.min(1, accuracy);
      const durationMs = Math.max(3_000, Date.now() - startTimeRef.current);
      const timeout = window.setTimeout(() => {
        onComplete({
          success: true,
          score,
          durationMs,
          notes: `Puzzle solved with ${attempts} selections and ${mistakes} mis-steps.`,
        });
      }, 800);

      return () => window.clearTimeout(timeout);
    }

    setMistakes((prev) => prev + 1);
    setMessage("That sequence trips the failsafe. Try a different order.");
    setSelected([]);
  }, [selected, attempts, mistakes, onComplete]);

  const handleSelect = (stepId: string) => {
    if (isSolved) return;
    setAttempts((prev) => prev + 1);
    setSelected((prev) => [...prev, stepId]);
    setMessage("Step recorded. Choose the next action.");
  };

  const handleReset = () => {
    setSelected([]);
    setAttempts(0);
    setMistakes(0);
    setMessage("Sequence cleared. Start from the stabilisation step.");
    setIsSolved(false);
    startTimeRef.current = Date.now();
  };

  const requestHint = () => {
    setShowHintIndex((prev) => {
      if (prev === null) return 0;
      const next = (prev + 1) % hints.length;
      return next;
    });
  };

  return (
    <Card className="card-pixel bg-slate-950/85 border-secondary/40">
      <CardHeader>
        <CardTitle className="font-pixel text-lg text-secondary">
          {definition.name}
        </CardTitle>
        <p className="text-xs font-retro text-muted-foreground">
          {definition.subtitle}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm font-retro text-accent">{message}</p>

        <div className="grid gap-3 md:grid-cols-3">
          {puzzleSteps.map((step) => {
            const position = selected.indexOf(step.id);
            const isSelected = position > -1;
            const isNext = !isSelected && remainingSteps[0]?.id === step.id;
            return (
              <button
                key={step.id}
                className={cn(
                  "relative flex h-full w-full flex-col rounded-lg border bg-slate-900/80 p-3 text-left transition",
                  settings.reducedMotion ? "transition-none" : "duration-200 hover:border-secondary",
                  isSelected ? "border-secondary" : "border-secondary/20"
                )}
                onClick={() => handleSelect(step.id)}
                disabled={isSelected}
                aria-pressed={isSelected}
              >
                <span className="font-pixel text-sm text-secondary">{step.label}</span>
                <span className="mt-2 text-xs font-retro text-muted-foreground">
                  {step.description}
                </span>
                {isSelected && (
                  <Badge
                    variant="secondary"
                    className="absolute right-2 top-2 font-retro text-[10px]"
                  >
                    Step {position + 1}
                  </Badge>
                )}
                {!isSelected && isNext && (
                  <span className="absolute bottom-2 right-2 text-[10px] font-retro text-secondary">
                    Next suggested
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-retro text-muted-foreground">
          <span>Attempts: {attempts}</span>
          <span>Mistakes logged: {mistakes}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="gaming" onClick={handleReset} size="sm">
            Reset Sequence
          </Button>
          <Button variant="outline" size="sm" onClick={requestHint} disabled={isSolved}>
            Need a Hint
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onAbort?.()}>
            Pause / Exit
          </Button>
        </div>

        {showHintIndex !== null && (
          <div className="rounded-md border border-secondary/40 bg-secondary/10 p-3 text-xs font-retro text-secondary">
            Hint: {hints[showHintIndex]}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
