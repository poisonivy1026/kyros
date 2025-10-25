import { useEffect, useMemo, useRef, useState } from "react";
import Phaser from "phaser";
import { useNavigate } from "react-router-dom";
import { createAdventureGame } from "@/game/phaserConfig";
import { getWorldDefinition } from "@/game/worldData";
import { useGameStore } from "@/state/gameStore";
import { CollectibleEventPayload, HudUpdatePayload } from "@/game/types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { shallow } from "zustand/shallow";

interface PlatformerGameProps {
  worldId: string;
}

export const PlatformerGame = ({ worldId }: PlatformerGameProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const eventsRef = useRef(new Phaser.Events.EventEmitter());

  const navigate = useNavigate();
  const [hudState, setHudState] = useState<HudUpdatePayload | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  const {
    addCollectibleReward,
    completeWorldStage,
    setActiveWorld,
    toggleMusic,
    toggleSfx,
    settings,
  } = useGameStore(
    (state) => ({
      addCollectibleReward: state.addCollectibleReward,
      completeWorldStage: state.completeWorldStage,
      setActiveWorld: state.setActiveWorld,
      toggleMusic: state.toggleMusic,
      toggleSfx: state.toggleSfx,
      settings: state.settings,
    }),
    shallow,
  );

  const world = useMemo(() => getWorldDefinition(worldId), [worldId]);
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setActiveWorld(world.id);

    const events = eventsRef.current;

    const handleHudUpdate = (payload: HudUpdatePayload) => {
      setHudState(payload);
    };

    const handleCollectible = (payload: CollectibleEventPayload) => {
      addCollectibleReward({
        id: payload.id,
        worldId: payload.worldId,
        name: payload.label,
        xp: payload.xp,
        description: payload.description,
      });
    };

    const handlePauseChanged = ({ paused: isPaused }: { paused: boolean }) => {
      setPaused(isPaused);
    };

    const handleCompletion = () => {
      completeWorldStage(world.id);
      setPaused(false);
      navigate("/dashboard", { replace: true });
    };

    const handleExit = () => {
      setPaused(false);
      navigate("/dashboard", { replace: true });
    };

    events.on("hud:update", handleHudUpdate);
    events.on("collectible:collected", handleCollectible);
    events.on("hud:pause-changed", handlePauseChanged);
    events.on("game:complete", handleCompletion);
    events.on("game:exit", handleExit);

    const { game } = createAdventureGame({
      container,
      world,
      events,
      settings: settingsRef.current,
    });

    gameRef.current = game;
    setReady(true);

    return () => {
      events.off("hud:update", handleHudUpdate);
      events.off("collectible:collected", handleCollectible);
      events.off("hud:pause-changed", handlePauseChanged);
      events.off("game:complete", handleCompletion);
      events.off("game:exit", handleExit);

      setActiveWorld(undefined);
      setPaused(false);
      setReady(false);
      setHudState(null);

      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [addCollectibleReward, completeWorldStage, navigate, setActiveWorld, world]);

  useEffect(() => {
    eventsRef.current.emit("settings:update", settings);
  }, [settings.musicEnabled, settings.sfxEnabled]);

  const handlePauseToggle = () => {
    eventsRef.current.emit("ui:togglePause");
  };

  const handleResume = () => {
    eventsRef.current.emit("ui:resume");
  };

  const handleExit = () => {
    eventsRef.current.emit("ui:exit");
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        className="h-full w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950"
      />

      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
        <div className="flex items-start justify-between p-4">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-slate-900/70 px-4 py-2 text-xs font-retro text-slate-200 shadow-lg shadow-black/40">
            <span className="font-pixel text-sm text-slate-100">{world.name}</span>
            {hudState && (
              <span className="text-xs text-slate-300">
                Quest {hudState.questProgress}/{hudState.questTarget}
              </span>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-slate-900/70 px-4 py-2 shadow-lg shadow-black/40">
            <Button variant="outline" size="sm" onClick={handlePauseToggle}>
              {paused ? "Resume" : "Pause"}
            </Button>
            <div className="flex items-center gap-1">
              <Switch checked={settings.musicEnabled} onCheckedChange={toggleMusic} id="music-toggle" />
              <Label htmlFor="music-toggle" className="text-xs text-slate-200">
                Music
              </Label>
            </div>
            <div className="flex items-center gap-1">
              <Switch checked={settings.sfxEnabled} onCheckedChange={toggleSfx} id="sfx-toggle" />
              <Label htmlFor="sfx-toggle" className="text-xs text-slate-200">
                SFX
              </Label>
            </div>
          </div>
        </div>

        <div className="pointer-events-auto m-4 self-end rounded-xl bg-slate-900/75 px-4 py-3 text-right text-xs font-retro text-slate-200 shadow-lg shadow-black/40">
          {hudState ? (
            <div className="space-y-1">
              <div>
                Health: <span className="font-pixel text-primary">{hudState.health}</span> / {hudState.maxHealth}
              </div>
              <div>
                Shield: <span className="font-pixel text-secondary">{hudState.shield}</span> / {hudState.maxShield}
              </div>
              <div>
                Collectibles: {hudState.collectiblesFound}/{hudState.totalCollectibles}
              </div>
            </div>
          ) : (
            <span>Initializing systems...</span>
          )}
        </div>
      </div>

      {(!ready || !hudState) && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/80">
          <div className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-4 text-center text-slate-200 shadow-xl">
            Preparing {world.name}...
          </div>
        </div>
      )}

      {paused && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/80">
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-700 bg-slate-900/95 p-6 text-center font-retro text-slate-100 shadow-2xl shadow-black/40">
            <h2 className="font-pixel text-xl text-primary">Paused</h2>
            <p className="text-xs text-slate-300">
              Take a breather! Stretch, hydrate, and jump back in when you are ready.
            </p>
            <div className="flex flex-col gap-3">
              <Button onClick={handleResume} className="w-full" variant="secondary">
                Resume Adventure
              </Button>
              <Button onClick={handleExit} className="w-full" variant="destructive">
                Exit to Desktop
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
