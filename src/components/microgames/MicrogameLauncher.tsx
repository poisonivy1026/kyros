import React, { useMemo } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RhythmGame } from "./RhythmGame";
import { LogicPuzzle } from "./LogicPuzzle";
import { MemoryMatch } from "./MemoryMatch";
import { FocusTiming } from "./FocusTiming";
import { useGame, type GameCompletionPayload } from "@/state/game-store";
import type { MicrogameDefinition } from "@/data/microgames";

const difficultyVariant: Record<MicrogameDefinition["difficulty"], string> = {
  easy: "bg-emerald-500/20 text-emerald-200 border-emerald-500/30",
  moderate: "bg-amber-400/20 text-amber-200 border-amber-500/30",
  hard: "bg-rose-500/20 text-rose-200 border-rose-500/30",
};

const rewardSummary = (definition: MicrogameDefinition) => {
  const { reward } = definition;
  const parts: string[] = [];
  if (reward.xp) parts.push(`${reward.xp} XP`);
  if (reward.inventory?.length) parts.push(reward.inventory.join(", "));
  if (reward.buff) parts.push(`${reward.buff.name} buff`);
  if (reward.achievement) parts.push(`Achievement: ${reward.achievement}`);
  return parts.join(" · ");
};

export const MicrogameLauncher: React.FC = () => {
  const { state, completeMicrogame, abortMicrogame } = useGame();
  const { activeMicrogame, settings, adventurePaused } = state;

  const renderedMicrogame = useMemo(() => {
    if (!activeMicrogame) return null;
    const sharedProps = {
      definition: activeMicrogame.definition,
      settings,
      onComplete: (payload: GameCompletionPayload) => completeMicrogame(payload),
      onAbort: () => abortMicrogame("Exited microgame"),
    } as const;

    switch (activeMicrogame.definition.type) {
      case "rhythm":
        return <RhythmGame {...sharedProps} />;
      case "logic":
        return <LogicPuzzle {...sharedProps} />;
      case "memory":
        return <MemoryMatch {...sharedProps} />;
      case "focus":
        return <FocusTiming {...sharedProps} />;
      default:
        return null;
    }
  }, [activeMicrogame, settings, completeMicrogame, abortMicrogame]);

  const open = Boolean(activeMicrogame);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen && state.activeMicrogame) {
      abortMicrogame("Dialog closed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-5xl border-primary/40 bg-slate-950/95 text-foreground">
        {activeMicrogame && (
          <div className="space-y-6">
            <DialogHeader className="space-y-2">
              <DialogTitle className="font-pixel text-2xl text-primary">
                {activeMicrogame.definition.name}
              </DialogTitle>
              <DialogDescription className="flex flex-col gap-1 text-xs font-retro text-muted-foreground">
                <span>{activeMicrogame.definition.subtitle}</span>
                <span>
                  Triggered from {activeMicrogame.triggerSource} · Estimated {activeMicrogame.definition.durationSeconds}
                  s challenge
                </span>
              </DialogDescription>
              <div className="flex flex-wrap gap-2">
                <Badge className={`border ${difficultyVariant[activeMicrogame.definition.difficulty]}`}>
                  {activeMicrogame.definition.difficulty.toUpperCase()} difficulty
                </Badge>
                <Badge variant="outline">{activeMicrogame.definition.type.toUpperCase()} challenge</Badge>
                {adventurePaused && (
                  <Badge variant="secondary">Adventure paused during microgame</Badge>
                )}
              </div>
            </DialogHeader>

            <Separator className="bg-primary/40" />

            {renderedMicrogame}

            <Separator className="bg-primary/40" />

            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-primary/20 bg-primary/10 p-4">
                <h3 className="font-pixel text-sm text-primary">Reward Preview</h3>
                <p className="mt-2 text-xs font-retro text-primary/90">
                  {rewardSummary(activeMicrogame.definition)}
                </p>
                {activeMicrogame.definition.reward.buff && (
                  <p className="mt-2 text-[11px] font-retro text-primary/70">
                    Buff duration: {activeMicrogame.definition.reward.buff.duration}
                  </p>
                )}
              </div>
              <div className="rounded-lg border border-muted/20 bg-muted/10 p-4">
                <h3 className="font-pixel text-sm text-muted-foreground">Accessibility Notes</h3>
                <ul className="mt-2 space-y-1 text-[11px] font-retro text-muted-foreground">
                  {activeMicrogame.definition.accessibilityNotes.map((note) => (
                    <li key={note}>• {note}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
