import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragCancelEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';
import { JourneyBoard } from '@/components/world/JourneyBoard';
import { WorldPortalCard } from '@/components/world/WorldPortalCard';
import {
  selectActiveWorld,
  selectActiveWorldProgress,
  useWorldStore,
} from '@/store/worldStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const DesktopWorld: React.FC = () => {
  const navigate = useNavigate();
  const world = useWorldStore(selectActiveWorld);
  const progress = useWorldStore(selectActiveWorldProgress);
  const stickers = useWorldStore((state) => state.stickers);
  const updateWorldNode = useWorldStore((state) => state.updateWorldNode);
  const addStickerToNode = useWorldStore((state) => state.addStickerToNode);
  const moveStickerInstance = useWorldStore((state) => state.moveStickerInstance);
  const removeStickerInstance = useWorldStore((state) => state.removeStickerInstance);
  const reorderNodes = useWorldStore((state) => state.reorderNodes);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const [activeDragMeta, setActiveDragMeta] = useState<{
    type: string;
    label?: string;
    icon?: string;
  } | null>(null);

  const orderedNodes = useMemo(
    () => progress.nodeOrder.map((id) => progress.nodes[id]).filter((node): node is NonNullable<typeof node> => Boolean(node)),
    [progress]
  );

  const unlockedPortalIds = useMemo(() => new Set(progress.unlockedPortals), [progress.unlockedPortals]);

  const handleNodeChange = (nodeId: string, updates: { title?: string; note?: string }) => {
    updateWorldNode(world.id, nodeId, updates);
  };

  const handleStickerRemove = (instanceId: string) => {
    removeStickerInstance(world.id, instanceId);
  };

  const handleLaunchPortal = (route: string, unlocked: boolean) => {
    if (!unlocked) {
      return;
    }
    navigate(route);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { data } = event.active;
    if (!data?.current) {
      return;
    }

    const payload = data.current as Record<string, unknown>;

    if (payload.type === 'sticker-template') {
      const stickerId = payload.stickerId as string | undefined;
      setActiveDragMeta({
        type: 'sticker-template',
        label: payload.label as string | undefined,
        icon: stickerId ? stickers[stickerId]?.icon : undefined,
      });
      return;
    }

    if (payload.type === 'sticker-instance') {
      const instanceId = payload.stickerInstanceId as string | undefined;
      if (instanceId) {
        const instance = progress.stickerInstances[instanceId];
        const stickerIcon = instance ? stickers[instance.stickerId]?.icon : undefined;
        setActiveDragMeta({
          type: 'sticker-instance',
          label: payload.label as string | undefined,
          icon: stickerIcon,
        });
      }
      return;
    }

    if (payload.type === 'board-node') {
      setActiveDragMeta({
        type: 'board-node',
        label: payload.label as string | undefined,
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragMeta(null);

    const activeData = active.data.current as Record<string, unknown> | undefined;
    const overData = over?.data.current as Record<string, unknown> | undefined;

    if (!activeData || !overData) {
      return;
    }

    if (overData.type !== 'journey-node') {
      return;
    }

    const targetNodeId = overData.nodeId as string | undefined;
    if (!targetNodeId) {
      return;
    }

    switch (activeData.type) {
      case 'sticker-template': {
        const stickerId = activeData.stickerId as string | undefined;
        if (stickerId) {
          addStickerToNode(world.id, targetNodeId, stickerId);
        }
        break;
      }
      case 'sticker-instance': {
        const instanceId = activeData.stickerInstanceId as string | undefined;
        if (instanceId) {
          moveStickerInstance(world.id, instanceId, targetNodeId);
        }
        break;
      }
      case 'board-node': {
        const nodeId = activeData.nodeId as string | undefined;
        if (nodeId && nodeId !== targetNodeId) {
          reorderNodes(world.id, nodeId, targetNodeId);
        }
        break;
      }
      default:
        break;
    }
  };

  const handleDragCancel = (_event: DragCancelEvent) => {
    setActiveDragMeta(null);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.75),_rgba(2,6,23,0.95))] pb-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pt-10 lg:px-8">
        <div className="flex flex-col gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-max font-retro text-xs text-muted-foreground"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-pixel text-primary drop-shadow-[0_0_16px_rgba(59,130,246,0.45)]">
              Desktop World Map
            </h1>
            <p className="max-w-2xl font-retro text-sm text-muted-foreground">
              Explore themed portals tied to your current career questline and log discoveries on the hero journey board.
            </p>
          </div>
        </div>

        <DndContext
          sensors={sensors}
          modifiers={[restrictToWindowEdges]}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <section className="relative overflow-hidden rounded-3xl border-2 border-dashed border-primary/40 bg-slate-950/60 p-6 shadow-2xl">
              <img
                src={world.backgroundImage}
                alt={`${world.name} desktop art`}
                className="absolute inset-0 h-full w-full object-cover opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/60 to-transparent" />

              <div className="relative z-10 space-y-6">
                <div className="space-y-3">
                  <Badge variant="secondary" className="font-retro text-[11px] uppercase">
                    {world.name}
                  </Badge>
                  <h2 className="text-2xl font-pixel text-accent drop-shadow-[0_0_10px_rgba(59,130,246,0.35)]">
                    {world.tagline}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant="outline" className="font-retro text-[11px]">
                      {progress.unlockedPortals.length}/{world.portals.length} portals unlocked
                    </Badge>
                    <Badge variant="outline" className="font-retro text-[11px]">
                      {orderedNodes.length} journey nodes tracking
                    </Badge>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {world.portals.map((portal) => {
                    const unlocked = unlockedPortalIds.has(portal.id);
                    return (
                      <WorldPortalCard
                        key={portal.id}
                        portal={portal}
                        unlocked={unlocked}
                        onLaunch={() => handleLaunchPortal(portal.route, unlocked)}
                      />
                    );
                  })}
                </div>
              </div>
            </section>

            <aside className={cn('relative', 'lg:sticky lg:top-16')}>
              <JourneyBoard
                world={world}
                nodes={orderedNodes}
                stickerDefinitions={stickers}
                stickerInstances={progress.stickerInstances}
                onNodeChange={handleNodeChange}
                onRemoveSticker={handleStickerRemove}
              />
            </aside>
          </div>

          <DragOverlay adjustScale={false} className="pointer-events-none">
            {activeDragMeta ? (
              <div className="rounded-lg border border-primary/40 bg-background px-4 py-2 shadow-lg">
                <div className="flex items-center gap-2">
                  {activeDragMeta.icon && (
                    <span className="text-lg" aria-hidden>
                      {activeDragMeta.icon}
                    </span>
                  )}
                  <span className="font-pixel text-xs text-primary">
                    {activeDragMeta.label ?? 'Dragging'}
                  </span>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
};

export default DesktopWorld;
