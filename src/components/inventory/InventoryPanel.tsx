import React, { useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import {
  EquipmentSlot,
  InventoryItem,
  InventoryItemRarity,
  InventoryLocation,
  ItemTemplateKey,
  useInventory,
} from "@/state/inventory";
import { cn } from "@/lib/utils";
import { Info, ShoppingBag, Sparkles, Wand2 } from "lucide-react";

import { InventorySlot } from "./InventorySlot";
import { QuickSlot } from "./QuickSlot";
import { MascotRoom } from "./MascotRoom";
import { InventoryTile } from "./InventoryTile";

const rarityStyles: Record<InventoryItemRarity, string> = {
  common: "border-border bg-muted/30",
  rare: "border-accent/50 bg-accent/10",
  epic: "border-primary/60 bg-primary/10 shadow-glow/30",
  legendary: "border-yellow-400/60 bg-yellow-400/10 shadow-glow",
};

const createLocationId = (location: InventoryLocation) => {
  switch (location.type) {
    case "backpack":
      return `backpack-${location.index}`;
    case "quickbar":
      return `quickbar-${location.index}`;
    case "equipment":
      return `equipment-${location.slot}`;
    default:
      return "unknown";
  }
};

const canDropOnLocation = (item: InventoryItem | undefined, location?: InventoryLocation) => {
  if (!item || !location) return false;
  switch (location.type) {
    case "backpack":
      return true;
    case "quickbar":
      return item.type === "consumable" || item.type === "power-up";
    case "equipment":
      return item.equipSlot === location.slot;
    default:
      return false;
  }
};

export const InventoryPanel: React.FC = () => {
  const {
    itemsById,
    backpack,
    quickSlots,
    equipment,
    tutorial,
    moveItem,
    consumeQuickItem,
    markTutorialStep,
    grantItem,
  } = useInventory();
  const { toast } = useToast();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showMascotRoom, setShowMascotRoom] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 120, tolerance: 4 },
    }),
  );

  const activeItem = activeId ? itemsById[activeId] : undefined;

  const handleDragStart = (event: DragStartEvent) => {
    const id = event.active.id as string;
    setActiveId(id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const from = event.active.data.current?.location as InventoryLocation | undefined;
    const to = event.over?.data.current?.location as InventoryLocation | undefined;
    const itemId = event.active.id as string;
    const item = itemsById[itemId];

    setActiveId(null);

    if (!from || !to || !item) {
      return;
    }

    if (!canDropOnLocation(item, to)) {
      toast({
        title: "Can't place item there",
        description: `${item.name} can't be moved to that slot.`,
        variant: "destructive",
      });
      return;
    }

    moveItem(from, to);
    if (!tutorial.inventorySeen) {
      markTutorialStep({ inventorySeen: true });
    }
  };

  const shopLootTable: ItemTemplateKey[] = [
    "focus-tonic",
    "study-snacks",
    "cosmic-dash",
    "starlight-sword",
    "aurora-circlet",
    "nebula-cloak",
    "victory-trophy",
    "pixel-fern",
    "arcade-terminal",
  ];

  const handleShopPurchase = () => {
    const key = shopLootTable[Math.floor(Math.random() * shopLootTable.length)];
    const item = grantItem(key);
    if (!item) {
      toast({
        title: "Backpack is full",
        description: "Make a little space before opening another cache.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Mystery cache opened!",
      description: `${item.name} has been added to your backpack.`,
    });
  };

  const quickbarActions = useMemo(
    () =>
      quickSlots.map((slotId, index) => ({
        index,
        item: slotId ? itemsById[slotId] : undefined,
      })),
    [quickSlots, itemsById],
  );

  const handleQuickUse = (index: number, item?: InventoryItem) => {
    if (!item) {
      return;
    }

    consumeQuickItem(index);
    if (!tutorial.quickbarUsed) {
      markTutorialStep({ quickbarUsed: true });
    }
    toast({
      title: `${item.name} activated!`,
      description: item.effects?.map((effect) => effect.description ?? `${effect.stat} +${effect.value}`).join(" · ") ??
        "Power-up applied.",
    });
  };

  const equipmentLayout: { slot: EquipmentSlot; label: string }[] = [
    { slot: "head", label: "Head" },
    { slot: "body", label: "Body" },
    { slot: "hand", label: "Hands" },
    { slot: "companion", label: "Companion" },
  ];

  const handleTutorialDismiss = () => {
    if (!tutorial.inventorySeen) {
      markTutorialStep({ inventorySeen: true });
    }
  };

  return (
    <>
      <Card className="card-pixel border-primary/40">
        <CardHeader className="flex flex-col gap-2">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <CardTitle className="font-pixel text-primary">Inventory & Power-Ups</CardTitle>
              <p className="font-retro text-sm text-muted-foreground">
                Drag and drop gear between your backpack, gear slots, and quick-use bar.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleShopPurchase}>
                <ShoppingBag className="mr-2 h-4 w-4" /> Mystery Cache
              </Button>
              <Button variant="pixel" size="sm" onClick={() => setShowMascotRoom(true)}>
                <Sparkles className="mr-2 h-4 w-4" /> Mascot Room
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {!tutorial.inventorySeen && (
            <Alert className="border-accent bg-accent/10">
              <Info className="h-4 w-4" />
              <AlertTitle className="font-pixel text-sm text-accent">Inventory Basics</AlertTitle>
              <AlertDescription className="space-y-2 text-xs font-retro text-accent-foreground">
                <p>
                  Drag items to equip them or move them between storage areas. Power-ups belong in the quick bar—tap to
                  activate instantly.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="font-retro text-[10px] uppercase">
                    Tip: Drag the sword into your hand slot!
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleTutorialDismiss}
                    className="h-8 px-3 text-[11px]"
                  >
                    Got it
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setActiveId(null)}>
            <section className="grid gap-4 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-pixel text-sm text-primary">Equipped Gear</h3>
                <Badge variant="outline" className="font-retro text-[10px] uppercase">
                  Updates avatar instantly
                </Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {equipmentLayout.map(({ slot, label }) => {
                  const location: InventoryLocation = { type: "equipment", slot };
                  const id = createLocationId(location);
                  const item = equipment[slot] ? itemsById[equipment[slot] as string] : undefined;
                  return (
                    <InventorySlot
                      key={id}
                      id={id}
                      location={location}
                      label={label}
                      item={item}
                      rarityClass={item ? rarityStyles[item.rarity] : undefined}
                    />
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border-2 border-dashed border-secondary/40 bg-secondary/10 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-pixel text-sm text-secondary">Quick Access Bar</h3>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex items-center text-xs font-retro text-secondary-foreground opacity-80">
                      <Wand2 className="mr-1 h-3 w-3" /> Tap to consume
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="font-retro text-xs">
                    Power-ups and consumables trigger instantly from here.
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {quickbarActions.map(({ index, item }) => {
                  const location: InventoryLocation = { type: "quickbar", index };
                  const id = createLocationId(location);
                  return (
                    <QuickSlot
                      key={id}
                      id={id}
                      index={index}
                      item={item}
                      location={location}
                      onUse={() => handleQuickUse(index, item)}
                      rarityClass={item ? rarityStyles[item.rarity] : undefined}
                    />
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border-2 border-dashed border-border bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-pixel text-sm text-primary">Backpack</h3>
                <Badge variant="outline" className="font-retro text-[10px] uppercase">
                  {backpack.filter(Boolean).length}/{backpack.length} slots used
                </Badge>
              </div>
              <div className="mt-3 grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-6">
                {backpack.map((itemId, index) => {
                  const location: InventoryLocation = { type: "backpack", index };
                  const id = createLocationId(location);
                  const item = itemId ? itemsById[itemId] : undefined;
                  return (
                    <InventorySlot
                      key={id}
                      id={id}
                      location={location}
                      label={`Slot ${index + 1}`}
                      compact
                      item={item}
                      rarityClass={item ? rarityStyles[item.rarity] : undefined}
                    />
                  );
                })}
              </div>
            </section>

            <DragOverlay>
              {activeItem ? (
                <div className="w-40">
                  <InventoryTile
                    item={activeItem}
                    size="lg"
                    className={rarityStyles[activeItem.rarity]}
                    isDragging
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </CardContent>
      </Card>

      <MascotRoom open={showMascotRoom} onOpenChange={setShowMascotRoom} />
    </>
  );
};
