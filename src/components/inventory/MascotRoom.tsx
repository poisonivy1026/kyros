import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  InventoryItem,
  MascotDecoration,
  useInventory,
} from "@/state/inventory";
import kyrosAvatar from "@/assets/kyros-avatar.png";
import { cn } from "@/lib/utils";
import { Sparkles, Undo2, X } from "lucide-react";
import { InventoryTile } from "./InventoryTile";

interface MascotRoomProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface DecorWithItem extends MascotDecoration {
  item: InventoryItem;
}

export const MascotRoom: React.FC<MascotRoomProps> = ({ open, onOpenChange }) => {
  const {
    mascotRoom,
    itemsById,
    equipmentItems,
    tutorial,
    markTutorialStep,
    placeDecoration,
    removeDecoration,
    updateDecorationPosition,
    resetMascotLayout,
  } = useInventory();
  const { toast } = useToast();
  const areaRef = useRef<HTMLDivElement | null>(null);
  const [activeDecorationId, setActiveDecorationId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 6 },
    }),
  );

  useEffect(() => {
    if (open && !tutorial.mascotSeen) {
      markTutorialStep({ mascotSeen: true });
    }
  }, [open, tutorial.mascotSeen, markTutorialStep]);

  const placedDecorations: DecorWithItem[] = useMemo(() => {
    return mascotRoom.decorations
      .map((decoration) => {
        const item = itemsById[decoration.itemId];
        if (!item) return null;
        return { ...decoration, item };
      })
      .filter((value): value is DecorWithItem => Boolean(value));
  }, [mascotRoom.decorations, itemsById]);

  const placedIds = useMemo(() => new Set(placedDecorations.map((dec) => dec.item.id)), [placedDecorations]);

  const availableDecor = useMemo(
    () =>
      Object.values(itemsById).filter(
        (item) =>
          (item.type === "decor" || item.type === "trophy" || item.type === "pet") && !placedIds.has(item.id),
      ),
    [itemsById, placedIds],
  );

  const handlePlaceDecoration = (itemId: string) => {
    placeDecoration(itemId);
    toast({
      title: "Added to the room",
      description: `${itemsById[itemId]?.name ?? "Decoration"} is now on display!`,
    });
  };

  const handleRemoveDecoration = (placementId: string) => {
    removeDecoration(placementId);
    toast({
      title: "Returned to inventory",
      description: "Decoration moved back to your backpack.",
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDecorationId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const id = event.active.id as string;
    setActiveDecorationId(null);
    const decoration = mascotRoom.decorations.find((dec) => dec.id === id);
    const container = areaRef.current;

    if (!decoration || !container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const startX = (decoration.x / 100) * rect.width;
    const startY = (decoration.y / 100) * rect.height;
    const newX = ((startX + event.delta.x) / rect.width) * 100;
    const newY = ((startY + event.delta.y) / rect.height) * 100;

    updateDecorationPosition(id, {
      x: Math.min(90, Math.max(2, newX)),
      y: Math.min(90, Math.max(10, newY)),
    });
  };

  const activeDecoration = placedDecorations.find((dec) => dec.id === activeDecorationId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl border-2 border-primary/40 bg-background/95">
        <DialogHeader>
          <DialogTitle className="font-pixel text-primary">Mascot Room</DialogTitle>
          <DialogDescription className="font-retro text-sm text-muted-foreground">
            Showcase trophies, decorate your base, and preview how your avatar looks with equipped gear.
          </DialogDescription>
        </DialogHeader>

        {!tutorial.mascotSeen && (
          <Alert className="border-secondary bg-secondary/15">
            <Sparkles className="h-4 w-4" />
            <AlertTitle className="font-pixel text-sm text-secondary">Drag to decorate</AlertTitle>
            <AlertDescription className="text-xs font-retro text-secondary-foreground">
              Drag trophies around the room. Decorations stay exactly where you leave them—even after refreshing the page.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div
              ref={areaRef}
              className="relative flex h-[360px] flex-col justify-end overflow-hidden rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/30 via-background to-secondary/20 p-4"
            >
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.15),_transparent_60%)]" />

              <div className="relative z-10 mx-auto flex flex-col items-center">
                <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-primary/70 bg-background/80 shadow-lg">
                  <img src={kyrosAvatar} alt="Avatar preview" className="h-full w-full object-contain" />
                </div>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {(Object.entries(equipmentItems) as [string, InventoryItem | null][]).map(([slot, item]) => (
                    <Badge key={slot} variant="outline" className="font-retro text-[10px] uppercase">
                      {slot}: {item?.name ?? "None"}
                    </Badge>
                  ))}
                </div>
              </div>

              {placedDecorations.map((decoration) => (
                <DecorationDraggable
                  key={decoration.id}
                  decoration={decoration}
                  onRemove={() => handleRemoveDecoration(decoration.id)}
                />
              ))}

              <DragOverlay>
                {activeDecoration ? (
                  <InventoryTile item={activeDecoration.item} size="sm" className="border-primary bg-primary/10" isDragging />
                ) : null}
              </DragOverlay>
            </div>
          </DndContext>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-sm text-primary">Available Decor</h3>
              <Button variant="outline" size="sm" onClick={() => resetMascotLayout()}>
                <Undo2 className="mr-2 h-4 w-4" /> Reset layout
              </Button>
            </div>
            <Separator className="bg-border/60" />
            <ScrollArea className="h-[280px] pr-2">
              <div className="grid gap-3">
                {availableDecor.length === 0 && (
                  <p className="text-xs font-retro text-muted-foreground">All decorations are currently placed.</p>
                )}
                {availableDecor.map((item) => (
                  <div key={item.id} className="card-pixel flex items-center justify-between gap-3 rounded-lg border-2 border-border/60 p-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <p className="font-pixel text-xs text-primary">{item.name}</p>
                        <p className="text-[11px] font-retro text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <Button variant="pixel" size="sm" onClick={() => handlePlaceDecoration(item.id)}>
                      Place
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface DecorationDraggableProps {
  decoration: DecorWithItem;
  onRemove: () => void;
}

const DecorationDraggable: React.FC<DecorationDraggableProps> = ({ decoration, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: decoration.id,
  });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={{
        left: `${decoration.x}%`,
        top: `${decoration.y}%`,
        ...style,
      }}
      className={cn(
        "group absolute flex w-28 -translate-x-1/2 -translate-y-1/2 cursor-grab flex-col items-center gap-1 rounded-xl bg-background/70 p-2 shadow-lg",
        isDragging && "z-20 scale-105",
      )}
      {...listeners}
      {...attributes}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onRemove();
        }}
        className="absolute right-1 top-1 rounded-full bg-destructive/80 p-1 text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
        aria-label="Remove decoration"
      >
        <X className="h-3 w-3" />
      </button>
      <span className="text-3xl" aria-hidden>
        {decoration.item.icon}
      </span>
      <span className="text-center text-[10px] font-retro text-foreground">{decoration.item.name}</span>
    </div>
  );
};
