import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MicrogameComponentProps } from "./types";

type MemoryCard = {
  id: string;
  glyph: string;
  label: string;
};

const baseGlyphs = [
  { glyph: "⌘", label: "Harmony Glyph" },
  { glyph: "✶", label: "Starlight Sigil" },
  { glyph: "◈", label: "Focus Prism" },
  { glyph: "☉", label: "Solar Rune" },
  { glyph: "☽", label: "Lunar Glyph" },
];

const shuffle = <T,>(input: T[]): T[] => {
  const array = [...input];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

export const MemoryMatch: React.FC<MicrogameComponentProps> = ({
  definition,
  settings,
  onComplete,
  onAbort,
}) => {
  const pairCount = settings.reducedMotion ? 3 : 4;
  const cards = useMemo(() => {
    const selected = baseGlyphs.slice(0, pairCount);
    const duplicated: MemoryCard[] = selected.flatMap((entry, index) => [
      { id: `${entry.glyph}-${index}-a`, glyph: entry.glyph, label: entry.label },
      { id: `${entry.glyph}-${index}-b`, glyph: entry.glyph, label: entry.label },
    ]);
    return shuffle(duplicated);
  }, [pairCount]);

  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [feedback, setFeedback] = useState("Flip two glyphs to find matching runes.");
  const startTimeRef = useRef(Date.now());

  const cardLookup = useMemo(() => {
    const map = new Map<string, MemoryCard>();
    cards.forEach((card) => map.set(card.id, card));
    return map;
  }, [cards]);

  const handleFlip = (cardId: string) => {
    if (flippedIds.length === 2 || flippedIds.includes(cardId) || matchedIds.includes(cardId)) {
      return;
    }

    setFlippedIds((prev) => {
      const next = [...prev, cardId];
      if (next.length === 2) {
        setMoves((prevMoves) => prevMoves + 1);
      }
      return next;
    });
  };

  useEffect(() => {
    if (flippedIds.length < 2) {
      return;
    }

    const [firstId, secondId] = flippedIds;
    const firstCard = cardLookup.get(firstId);
    const secondCard = cardLookup.get(secondId);

    if (!firstCard || !secondCard) {
      setFlippedIds([]);
      return;
    }

    const match = firstCard.glyph === secondCard.glyph;
    const timer = window.setTimeout(() => {
      if (match) {
        setMatchedIds((prev) => [...prev, firstId, secondId]);
        setFeedback(`Nice! ${firstCard.label} restored.`);
      } else {
        setFeedback("Those glyphs hum at different frequencies.");
        setMistakes((prev) => prev + 1);
      }
      setFlippedIds([]);
    }, match ? 220 : settings.reducedMotion ? 300 : 520);

    return () => window.clearTimeout(timer);
  }, [flippedIds, cardLookup, settings.reducedMotion]);

  useEffect(() => {
    if (hasCompleted) return;
    if (matchedIds.length === cards.length && cards.length > 0) {
      setHasCompleted(true);
      const totalTime = Math.max(2_500, Date.now() - startTimeRef.current);
      const efficiency = Math.max(0.3, cards.length / (moves * 2 || 1));
      const accuracyPenalty = Math.max(0, 1 - mistakes * 0.15);
      const score = Math.min(1, (efficiency + accuracyPenalty) / 2);
      const notes = `Matched ${cards.length / 2} rune pairs with ${mistakes} mismatches.`;

      onComplete({
        success: true,
        score,
        durationMs: totalTime,
        notes,
      });
    }
  }, [matchedIds, cards.length, moves, mistakes, onComplete, hasCompleted]);

  const abort = () => {
    onAbort?.();
  };

  const revealCard = (cardId: string) => flippedIds.includes(cardId) || matchedIds.includes(cardId);

  return (
    <Card className="card-pixel bg-slate-950/80 border-accent/40">
      <CardHeader>
        <CardTitle className="font-pixel text-lg text-accent">
          {definition.name}
        </CardTitle>
        <p className="text-xs font-retro text-muted-foreground">
          {definition.subtitle}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm font-retro text-accent">{feedback}</p>
        <div
          className={cn(
            "grid gap-3",
            pairCount <= 3 ? "grid-cols-3 sm:grid-cols-3" : "grid-cols-4 sm:grid-cols-4"
          )}
        >
          {cards.map((card) => {
            const revealed = revealCard(card.id);
            return (
              <button
                key={card.id}
                className={cn(
                  "relative flex h-20 items-center justify-center rounded-lg border text-2xl font-pixel",
                  settings.reducedMotion ? "transition-none" : "transition-transform duration-300",
                  revealed ? "border-accent bg-accent/20 text-accent" : "border-accent/30 bg-slate-900",
                  !revealed && !settings.reducedMotion ? "hover:-translate-y-1" : undefined
                )}
                onClick={() => handleFlip(card.id)}
                aria-pressed={revealed}
                aria-label={`Rune card ${card.label}`}
                disabled={revealed}
              >
                <span aria-hidden="true">{revealed ? card.glyph : "?"}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-between gap-2 text-xs font-retro text-muted-foreground">
          <span>Moves: {moves}</span>
          <span>Mismatches: {mistakes}</span>
        </div>

        <div className="space-y-2 text-xs font-retro text-muted-foreground">
          <p>
            {settings.alternateInput === "keyboard"
              ? "Use tab and space/enter to flip cards."
              : "Tap or click cards to reveal matching glyphs."}
          </p>
          {settings.reducedMotion && (
            <p>Reduced motion enabled—cards reveal instantly for comfort.</p>
          )}
        </div>

        <Button variant="secondary" onClick={abort} size="sm">
          Pause / Exit
        </Button>
      </CardContent>
    </Card>
  );
};
