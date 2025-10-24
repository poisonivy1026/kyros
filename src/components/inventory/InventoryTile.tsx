import React from "react";
import { Badge } from "@/components/ui/badge";
import type { InventoryItem } from "@/state/inventory";
import { cn } from "@/lib/utils";

interface InventoryTileProps {
  item: InventoryItem;
  size?: "sm" | "md" | "lg";
  isDragging?: boolean;
  className?: string;
}

const sizeMap: Record<NonNullable<InventoryTileProps["size"]>, string> = {
  sm: "h-20",
  md: "h-24",
  lg: "h-28",
};

export const InventoryTile: React.FC<InventoryTileProps> = ({ item, size = "md", isDragging, className }) => {
  return (
    <div
      className={cn(
        "relative flex w-full flex-col justify-between rounded-lg border-2 p-2 text-foreground transition-transform",
        isDragging ? "scale-105 shadow-lg" : "hover:-translate-y-1",
        sizeMap[size],
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <span className="text-2xl" aria-hidden>
          {item.icon}
        </span>
        <Badge variant="outline" className="font-retro text-[10px] uppercase opacity-70">
          {item.rarity}
        </Badge>
      </div>
      <div className="space-y-1">
        <p className="font-pixel text-[11px] leading-tight text-primary line-clamp-1">{item.name}</p>
        <p className="text-[10px] font-retro text-muted-foreground line-clamp-2">{item.description}</p>
      </div>
    </div>
  );
};
