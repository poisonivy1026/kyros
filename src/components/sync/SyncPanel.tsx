import React from "react";
import { RefreshCcw, Clock, Mountain, CloudFog, Sparkles, ShieldAlert } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSync } from "@/store/syncStore";
import { formatDateTime, toRelativeTime } from "@/lib/date";

const formatIntervalLabel = (interval: number) => {
  if (!interval) return "Auto-sync disabled";
  const minutes = Math.round(interval / 60_000);
  if (minutes < 1) {
    return `Auto-sync every ${Math.round(interval / 1000)}s`;
  }
  return `Auto-sync every ${minutes} min`;
};

export const SyncPanel: React.FC = () => {
  const {
    syncing,
    lastSyncAt,
    syncError,
    usingMockData,
    syncLog,
    upcomingGoals,
    world,
    mood,
    autoSyncInterval,
    syncProgress,
  } = useSync();

  const handleManualSync = React.useCallback(() => {
    syncProgress();
  }, [syncProgress]);

  const logicBridgeCleared = world.obstacles.find((obstacle) => obstacle.id === "logic-bridge")?.cleared;
  const focusFogCleared = world.obstacles.find((obstacle) => obstacle.id === "focus-fog")?.cleared;
  const moodDragonSoothes = world.bosses.find((boss) => boss.id === "mood-dragon")?.defeated;

  return (
    <Card className="card-pixel overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="font-pixel text-sm">Real-World Sync</CardTitle>
            <p className="text-xs font-retro text-muted-foreground">
              {lastSyncAt ? `Last sync ${toRelativeTime(lastSyncAt)}` : "No sync yet"}
            </p>
          </div>
          <Button onClick={handleManualSync} size="sm" disabled={syncing} variant="outline" className="font-retro text-xs">
            <RefreshCcw className={`mr-2 h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing" : "Sync now"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={logicBridgeCleared ? "default" : "secondary"} className={`font-retro text-[10px] ${logicBridgeCleared ? "shadow-glow animate-pulse" : ""}`}>
            <Mountain className="mr-1 h-3 w-3" />
            {logicBridgeCleared ? "Bridge restored" : "Bridge repairing"}
          </Badge>
          <Badge variant={focusFogCleared ? "default" : "secondary"} className={`font-retro text-[10px] ${focusFogCleared ? "shadow-glow animate-pulse" : ""}`}>
            <CloudFog className="mr-1 h-3 w-3" />
            {focusFogCleared ? "Fog cleared" : "Fog lingering"}
          </Badge>
          <Badge variant={moodDragonSoothes ? "default" : "secondary"} className={`font-retro text-[10px] ${moodDragonSoothes ? "shadow-glow animate-pulse" : ""}`}>
            <Sparkles className="mr-1 h-3 w-3" />
            {moodDragonSoothes ? "Mood dragon soothed" : "Mood dragon waiting"}
          </Badge>
          <Badge variant="outline" className="font-retro text-[10px]">
            <Clock className="mr-1 h-3 w-3" />
            {formatIntervalLabel(autoSyncInterval)}
          </Badge>
        </div>

        {syncError && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-destructive">
            <ShieldAlert className="mt-0.5 h-4 w-4" />
            <div>
              <p className="font-pixel text-xs uppercase">Sync warning</p>
              <p className="text-xs font-retro">{syncError}</p>
            </div>
          </div>
        )}

        {usingMockData && !syncError && (
          <p className="text-xs font-retro text-muted-foreground">
            Using mock sync data while the live API is offline.
          </p>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-xs uppercase text-muted-foreground">Upcoming IRL goals</span>
            <span className="text-xs font-retro text-muted-foreground">
              {lastSyncAt ? `Synced ${formatDateTime(lastSyncAt)}` : ""}
            </span>
          </div>
          <ScrollArea className="h-24 rounded-md border border-border/40 bg-muted/20 p-2">
            {upcomingGoals.length ? (
              <div className="space-y-2">
                {upcomingGoals.map((goal) => (
                  <div key={goal.id} className="rounded border border-border/30 bg-background/80 p-2 shadow-sm transition hover:border-primary/40">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-pixel text-[11px] text-primary">{goal.title}</p>
                      <Badge variant="secondary" className="font-retro text-[10px]">
                        {goal.category}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] font-retro text-muted-foreground">{goal.description}</p>
                    <div className="mt-1 flex items-center justify-between text-[10px] font-retro text-accent">
                      <span>{goal.targetValue ?? ""}</span>
                      <span>{toRelativeTime(goal.dueDate)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-retro text-muted-foreground">
                No upcoming goals detected.
              </div>
            )}
          </ScrollArea>
        </div>

        <Separator className="border-dashed" />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-xs uppercase text-muted-foreground">Recent sync log</span>
            <span className="text-[10px] font-retro text-muted-foreground">{mood.streak} day mood streak</span>
          </div>
          <ScrollArea className="h-28 rounded-md border border-border/40 bg-background/60 p-2">
            {syncLog.length ? (
              <div className="space-y-2">
                {syncLog.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="rounded border border-border/40 bg-muted/30 p-2">
                    <div className="flex items-center justify-between text-[10px] font-retro text-muted-foreground">
                      <span>{toRelativeTime(entry.timestamp)}</span>
                      <Badge variant={entry.source === "api" ? "outline" : "secondary"} className="font-retro text-[9px]">
                        {entry.source === "api" ? "live" : "mock"}
                      </Badge>
                    </div>
                    <p className="mt-1 font-pixel text-xs text-primary">{entry.title}</p>
                    <ul className="mt-1 space-y-0.5">
                      {entry.effects.map((effect, index) => (
                        <li key={`${entry.id}-effect-${index}`} className="text-[11px] font-retro text-muted-foreground">
                          • {effect}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-retro text-muted-foreground">
                IRL sync history will appear here.
              </div>
            )}
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
};
