import React from "react";
import { Map, Lock, Unlock, Swords, Footprints, Sparkles } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useSync } from "@/store/syncStore";
import { toRelativeTime } from "@/lib/date";

export const DesktopWorld: React.FC = () => {
  const { world, inventory } = useSync();

  return (
    <Card className="card-pixel h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Map className="h-5 w-5 text-primary" />
          <CardTitle className="font-pixel text-base">Desktop World</CardTitle>
        </div>
        <p className="text-xs font-retro text-muted-foreground">
          Sync victories reshape the world map instantly.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-pixel text-xs uppercase text-muted-foreground">Obstacles</h3>
          <div className="mt-2 grid gap-2">
            {world.obstacles.map((obstacle) => (
              <div
                key={obstacle.id}
                className={`flex items-start justify-between rounded-lg border border-border/40 bg-background/60 p-3 transition ${
                  obstacle.cleared ? "shadow-glow" : ""
                }`}
              >
                <div>
                  <p className="font-pixel text-sm text-primary">{obstacle.name}</p>
                  <p className="mt-1 text-xs font-retro text-muted-foreground">{obstacle.description}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge
                    variant={obstacle.cleared ? "default" : "secondary"}
                    className={`font-retro text-[10px] uppercase ${
                      obstacle.cleared ? "animate-pulse" : ""
                    }`}
                  >
                    {obstacle.cleared ? (
                      <>
                        <Unlock className="mr-1 h-3 w-3" /> Cleared
                      </>
                    ) : (
                      <>
                        <Lock className="mr-1 h-3 w-3" /> Locked
                      </>
                    )}
                  </Badge>
                  {obstacle.clearedAt && (
                    <span className="text-[10px] font-retro text-muted-foreground">
                      {toRelativeTime(obstacle.clearedAt)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator className="border-dashed" />

        <div>
          <h3 className="font-pixel text-xs uppercase text-muted-foreground">Bosses</h3>
          <div className="mt-2 space-y-2">
            {world.bosses.map((boss) => (
              <div
                key={boss.id}
                className={`flex items-start justify-between rounded-lg border border-border/40 bg-background/60 p-3 transition ${
                  boss.defeated ? "shadow-glow" : ""
                }`}
              >
                <div>
                  <p className="font-pixel text-sm text-primary">{boss.name}</p>
                  <p className="mt-1 text-xs font-retro text-muted-foreground">{boss.description}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge
                    variant={boss.defeated ? "default" : "secondary"}
                    className={`font-retro text-[10px] uppercase ${boss.defeated ? "animate-pulse" : ""}`}
                  >
                    {boss.defeated ? (
                      <>
                        <Sparkles className="mr-1 h-3 w-3" /> Calmed
                      </>
                    ) : (
                      <>
                        <Swords className="mr-1 h-3 w-3" /> Awaiting
                      </>
                    )}
                  </Badge>
                  {boss.defeatedAt && (
                    <span className="text-[10px] font-retro text-muted-foreground">
                      {toRelativeTime(boss.defeatedAt)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator className="border-dashed" />

        <div>
          <h3 className="font-pixel text-xs uppercase text-muted-foreground">Unlocked paths</h3>
          {world.unlockedPaths.length ? (
            <ul className="mt-2 space-y-1">
              {world.unlockedPaths.map((path) => (
                <li
                  key={path}
                  className="flex items-center gap-2 rounded border border-border/40 bg-muted/30 px-3 py-2 text-xs font-retro text-primary shadow-sm"
                >
                  <Footprints className="h-3 w-3 text-accent" />
                  {path}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs font-retro text-muted-foreground">
              Sync real-world wins to unlock shortcuts on the world map.
            </p>
          )}
        </div>

        <Separator className="border-dashed" />

        <div>
          <h3 className="font-pixel text-xs uppercase text-muted-foreground">Inventory unlocks</h3>
          {inventory.length ? (
            <ul className="mt-2 grid grid-cols-1 gap-2">
              {inventory.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 rounded border border-border/40 bg-muted/30 px-3 py-2 text-xs font-retro text-primary shadow-sm"
                >
                  <Sparkles className="h-3 w-3 text-secondary" />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs font-retro text-muted-foreground">
              Complete IRL objectives to earn special items.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
