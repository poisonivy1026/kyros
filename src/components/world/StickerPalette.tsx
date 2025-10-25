import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { StickerDefinition } from '@/store/worldStore';
import { cn } from '@/lib/utils';

interface StickerPaletteProps {
  stickers: StickerDefinition[];
}

interface StickerPaletteItemProps {
  sticker: StickerDefinition;
}

const StickerPaletteItem: React.FC<StickerPaletteItemProps> = ({ sticker }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `sticker-template-${sticker.id}`,
    data: {
      type: 'sticker-template',
      stickerId: sticker.id,
      label: sticker.label,
    },
  });

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          ref={setNodeRef}
          {...listeners}
          {...attributes}
          className={cn(
            'group flex w-full items-center justify-between rounded-lg border border-dashed border-primary/30 bg-background/80 px-3 py-2 text-left transition-all duration-200 hover:border-primary/60 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
            isDragging && 'opacity-60'
          )}
          type="button"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden>
              {sticker.icon}
            </span>
            <span className="font-pixel text-xs text-primary drop-shadow-[0_0_4px_rgba(59,130,246,0.45)]">
              {sticker.label}
            </span>
          </div>
          <Badge variant="outline" className="font-retro text-[10px] opacity-80">
            Drag
          </Badge>
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-xs font-retro">
        {sticker.description}
      </TooltipContent>
    </Tooltip>
  );
};

export const StickerPalette: React.FC<StickerPaletteProps> = ({ stickers }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-pixel text-xs text-primary uppercase tracking-[0.2em]">
          Sticker Palette
        </h3>
        <Badge variant="secondary" className="font-retro text-[10px]">
          {stickers.length} ready
        </Badge>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {stickers.map((sticker) => (
          <StickerPaletteItem key={sticker.id} sticker={sticker} />
        ))}
      </div>
    </div>
  );
};
