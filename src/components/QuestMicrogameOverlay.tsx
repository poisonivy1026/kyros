import React, { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MicrogameResult, MicrogameSession } from "@/types/quest";

interface QuestMicrogameOverlayProps {
  session: MicrogameSession | null;
  onResolve: (result: MicrogameResult) => void;
  onClose: () => void;
}

export const QuestMicrogameOverlay: React.FC<QuestMicrogameOverlayProps> = ({
  session,
  onResolve,
  onClose,
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isRunning, setIsRunning] = useState(false);
  const [focusComplete, setFocusComplete] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    if (!session) {
      setTimeLeft(0);
      setIsRunning(false);
      setFocusComplete(false);
      setSelectedOption(null);
      setQuizFeedback(null);
      return;
    }

    if (session.config.type === "focus-timer") {
      setTimeLeft(session.config.durationSeconds);
      setIsRunning(false);
      setFocusComplete(false);
    } else {
      setTimeLeft(0);
      setIsRunning(false);
      setFocusComplete(false);
      setSelectedOption(null);
      setQuizFeedback(null);
    }

    if (session.config.type === "knowledge-quiz") {
      setSelectedOption(null);
      setQuizFeedback(null);
    }
  }, [session]);

  useEffect(() => {
    if (!session || session.config.type !== "focus-timer") {
      return;
    }

    if (!isRunning) {
      return;
    }

    if (timeLeft <= 0) {
      setIsRunning(false);
      setFocusComplete(true);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [session, isRunning, timeLeft]);

  const quizConfig = session && session.config.type === "knowledge-quiz" ? session.config : null;
  const focusConfig = session && session.config.type === "focus-timer" ? session.config : null;

  const quizCorrectOptionId = useMemo(() => {
    if (!quizConfig) {
      return null;
    }
    return quizConfig.options.find((option) => option.correct)?.id ?? null;
  }, [quizConfig]);

  const handleOptionSelect = (optionId: string) => {
    if (!quizConfig) {
      return;
    }

    const isCorrect = quizConfig.options.find((option) => option.id === optionId)?.correct ?? false;
    setSelectedOption(optionId);
    setQuizFeedback(isCorrect ? "success" : "error");
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const renderFocusTimer = () => {
    if (!focusConfig) {
      return null;
    }

    const duration = focusConfig.durationSeconds;
    const progress = duration > 0 ? ((duration - timeLeft) / duration) * 100 : 0;

    return (
      <div className="space-y-4">
        {focusConfig.description ? (
          <p className="font-retro text-sm text-muted-foreground">{focusConfig.description}</p>
        ) : null}

        <div className="flex items-center justify-center gap-2 font-retro text-sm">
          <Badge variant="secondary">Focus Sprint</Badge>
          <span>{duration}-second timer</span>
        </div>

        <div className="text-center">
          <div className="font-pixel text-4xl text-primary">{timeLeft}s</div>
          <Progress value={Math.min(100, Math.max(0, progress))} className="h-2 mt-3" />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          {!isRunning && !focusComplete ? (
            <Button className="flex-1" variant="gaming" onClick={() => setIsRunning(true)}>
              Start sprint
            </Button>
          ) : null}

          {focusComplete ? (
            <Button className="flex-1" variant="default" onClick={() => onResolve("success") }>
              Claim focus reward
            </Button>
          ) : null}

          <Button className="flex-1" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </div>

        {focusComplete ? (
          <p className="text-center text-xs font-retro text-accent">
            Great focus! Claim the reward to advance the quest.
          </p>
        ) : null}
      </div>
    );
  };

  const renderQuiz = () => {
    if (!quizConfig) {
      return null;
    }

    return (
      <div className="space-y-4">
        {quizConfig.description ? (
          <p className="font-retro text-sm text-muted-foreground">{quizConfig.description}</p>
        ) : null}

        <div className="space-y-2">
          <h4 className="font-pixel text-base text-primary">{quizConfig.question}</h4>
          <div className="grid gap-2">
            {quizConfig.options.map((option) => {
              const isSelected = selectedOption === option.id;
              const isCorrect = option.correct ?? false;
              const highlightCorrect = quizFeedback === "success" && option.id === quizCorrectOptionId;
              const highlightIncorrect =
                quizFeedback === "error" && isSelected && !isCorrect;

              return (
                <Button
                  key={option.id}
                  variant="outline"
                  className={cn(
                    "justify-start font-retro text-sm border-primary/40",
                    highlightCorrect && "bg-primary text-primary-foreground",
                    highlightIncorrect && "border-destructive text-destructive",
                    isSelected && !highlightCorrect && !highlightIncorrect && "bg-secondary/40",
                  )}
                  onClick={() => handleOptionSelect(option.id)}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </div>

        {quizFeedback === "success" ? (
          <div className="space-y-2">
            <p className="font-retro text-xs text-accent">Correct! Claim your reward to continue the quest.</p>
            <Button variant="default" onClick={() => onResolve("success")}>
              Claim reward
            </Button>
          </div>
        ) : null}

        {quizFeedback === "error" ? (
          <p className="font-retro text-xs text-destructive">
            Not quite. Try a different option!
          </p>
        ) : null}

        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={Boolean(session)} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        {session ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-pixel text-lg">{session.config.title}</DialogTitle>
              <DialogDescription className="font-retro text-xs text-muted-foreground">
                Linked quest: {session.questTitle} · Objective: {session.objectiveLabel}
              </DialogDescription>
            </DialogHeader>

            {session.config.type === "focus-timer" ? renderFocusTimer() : null}
            {session.config.type === "knowledge-quiz" ? renderQuiz() : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
