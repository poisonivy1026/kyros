import React from "react";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable, useDraggable } from "@dnd-kit/core";

import { Button } from "@/components/ui/button";
import type { InventoryItem, InventoryLocation } from "@/state/inventory";
import { cn } from "@/lib/utils";
import { InventoryTile } from "./InventoryTile";

interface QuickSlotProps {
  id: string;
  index: number;
  location: InventoryLocation;
  item?: InventoryItem;
  rarityClass?: string;
  onUse: () => void;
}

export const QuickSlot: React.FC<QuickSlotProps> = ({ id, location, item, onUse, rarityClass }) => {
  const { setNodeRef, isOver } = useDroppable({ id, data: { location } });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[112px] flex-col justify-between rounded-lg border-2 border-dashed bg-background/40 p-2",
        isOver ? "border-secondary shadow-glow" : "border-secondary/50",
      )}
    >
      {item ? (
        <>
          <DraggableQuickTile item={item} location={location} rarityClass={rarityClass} />
          <Button
            variant="outline"
            size="sm"
            className="mt-2 w-full font-retro text-[11px] uppercase"
            onClick={onUse}
          >
            Use Now
          </Button>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <span className="font-retro text-[10px] uppercase text-secondary/80">Drop power-up here</span>
        </div>
      )}
    </div>
  );
};

interface DraggableQuickTileProps {
  item: InventoryItem;
  location: InventoryLocation;
  rarityClass?: string;
}

const DraggableQuickTile: React.FC<DraggableQuickTileProps> = ({ item, location, rarityClass }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
    data: { itemId: item.id, location },
  });

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;

  return (
    <div ref={setNodeRef} style={style} className="cursor-grab active:cursor-grabbing" {...listeners} {...attributes}>
      <InventoryTile item={item} size="sm" isDragging={isDragging} className={rarityClass} />
    </div>
  );
};
