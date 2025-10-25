import React, { useMemo } from "react";
import { Gamepad2, Flag, Lock, Unlock } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useSync } from "@/store/syncStore";
import { toRelativeTime } from "@/lib/date";

export const PlatformerScene: React.FC = () => {
  const { world, quests, mood } = useSync();

  const questMap = useMemo(() => {
    const entries = quests.map((quest) => [quest.id, quest]);
    return Object.fromEntries(entries) as Record<string, (typeof quests)[number]>;
  }, [quests]);

  const logicBridge = world.obstacles.find((obstacle) => obstacle.id === "logic-bridge");
  const focusFog = world.obstacles.find((obstacle) => obstacle.id === "focus-fog");
  const moodDragon = world.bosses.find((boss) => boss.id === "mood-dragon");

  const stages = [
    {
      id: "logic-bridge",
      title: "Logic Bridge Run",
      description: "Unlocks after strong math performance.",
      quest: questMap["quest-logic-bridge"],
      unlocked: Boolean(logicBridge?.cleared),
      lastUpdated: logicBridge?.clearedAt ?? questMap["quest-logic-bridge"]?.lastUpdated,
    },
    {
      id: "focus-forest",
      title: "Focus Forest Glide",
      description: "Clears when deep work sessions banish the fog.",
      quest: questMap["quest-focus-fog"],
      unlocked: Boolean(focusFog?.cleared),
      lastUpdated: focusFog?.clearedAt ?? questMap["quest-focus-fog"]?.lastUpdated,
    },
    {
      id: "mood-dragon",
      title: "Mood Dragon Summit",
      description: "Appeases with sustained wellness streaks.",
      quest: questMap["quest-mood-dragon"],
      unlocked: Boolean(moodDragon?.defeated),
      lastUpdated: moodDragon?.defeatedAt ?? questMap["quest-mood-dragon"]?.lastUpdated,
    },
  ];

  return (
    <Card className="card-pixel">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-5 w-5 text-primary" />
          <CardTitle className="font-pixel text-base">Platformer Paths</CardTitle>
        </div>
        <p className="text-xs font-retro text-muted-foreground">
          Watch new routes unlock as IRL wins roll in.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {stages.map((stage) => {
          const unlocked = stage.unlocked;
          const lastTouched = stage.lastUpdated ?? stage.quest?.lastUpdated;

          return (
            <div key={stage.id} className="rounded-lg border border-border/40 bg-background/60 p-3 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-pixel text-sm text-primary">{stage.title}</p>
                  <p className="mt-1 text-xs font-retro text-muted-foreground">
                    {stage.description}
                  </p>
                </div>
                <Badge
                  variant={unlocked ? "default" : "secondary"}
                  className={`font-retro text-[10px] uppercase ${unlocked ? "animate-pulse" : ""}`}
                >
                  {unlocked ? (
                    <>
                      <Unlock className="mr-1 h-3 w-3" /> Open
                    </>
                  ) : (
                    <>
                      <Lock className="mr-1 h-3 w-3" /> Locked
                    </>
                  )}
                </Badge>
              </div>

              {stage.quest && (
                <div className="mt-3">
                  <Progress value={stage.quest.progress} className="h-2" />
                  <div className="mt-1 flex justify-between text-[10px] font-retro text-muted-foreground">
                    <span>{stage.quest.progress}% complete</span>
                    {stage.quest.lastUpdated && <span>{toRelativeTime(stage.quest.lastUpdated)}</span>}
                  </div>
                </div>
              )}

              {lastTouched && (
                <p className="mt-2 text-[10px] font-retro text-accent">
                  Last updated {toRelativeTime(lastTouched)}
                </p>
              )}
            </div>
          );
        })}

        <div className="rounded-lg border border-border/40 bg-muted/30 p-3 text-xs font-retro text-muted-foreground">
          <div className="flex items-center gap-2 font-pixel text-xs text-primary">
            <Flag className="h-4 w-4" /> Current aura
          </div>
          <p className="mt-1">
            Mood streak: {mood.streak} day{mood.streak === 1 ? "" : "s"} • Aura status: {mood.status}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
