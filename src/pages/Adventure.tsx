import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PlatformerGame } from "@/components/PlatformerGame";
import { Button } from "@/components/ui/button";
import { DEFAULT_WORLD_ID, getWorldDefinition } from "@/game/worldData";

export const Adventure = () => {
  const { worldId } = useParams<{ worldId: string }>();
  const navigate = useNavigate();

  const world = useMemo(() => getWorldDefinition(worldId ?? DEFAULT_WORLD_ID), [worldId]);

  return (
    <div className="relative min-h-screen w-full bg-slate-950 pb-10 pt-6 text-slate-100">
      <div className="container mx-auto flex flex-col gap-6 px-4">
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/30 backdrop-blur">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">World Mission</p>
              <h1 className="font-pixel text-3xl text-primary drop-shadow">{world.name}</h1>
            </div>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>Back to Desktop</Button>
          </div>
          <p className="max-w-3xl text-sm text-slate-300 font-retro">{world.description}</p>
          <div className="flex flex-wrap gap-6 text-xs text-slate-300 font-retro">
            <span className="rounded-full border border-slate-700 bg-slate-900/60 px-3 py-1">
              Quest Goal: Collect {world.quest.target} energy cores
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-900/60 px-3 py-1">
              Reward: {world.quest.rewardXp} XP
            </span>
          </div>
        </div>

        <div className="aspect-video w-full rounded-3xl border border-slate-800 bg-slate-900/70 p-3 shadow-2xl shadow-black/40">
          <PlatformerGame worldId={world.id} />
        </div>
      </div>
    </div>
  );
};

export default Adventure;
