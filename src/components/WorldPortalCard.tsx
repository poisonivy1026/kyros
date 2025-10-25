import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Gamepad2, Award } from "lucide-react";
import { getWorldDefinition } from "@/game/worldData";
import { selectWorldStage, useGameStore } from "@/state/gameStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WorldPortalCardProps {
  worldId: string;
}

export const WorldPortalCard = ({ worldId }: WorldPortalCardProps) => {
  const world = useMemo(() => getWorldDefinition(worldId), [worldId]);
  const stage = useGameStore(selectWorldStage(world.id));

  const progress = Math.round((stage.questProgress / Math.max(1, world.quest.target)) * 100);
  const complete = stage.completed;

  return (
    <Link to={`/adventure/${world.id}`} className="group block h-full">
      <div
        className={cn(
          "relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70 p-5 shadow-xl transition-all",
          "hover:border-primary hover:shadow-primary/30",
        )}
      >
        <div className="flex items-center justify-between">
          <Badge variant={complete ? "default" : "secondary"} className="font-pixel text-[10px]">
            {complete ? "Completed" : "Ready"}
          </Badge>
          <Sparkles size={16} className="text-accent animate-spin" />
        </div>

        <div>
          <h3 className="font-pixel text-xl text-primary drop-shadow">{world.name}</h3>
          <p className="mt-1 text-xs font-retro text-slate-300 line-clamp-3">{world.description}</p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-retro text-slate-300">
            <span>Quest Progress</span>
            <span className="font-pixel text-secondary">{progress}%</span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-accent to-secondary transition-all"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-retro text-slate-300">
          <span className="inline-flex items-center gap-1">
            <Award size={16} className="text-accent" /> {world.quest.rewardXp} XP
          </span>
          <span className="inline-flex items-center gap-1">
            <Gamepad2 size={16} className="text-primary" /> {stage.collectiblesFound.length}/{world.layout.collectibles.length}
          </span>
        </div>

        <Button className="w-full" variant="gaming" asChild>
          <span>Enter World</span>
        </Button>
      </div>
    </Link>
  );
};

export default WorldPortalCard;
