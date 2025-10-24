import React from "react";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable, useDraggable } from "@dnd-kit/core";

import type { InventoryItem, InventoryLocation } from "@/state/inventory";
import { cn } from "@/lib/utils";
import { InventoryTile } from "./InventoryTile";

interface InventorySlotProps {
  id: string;
  location: InventoryLocation;
  label: string;
  item?: InventoryItem;
  compact?: boolean;
  rarityClass?: string;
}

export const InventorySlot: React.FC<InventorySlotProps> = ({
  id,
  location,
  label,
  item,
  compact,
  rarityClass,
}) => {
  const { setNodeRef, isOver } = useDroppable({ id, data: { location } });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "relative flex min-h-[88px] flex-col justify-center rounded-lg border-2 border-dashed bg-background/40 p-1 transition-all",
        compact && "min-h-[72px]",
        isOver ? "border-primary shadow-glow" : "border-border/70",
      )}
    >
      {item ? (
        <DraggableTile item={item} location={location} compact={compact} rarityClass={rarityClass} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <span className="font-retro text-[10px] uppercase tracking-wide text-muted-foreground/80">{label}</span>
        </div>
      )}
    </div>
  );
};

interface DraggableTileProps {
  item: InventoryItem;
  location: InventoryLocation;
  compact?: boolean;
  rarityClass?: string;
}

const DraggableTile: React.FC<DraggableTileProps> = ({ item, location, compact, rarityClass }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
    data: { itemId: item.id, location },
  });

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="cursor-grab active:cursor-grabbing"
      {...listeners}
      {...attributes}
    >
      <InventoryTile
        item={item}
        size={compact ? "sm" : "md"}
        isDragging={isDragging}
        className={cn(rarityClass)}
      />
    </div>
  );
};
