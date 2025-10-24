import React, { useEffect, useMemo, useRef, useState } from 'react';
import Phaser from 'phaser';
import { ArrowLeft, CheckCircle2, Lock, PlayCircle, XCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { questMetaById, questMetaBySceneKey, questScenes } from '@/game/registry';
import type { AchievementState } from '@/store/progressionStore';
import { selectAchievements, selectActiveQuests, useProgressionStore } from '@/store/progressionStore';
import type { ActiveQuest, LevelRuntimeContext, QuestExitPayload, QuestLevelMeta } from '@/game/types';
import { cn } from '@/lib/utils';

interface LockedState {
  level: QuestLevelMeta;
  missing: AchievementState[];
}

interface ExitInfo {
  meta: QuestLevelMeta;
  reason: QuestExitPayload['reason'] | 'manual';
}

export const DesktopHub: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game>();
  const activeSceneKeyRef = useRef<string | null>(null);

  const achievements = useProgressionStore(selectAchievements);
  const activeQuests = useProgressionStore(selectActiveQuests);

  const [activeLevelId, setActiveLevelId] = useState<string | null>(null);
  const [lockedState, setLockedState] = useState<LockedState | null>(null);
  const [exitInfo, setExitInfo] = useState<ExitInfo | null>(null);

  const relevantQuestsByLevel = useMemo(() => {
    return activeQuests.reduce<Record<string, ActiveQuest[]>>((acc, quest) => {
      if (!acc[quest.levelId]) {
        acc[quest.levelId] = [];
      }
      acc[quest.levelId].push(quest);
      return acc;
    }, {});
  }, [activeQuests]);

  useEffect(() => {
    if (gameRef.current || !containerRef.current) {
      return;
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      backgroundColor: '#020608',
      pixelArt: true,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 950 },
          debug: false,
        },
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 960,
        height: 540,
      },
      scene: questScenes,
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    const handleSceneExit = (payload: QuestExitPayload) => {
      const meta = questMetaBySceneKey.get(payload.sceneKey);
      if (!meta || !gameRef.current) {
        return;
      }

      if (gameRef.current.scene.isActive(payload.sceneKey)) {
        gameRef.current.scene.stop(payload.sceneKey);
      }

      activeSceneKeyRef.current = null;
      setActiveLevelId(null);
      setExitInfo({ meta, reason: payload.reason });
    };

    game.events.on('quest:exit', handleSceneExit);

    return () => {
      game.events.off('quest:exit', handleSceneExit);
      game.destroy(true);
      gameRef.current = undefined;
      activeSceneKeyRef.current = null;
    };
  }, []);

  const startLevel = (meta: QuestLevelMeta) => {
    const game = gameRef.current;
    if (!game) {
      return;
    }

    const missingRequirements = meta.requirements
      .map((id) => achievements[id])
      .filter((achievement): achievement is AchievementState => !achievement?.unlocked);

    if (missingRequirements.length) {
      setLockedState({ level: meta, missing: missingRequirements });
      return;
    }

    if (activeSceneKeyRef.current && game.scene.isActive(activeSceneKeyRef.current)) {
      game.scene.stop(activeSceneKeyRef.current);
    }

    const context: LevelRuntimeContext = {
      activeQuests: relevantQuestsByLevel[meta.id] ?? [],
      difficulty: meta.defaultDifficulty,
    };

    setActiveLevelId(meta.id);
    setExitInfo(null);
    activeSceneKeyRef.current = meta.sceneKey;
    game.scene.start(meta.sceneKey, context);
  };

  const handleReturnToHub = () => {
    if (!gameRef.current || !activeSceneKeyRef.current) {
      return;
    }

    const sceneKey = activeSceneKeyRef.current;
    if (gameRef.current.scene.isActive(sceneKey)) {
      gameRef.current.scene.stop(sceneKey);
    }

    const meta = questMetaBySceneKey.get(sceneKey);
    if (meta) {
      setExitInfo({ meta, reason: 'manual' });
    }

    activeSceneKeyRef.current = null;
    setActiveLevelId(null);
  };

  const activeMeta = activeLevelId ? questMetaById.get(activeLevelId) ?? null : null;

  return (
    <div className="space-y-4">
      <Card className="card-pixel shadow-lg border-primary/30">
        <CardHeader className="pb-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <CardTitle className="font-pixel text-lg text-primary">Quest Level Loader</CardTitle>
            <CardDescription className="font-retro text-xs text-muted-foreground">
              Launch themed practice scenes, track quest context, and return to the desktop hub anytime.
            </CardDescription>
          </div>
          {activeMeta ? (
            <Badge variant="secondary" className="font-retro text-xs">
              Active Scene: {activeMeta.name}
            </Badge>
          ) : (
            <Badge variant="outline" className="font-retro text-xs">
              Select a level to begin
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              'relative w-full overflow-hidden rounded-xl border border-primary/30 bg-[#020608] shadow-inner transition-all',
              activeMeta ? 'ring-4 ring-primary/40' : 'opacity-80',
            )}
          >
            <div ref={containerRef} className="aspect-video w-full" />
            {!activeMeta && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70 backdrop-blur-sm text-center p-6">
                <Lock className="mb-3 text-primary/70" size={32} />
                <p className="font-pixel text-primary text-lg">No scene active</p>
                <p className="font-retro text-muted-foreground text-sm mt-2 max-w-[360px]">
                  Choose a quest area below to load its interactive scene.
                </p>
              </div>
            )}
            {activeMeta && (
              <div className="absolute left-4 top-4 space-y-2">
                <Badge variant="secondary" className="bg-primary text-primary-foreground font-pixel text-[11px]">
                  Press ESC or reach the exit portal to return
                </Badge>
              </div>
            )}
            {activeMeta && (
              <div className="absolute right-4 top-4">
                <Button variant="outline" size="sm" className="font-retro text-xs" onClick={handleReturnToHub}>
                  <ArrowLeft className="mr-2" size={14} />
                  Back to Hub
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {questScenes.map((SceneClass) => {
          const meta = SceneClass.meta;
          const isActive = activeLevelId === meta.id;
          const requirements = meta.requirements.map((id) => achievements[id]);
          const missing = requirements.filter((achievement) => !achievement || !achievement.unlocked);
          const quests = relevantQuestsByLevel[meta.id] ?? [];

          return (
            <Card
              key={meta.id}
              className={cn(
                'card-pixel relative border border-primary/30 transition-all duration-300',
                isActive && 'shadow-glow ring-2 ring-primary/50',
                missing.length && 'opacity-80',
              )}
            >
              <CardHeader className="pb-2 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="font-pixel text-base text-primary">{meta.name}</CardTitle>
                    <CardDescription className="font-retro text-xs text-muted-foreground">
                      {meta.summary}
                    </CardDescription>
                  </div>
                  <Badge variant={missing.length ? 'destructive' : 'secondary'} className="font-retro text-[11px]">
                    {missing.length ? 'Locked' : 'Unlocked'}
                  </Badge>
                </div>
                <p className="font-retro text-xs text-accent mt-1">{meta.flavorText}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <p className="font-pixel text-xs text-primary mb-1">Active Quests</p>
                  {quests.length ? (
                    <ul className="space-y-1 font-retro text-xs text-muted-foreground">
                      {quests.map((quest) => (
                        <li key={quest.id} className="flex items-start gap-2">
                          <span className="mt-0.5 size-1.5 rounded-full bg-primary" />
                          <div>
                            <p className="text-xs text-primary/90">{quest.title}</p>
                            <p className="text-[11px] text-muted-foreground/90">{quest.objective}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-retro text-xs text-muted-foreground">No active quests assigned.</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-retro text-muted-foreground">
                  <Badge variant="outline" className="border-primary/30 text-primary/90">
                    Default Difficulty: {meta.defaultDifficulty.toUpperCase()}
                  </Badge>
                  {meta.requirements.map((requirement) => {
                    const achievement = achievements[requirement];
                    const unlocked = achievement?.unlocked;
                    return (
                      <Badge
                        key={requirement}
                        variant="outline"
                        className={cn(
                          'border-dashed border-primary/40 flex items-center gap-1',
                          unlocked ? 'text-secondary' : 'text-destructive',
                        )}
                      >
                        {unlocked ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        {achievement?.name ?? requirement}
                      </Badge>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between">
                <Button
                  variant="gaming"
                  size="sm"
                  className="font-retro text-xs"
                  disabled={Boolean(missing.length)}
                  onClick={() => startLevel(meta)}
                >
                  <PlayCircle size={14} className="mr-2" />
                  {isActive ? 'Restart Scene' : 'Enter Scene'}
                </Button>
                {isActive && (
                  <Button variant="outline" size="sm" className="font-retro text-xs" onClick={handleReturnToHub}>
                    <ArrowLeft size={14} className="mr-2" />
                    Exit to Hub
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Dialog open={Boolean(lockedState)} onOpenChange={(open) => !open && setLockedState(null)}>
        <DialogContent className="bg-background/95 backdrop-blur border-primary/30">
          <DialogHeader>
            <DialogTitle className="font-pixel text-primary text-lg flex items-center gap-2">
              <Lock size={18} />
              Level Locked: {lockedState?.level.name}
            </DialogTitle>
            <DialogDescription className="font-retro text-xs text-muted-foreground">
              {lockedState?.level.lockedCopy}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="font-retro text-xs text-primary/80">Missing achievements:</p>
            <ul className="space-y-2">
              {lockedState?.missing.map((achievement) => (
                <li
                  key={achievement.id}
                  className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-2"
                >
                  <XCircle size={16} className="mt-0.5 text-destructive" />
                  <div>
                    <p className="font-pixel text-xs text-primary">{achievement.name}</p>
                    <p className="font-retro text-xs text-muted-foreground">{achievement.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="font-retro text-xs" onClick={() => setLockedState(null)}>
              Back to level list
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {exitInfo && (
        <Card className="card-pixel border border-primary/30 bg-primary/5">
          <CardContent className="flex flex-col gap-2 p-4">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-retro text-[11px]">
                Scene closed: {exitInfo.meta.name}
              </Badge>
              <span className="font-retro text-xs text-muted-foreground">
                Reason: {exitInfo.reason === 'portal' ? 'Exit portal reached' : exitInfo.reason === 'escape' ? 'ESC pressed' : 'Returned via hub'}
              </span>
            </div>
            <p className="font-retro text-xs text-muted-foreground">
              You can resume the scene anytime from the list above.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
