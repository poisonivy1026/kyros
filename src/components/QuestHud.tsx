import React, { useMemo, useState } from "react";
import { useQuest } from "@/context/QuestProvider";
import type { QuestInstance, QuestObjectiveInstance } from "@/types/quest";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  Compass,
  Lock,
  Play,
  RefreshCcw,
  Sparkles,
  Sun,
  Target,
  Trophy,
} from "lucide-react";

const questTypeBadge = (type: QuestInstance["type"]) => {
  switch (type) {
    case "main":
      return {
        icon: <Target className="mr-1" size={14} />,
        label: "Main",
        variant: "default" as const,
      };
    case "side":
      return {
        icon: <Compass className="mr-1" size={14} />,
        label: "Side",
        variant: "secondary" as const,
      };
    case "daily":
      return {
        icon: <Sun className="mr-1" size={14} />,
        label: "Daily",
        variant: "outline" as const,
      };
    default:
      return {
        icon: null,
        label: type,
        variant: "default" as const,
      };
  }
};

const QuestHud: React.FC = () => {
  const {
    level,
    xpIntoLevel,
    xpForCurrentLevel,
    activeQuests,
    completedQuests,
    lockedQuests,
    achievements,
    unlockedDowntime,
    unlockedItems,
    completedQuestIds,
    recordEvent,
    launchObjectiveMicrogame,
    startQuest,
    resetDailyQuests,
  } = useQuest();

  const [logOpen, setLogOpen] = useState(false);

  const xpPercent = xpForCurrentLevel ? Math.min(100, (xpIntoLevel / xpForCurrentLevel) * 100) : 0;

  const prioritizedObjectives = useMemo(
    () =>
      activeQuests
        .flatMap((quest) =>
          quest.objectives
            .filter((objective) => !objective.completed)
            .map((objective) => ({ quest, objective })),
        )
        .slice(0, 3),
    [activeQuests],
  );

  const questTitleLookup = useMemo(() => {
    const map = new Map<string, string>();
    [...activeQuests, ...lockedQuests, ...completedQuests].forEach((quest) => {
      map.set(quest.id, quest.title);
    });
    return (id: string) => map.get(id) ?? id;
  }, [activeQuests, lockedQuests, completedQuests]);

  const renderObjectiveActions = (questId: string, objective: QuestObjectiveInstance) => {
    if (objective.completed) {
      return (
        <Badge variant="secondary" className="font-retro text-[10px]">
          Completed
        </Badge>
      );
    }

    if (objective.microgame) {
      return (
        <Button
          size="sm"
          variant="secondary"
          className="font-retro text-xs"
          onClick={() => launchObjectiveMicrogame(questId, objective.id)}
        >
          <Play size={14} />
          Launch
        </Button>
      );
    }

    if (objective.manualTriggerLabel) {
      return (
        <Button
          size="sm"
          variant="outline"
          className="font-retro text-xs"
          onClick={() => recordEvent(objective.eventId, 1)}
        >
          {objective.manualTriggerLabel}
        </Button>
      );
    }

    return null;
  };

  const renderQuestCard = (quest: QuestInstance) => {
    const badge = questTypeBadge(quest.type);

    return (
      <Card key={quest.id} className="card-pixel">
        <CardHeader className="pb-3 flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="font-pixel text-sm text-primary">{quest.title}</CardTitle>
            <p className="font-retro text-xs text-muted-foreground mt-1">{quest.summary}</p>
          </div>
          <Badge variant={badge.variant} className="font-retro text-[10px] flex items-center">
            {badge.icon}
            {badge.label}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {quest.objectives.map((objective) => {
            const progressPercent = Math.min(100, (objective.progress / objective.target) * 100);

            return (
              <div key={objective.id} className="rounded-lg border border-primary/20 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-retro text-xs text-primary">{objective.label}</p>
                    {objective.description ? (
                      <p className="font-retro text-[11px] text-muted-foreground">{objective.description}</p>
                    ) : null}
                  </div>
                  <span className="font-pixel text-[10px] text-accent">
                    {objective.progress}/{objective.target}
                  </span>
                </div>
                <Progress value={progressPercent} className="h-2" />
                <div className="flex flex-wrap items-center gap-2">
                  {renderObjectiveActions(quest.id, objective)}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      <div className="fixed right-4 top-4 z-40 w-full max-w-sm">
        <Card className="card-pixel shadow-lg">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="font-pixel text-sm text-primary">Quest Tracker</CardTitle>
              <Badge variant="secondary" className="font-retro text-[11px]">
                <Sparkles size={12} className="mr-1" />
                Lv {level}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-[11px] font-retro text-muted-foreground">
                <span>XP progress</span>
                <span>
                  {Math.round(xpIntoLevel)}/{xpForCurrentLevel}
                </span>
              </div>
              <Progress value={xpPercent} className="h-2 mt-1" />
            </div>

            <div className="space-y-2">
              <p className="font-retro text-xs text-muted-foreground">Active objectives</p>
              {prioritizedObjectives.length === 0 ? (
                <p className="font-retro text-xs text-accent">All quests are up to date!</p>
              ) : (
                prioritizedObjectives.map(({ quest, objective }) => {
                  const progressPercent = Math.min(100, (objective.progress / objective.target) * 100);

                  return (
                    <div key={`${quest.id}-${objective.id}`} className="rounded-lg border border-primary/30 p-2">
                      <div className="flex items-center justify-between text-[11px] font-retro">
                        <span className="truncate pr-2 text-primary">{objective.label}</span>
                        <span className="text-accent">
                          {objective.progress}/{objective.target}
                        </span>
                      </div>
                      <Progress value={progressPercent} className="h-1.5 mt-2" />
                      <div className="mt-2 flex gap-2">
                        {renderObjectiveActions(quest.id, objective)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <Button variant="pixel" size="sm" className="w-full" onClick={() => setLogOpen(true)}>
              Open quest log
            </Button>
          </CardContent>
        </Card>
      </div>

      <Sheet open={logOpen} onOpenChange={setLogOpen}>
        <SheetContent className="sm:max-w-3xl">
          <SheetHeader>
            <SheetTitle className="font-pixel text-2xl text-primary">Quest Log</SheetTitle>
            <SheetDescription className="font-retro text-sm text-muted-foreground">
              Track your main journeys, side quests, and daily tasks. Complete objectives to earn XP and unlock downtime perks.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="font-retro text-[11px]">
                Active: {activeQuests.length}
              </Badge>
              <Badge variant="outline" className="font-retro text-[11px]">
                Completed: {completedQuests.length}
              </Badge>
              <Badge variant="outline" className="font-retro text-[11px]">
                Locked: {lockedQuests.length}
              </Badge>
            </div>
            <Button variant="ghost" size="sm" className="font-retro text-xs" onClick={resetDailyQuests}>
              <RefreshCcw size={14} className="mr-1" />
              Reset daily quests
            </Button>
          </div>

          <ScrollArea className="mt-6 h-[60vh] pr-4">
            <div className="space-y-8">
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Target size={16} className="text-primary" />
                  <h3 className="font-pixel text-lg text-primary">Active quests</h3>
                </div>
                {activeQuests.length === 0 ? (
                  <p className="font-retro text-sm text-muted-foreground">No active quests. Activate a locked quest to get started.</p>
                ) : (
                  activeQuests.map(renderQuestCard)
                )}
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Trophy size={16} className="text-secondary" />
                  <h3 className="font-pixel text-lg text-secondary">Completed quests</h3>
                </div>
                {completedQuests.length === 0 ? (
                  <p className="font-retro text-sm text-muted-foreground">Complete quests to see them archived here.</p>
                ) : (
                  <div className="grid gap-3">
                    {completedQuests.map((quest) => (
                      <Card key={quest.id} className="card-pixel border-secondary/30">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <h4 className="font-pixel text-sm text-secondary">{quest.title}</h4>
                              <p className="font-retro text-xs text-muted-foreground">Rewarded {quest.reward.xp} XP</p>
                            </div>
                            <Badge variant="secondary" className="font-retro text-[10px]">
                              {quest.type === "daily" ? "Daily" : "Complete"}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Lock size={16} className="text-muted-foreground" />
                  <h3 className="font-pixel text-lg text-muted-foreground">Locked quests</h3>
                </div>
                {lockedQuests.length === 0 ? (
                  <p className="font-retro text-sm text-muted-foreground">All quests unlocked! Keep exploring.</p>
                ) : (
                  <div className="grid gap-3">
                    {lockedQuests.map((quest) => {
                      const badge = questTypeBadge(quest.type);
                      const prerequisites = quest.prerequisites ?? [];
                      const prerequisitesMet = prerequisites.length === 0 || prerequisites.every((id) => completedQuestIds.includes(id));

                      return (
                        <Card key={quest.id} className="card-pixel border-dashed border-primary/30">
                          <CardContent className="p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-pixel text-sm text-primary">{quest.title}</h4>
                                <p className="font-retro text-xs text-muted-foreground">{quest.summary}</p>
                              </div>
                              <Badge variant={badge.variant} className="font-retro text-[10px] flex items-center">
                                {badge.icon}
                                {badge.label}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {prerequisites.length === 0 ? (
                                <Badge variant="outline" className="font-retro text-[10px]">
                                  No prerequisites
                                </Badge>
                              ) : (
                                <p className="font-retro text-[11px] text-muted-foreground">
                                  Requires: {prerequisites.map((id) => questTitleLookup(id)).join(', ')}
                                </p>
                              )}
                            </div>
                            <Button
                              size="sm"
                              variant="secondary"
                              className="font-retro text-xs"
                              disabled={!prerequisitesMet}
                              onClick={() => startQuest(quest.id)}
                            >
                              Unlock quest
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Trophy size={16} className="text-accent" />
                  <h3 className="font-pixel text-lg text-accent">Achievements</h3>
                </div>
                {achievements.length === 0 ? (
                  <p className="font-retro text-sm text-muted-foreground">No achievements configured yet.</p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {achievements.map((achievement) => {
                      const progressPercent = Math.min(100, (achievement.progress / achievement.threshold) * 100);

                      return (
                        <Card
                          key={achievement.id}
                          className={cn(
                            "card-pixel",
                            achievement.unlocked ? "border-accent shadow-glow" : "border-muted",
                          )}
                        >
                          <CardContent className="p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-pixel text-sm text-primary">{achievement.title}</h4>
                              <Badge variant={achievement.unlocked ? "secondary" : "outline"} className="font-retro text-[10px]">
                                {achievement.unlocked ? "Unlocked" : "Locked"}
                              </Badge>
                            </div>
                            <p className="font-retro text-xs text-muted-foreground">{achievement.description}</p>
                            <Progress value={progressPercent} className="h-2" />
                            <p className="font-retro text-[11px] text-muted-foreground">
                              {achievement.progress}/{achievement.threshold} · Reward: {achievement.xpReward ?? 0} XP
                            </p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-primary" />
                  <h3 className="font-pixel text-lg text-primary">Downtime unlocks</h3>
                </div>
                {unlockedDowntime.length === 0 ? (
                  <p className="font-retro text-sm text-muted-foreground">Complete quests to unlock special downtime activities.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {unlockedDowntime.map((unlock) => (
                      <Badge key={unlock} variant="secondary" className="font-retro text-[11px]">
                        {unlock}
                      </Badge>
                    ))}
                  </div>
                )}

                {unlockedItems.length ? (
                  <div className="space-y-2">
                    <h4 className="font-retro text-xs text-muted-foreground">Items unlocked</h4>
                    <div className="flex flex-wrap gap-2">
                      {unlockedItems.map((item) => (
                        <Badge key={item} variant="outline" className="font-retro text-[11px]">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </>
  );
};

export { QuestHud };
