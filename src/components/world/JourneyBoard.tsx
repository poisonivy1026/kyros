import React from 'react';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StickerPalette } from './StickerPalette';
import { GripVertical, XCircle } from 'lucide-react';
import type {
  JourneyNodeState,
  StickerDefinition,
  StickerInstance,
  WorldDefinition,
} from '@/store/worldStore';
import { cn } from '@/lib/utils';

interface JourneyBoardProps {
  world: WorldDefinition;
  nodes: JourneyNodeState[];
  stickerDefinitions: Record<string, StickerDefinition>;
  stickerInstances: Record<string, StickerInstance>;
  onNodeChange: (nodeId: string, updates: { title?: string; note?: string }) => void;
  onRemoveSticker: (instanceId: string) => void;
}

interface BoardStickerProps {
  instance: StickerInstance;
  sticker: StickerDefinition;
  onRemove: (instanceId: string) => void;
}

const BoardSticker: React.FC<BoardStickerProps> = ({ instance, sticker, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: instance.id,
    data: {
      type: 'sticker-instance',
      stickerInstanceId: instance.id,
      stickerId: instance.stickerId,
      label: sticker.label,
    },
  });

  const style = {
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="inline-flex"
      {...listeners}
      {...attributes}
    >
      <Badge
        variant="secondary"
        className="group flex items-center gap-2 bg-muted/70 font-retro text-[11px]"
      >
        <span aria-hidden>{sticker.icon}</span>
        <span>{sticker.label}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          onClick={(event) => {
            event.stopPropagation();
            event.preventDefault();
            onRemove(instance.id);
          }}
          type="button"
        >
          <XCircle className="h-4 w-4" />
        </Button>
      </Badge>
    </div>
  );
};

interface JourneyNodeCardProps {
  node: JourneyNodeState;
  stickerDefinitions: Record<string, StickerDefinition>;
  stickerInstances: Record<string, StickerInstance>;
  onNodeChange: (nodeId: string, updates: { title?: string; note?: string }) => void;
  onRemoveSticker: (instanceId: string) => void;
}

const JourneyNodeCard: React.FC<JourneyNodeCardProps> = ({
  node,
  stickerDefinitions,
  stickerInstances,
  onNodeChange,
  onRemoveSticker,
}) => {
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `journey-node-${node.id}`,
    data: {
      type: 'journey-node',
      nodeId: node.id,
    },
  });

  const { attributes, listeners, setNodeRef: setDragRef, transform, isDragging } = useDraggable({
    id: `journey-node-draggable-${node.id}`,
    data: {
      type: 'board-node',
      nodeId: node.id,
      label: node.title,
    },
  });

  const setCombinedRef = (element: HTMLElement | null) => {
    setDropRef(element);
    setDragRef(element);
  };

  const style = {
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    opacity: isDragging ? 0.6 : 1,
  };

  const attachedStickers = node.stickerInstanceIds
    .map((id) => stickerInstances[id])
    .filter((instance): instance is StickerInstance => Boolean(instance));

  return (
    <div
      ref={setCombinedRef}
      style={style}
      className={cn(
        'rounded-xl border-2 border-dashed border-primary/40 bg-background/90 p-4 shadow-md transition-colors duration-200',
        isOver && 'border-primary bg-primary/10 shadow-glow'
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          <button
            className="flex h-8 w-8 items-center justify-center rounded-md border border-dashed border-primary/40 bg-background/60 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            type="button"
            aria-label={`Reorder ${node.title}`}
            {...listeners}
            {...attributes}
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <Input
            value={node.title}
            onChange={(event) => onNodeChange(node.id, { title: event.target.value })}
            className="font-pixel text-sm uppercase tracking-[0.2em]"
          />
        </div>
        <Badge variant="outline" className="font-retro text-[10px] opacity-75">
          Step {node.order + 1}
        </Badge>
      </div>
      <Textarea
        value={node.note}
        onChange={(event) => onNodeChange(node.id, { note: event.target.value })}
        placeholder="Add notes, quest reminders, or lore snippets..."
        className="min-h-[96px] font-retro text-xs"
      />
      {attachedStickers.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {attachedStickers.map((instance) => {
            const sticker = stickerDefinitions[instance.stickerId];
            if (!sticker) {
              return null;
            }

            return (
              <BoardSticker
                key={instance.id}
                instance={instance}
                sticker={sticker}
                onRemove={onRemoveSticker}
              />
            );
          })}
        </div>
      ) : (
        <p className="mt-3 text-[11px] font-retro text-muted-foreground">
          Drag stickers here to mark progress, allies, and loot.
        </p>
      )}
    </div>
  );
};

export const JourneyBoard: React.FC<JourneyBoardProps> = ({
  world,
  nodes,
  stickerDefinitions,
  stickerInstances,
  onNodeChange,
  onRemoveSticker,
}) => {
  const stickerPalette = world.stickerPalette
    .map((stickerId) => stickerDefinitions[stickerId])
    .filter((sticker): sticker is StickerDefinition => Boolean(sticker));

  return (
    <div
      className={cn(
        'h-full rounded-2xl border-2 border-dashed p-4 backdrop-blur-md',
        world.palette.surface,
        world.palette.edge
      )}
    >
      <div className="mb-4 space-y-1">
        <h2 className="font-pixel text-lg text-primary drop-shadow-[0_0_12px_rgba(59,130,246,0.45)]">
          {world.name} Journey Board
        </h2>
        <p className="font-retro text-xs text-muted-foreground">{world.tagline}</p>
      </div>
      <StickerPalette stickers={stickerPalette} />
      <div className="mt-4 grid gap-3">
        {nodes.map((node) => (
          <JourneyNodeCard
            key={node.id}
            node={node}
            stickerDefinitions={stickerDefinitions}
            stickerInstances={stickerInstances}
            onNodeChange={onNodeChange}
            onRemoveSticker={onRemoveSticker}
          />
        ))}
      </div>
    </div>
  );
};
