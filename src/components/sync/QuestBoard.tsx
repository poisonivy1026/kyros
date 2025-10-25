import React from "react";
import { ListChecks, Target } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useSync } from "@/store/syncStore";
import { toRelativeTime } from "@/lib/date";

const statusVariant = (status: string) => {
  switch (status) {
    case "completed":
      return "default" as const;
    case "in-progress":
      return "secondary" as const;
    default:
      return "outline" as const;
  }
};

const statusLabel = (status: string) => {
  switch (status) {
    case "completed":
      return "Completed";
    case "in-progress":
      return "In progress";
    default:
      return "Pending";
  }
};

export const QuestBoard: React.FC = () => {
  const { quests } = useSync();

  return (
    <Card className="card-pixel">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="font-pixel text-base flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-primary" />
            Quest Board
          </CardTitle>
          <Badge variant="outline" className="font-retro text-xs uppercase">
            <Target className="mr-1 h-3 w-3" />
            IRL linked
          </Badge>
        </div>
        <p className="text-xs font-retro text-muted-foreground">
          Real-world accomplishments upgrade these quests automatically.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {quests.map((quest) => (
          <div
            key={quest.id}
            className="rounded-lg border border-border/40 bg-background/70 p-3 shadow-sm transition hover:border-primary/50"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-pixel text-sm text-primary">{quest.name}</p>
                <p className="mt-1 text-xs font-retro text-muted-foreground">
                  {quest.description}
                </p>
                <p className="mt-1 text-[11px] font-retro text-accent">Reward: {quest.reward}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge variant={statusVariant(quest.status)} className="font-retro text-[10px] uppercase">
                  {statusLabel(quest.status)}
                </Badge>
                {quest.lastUpdated && (
                  <span className="text-[10px] font-retro text-muted-foreground">
                    {toRelativeTime(quest.lastUpdated)}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-3">
              <Progress value={quest.progress} className="h-2" />
              <div className="mt-1 text-right text-[10px] font-retro text-muted-foreground">
                {quest.progress}% • Linked to {quest.linkedEventTypes.join(", ")}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
