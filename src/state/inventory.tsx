import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";

const INVENTORY_STORAGE_KEY = "kyros.inventory.v1";
const DEFAULT_BACKPACK_SIZE = 16;
const DEFAULT_QUICK_SLOTS = 4;

export type InventoryItemRarity = "common" | "rare" | "epic" | "legendary";
export type InventoryItemType =
  | "weapon"
  | "armor"
  | "accessory"
  | "consumable"
  | "power-up"
  | "trophy"
  | "decor"
  | "pet";
export type EquipmentSlot = "head" | "body" | "hand" | "companion";

export interface InventoryItemEffect {
  stat: string;
  value: number;
  description?: string;
}

export interface InventoryItem {
  id: string;
  key: ItemTemplateKey;
  name: string;
  icon: string;
  type: InventoryItemType;
  rarity: InventoryItemRarity;
  description: string;
  equipSlot?: EquipmentSlot;
  spriteKey?: string;
  effects?: InventoryItemEffect[];
  powerUses?: number;
}

export interface MascotDecoration {
  id: string;
  itemId: string;
  x: number; // percentage
  y: number; // percentage
}

export interface MascotRoomState {
  decorations: MascotDecoration[];
}

export interface TutorialState {
  inventorySeen: boolean;
  mascotSeen: boolean;
  quickbarUsed: boolean;
}

export interface InventoryState {
  itemsById: Record<string, InventoryItem>;
  backpack: (string | null)[];
  equipment: Record<EquipmentSlot, string | null>;
  quickSlots: (string | null)[];
  mascotRoom: MascotRoomState;
  tutorial: TutorialState;
}

type BackpackLocation = { type: "backpack"; index: number };
type QuickbarLocation = { type: "quickbar"; index: number };
type EquipmentLocation = { type: "equipment"; slot: EquipmentSlot };

export type InventoryLocation = BackpackLocation | QuickbarLocation | EquipmentLocation;

interface ItemTemplate extends Omit<InventoryItem, "id"> {}

const generateId = () => {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `item-${Math.random().toString(36).slice(2, 10)}`;
};

const ITEM_LIBRARY = {
  "starlight-sword": {
    key: "starlight-sword" as const,
    name: "Starlight Sword",
    icon: "⚔️",
    type: "weapon" as const,
    rarity: "epic" as const,
    description: "A radiant blade forged from a fallen star.",
    equipSlot: "hand" as const,
    spriteKey: "weapon_starlight_sword",
    effects: [{ stat: "attack", value: 5, description: "+5 Attack" }],
  },
  "aurora-circlet": {
    key: "aurora-circlet" as const,
    name: "Aurora Circlet",
    icon: "👑",
    type: "armor" as const,
    rarity: "rare" as const,
    description: "A shimmering circlet that hums with focus.",
    equipSlot: "head" as const,
    spriteKey: "head_aurora_circlet",
    effects: [{ stat: "focus", value: 3, description: "+3 Focus" }],
  },
  "nebula-cloak": {
    key: "nebula-cloak" as const,
    name: "Nebula Cloak",
    icon: "🧥",
    type: "armor" as const,
    rarity: "epic" as const,
    description: "A cloak woven from nebula threads, boosting resilience.",
    equipSlot: "body" as const,
    spriteKey: "body_nebula_cloak",
    effects: [{ stat: "defense", value: 4, description: "+4 Defense" }],
  },
  "focus-tonic": {
    key: "focus-tonic" as const,
    name: "Focus Tonic",
    icon: "🧪",
    type: "consumable" as const,
    rarity: "common" as const,
    description: "Restores 30 focus points instantly.",
    effects: [{ stat: "focus", value: 30, description: "Restore 30 Focus" }],
    spriteKey: undefined,
  },
  "study-snacks": {
    key: "study-snacks" as const,
    name: "Study Snacks",
    icon: "🍪",
    type: "consumable" as const,
    rarity: "common" as const,
    description: "A tasty treat that restores stamina.",
    effects: [{ stat: "stamina", value: 20, description: "Restore 20 Stamina" }],
    spriteKey: undefined,
  },
  "cosmic-dash": {
    key: "cosmic-dash" as const,
    name: "Cosmic Dash",
    icon: "💨",
    type: "power-up" as const,
    rarity: "rare" as const,
    description: "Temporarily boosts exploration speed.",
    effects: [{ stat: "speed", value: 10, description: "+10 Speed for one mission" }],
    spriteKey: undefined,
  },
  "comet-companion": {
    key: "comet-companion" as const,
    name: "Comet Companion",
    icon: "🐱",
    type: "pet" as const,
    rarity: "legendary" as const,
    description: "A loyal comet sprite that orbits the avatar.",
    equipSlot: "companion" as const,
    spriteKey: "companion_comet_sprite",
    effects: [{ stat: "companionship", value: 8, description: "+8 Morale" }],
  },
  "victory-trophy": {
    key: "victory-trophy" as const,
    name: "Victory Trophy",
    icon: "🏆",
    type: "trophy" as const,
    rarity: "rare" as const,
    description: "Awarded for conquering the Pixel Pentathlon.",
    spriteKey: "decor_victory_trophy",
  },
  "pixel-fern": {
    key: "pixel-fern" as const,
    name: "Pixel Fern",
    icon: "🌿",
    type: "decor" as const,
    rarity: "common" as const,
    description: "A low-maintenance, glow-in-the-dark fern.",
    spriteKey: "decor_pixel_fern",
  },
  "arcade-terminal": {
    key: "arcade-terminal" as const,
    name: "Arcade Terminal",
    icon: "🕹️",
    type: "decor" as const,
    rarity: "epic" as const,
    description: "A retro terminal for practicing mini-games.",
    spriteKey: "decor_arcade_terminal",
  },
} satisfies Record<string, ItemTemplate>;

export type ItemTemplateKey = keyof typeof ITEM_LIBRARY;

type InventoryAction =
  | { type: "MOVE_ITEM"; from: InventoryLocation; to: InventoryLocation }
  | { type: "GRANT_CUSTOM_ITEM"; item: InventoryItem }
  | { type: "SET_TUTORIAL"; payload: Partial<TutorialState> }
  | { type: "USE_QUICK_ITEM"; index: number }
  | { type: "PLACE_DECORATION"; itemId: string }
  | { type: "REMOVE_DECORATION"; placementId: string }
  | { type: "UPDATE_DECORATION_POSITION"; placementId: string; position: { x: number; y: number } }
  | { type: "RESET_MASCOT_LAYOUT" }
  | { type: "HYDRATE"; state: InventoryState };

const cloneState = (state: InventoryState): InventoryState => ({
  ...state,
  backpack: [...state.backpack],
  equipment: { ...state.equipment },
  quickSlots: [...state.quickSlots],
  mascotRoom: {
    decorations: state.mascotRoom.decorations.map((decoration) => ({ ...decoration })),
  },
});

const findEmptyBackpackIndex = (state: InventoryState) => state.backpack.findIndex((slot) => slot === null);

const ensureBackpackCapacity = (state: InventoryState) => {
  if (state.backpack.length < DEFAULT_BACKPACK_SIZE) {
    const missing = DEFAULT_BACKPACK_SIZE - state.backpack.length;
    state.backpack = [...state.backpack, ...Array(missing).fill(null)];
  }
};

const getItemIdAtLocation = (state: InventoryState, location: InventoryLocation): string | null => {
  switch (location.type) {
    case "backpack":
      return state.backpack[location.index] ?? null;
    case "quickbar":
      return state.quickSlots[location.index] ?? null;
    case "equipment":
      return state.equipment[location.slot] ?? null;
    default:
      return null;
  }
};

const setItemIdAtLocation = (state: InventoryState, location: InventoryLocation, itemId: string | null) => {
  switch (location.type) {
    case "backpack":
      state.backpack[location.index] = itemId;
      break;
    case "quickbar":
      state.quickSlots[location.index] = itemId;
      break;
    case "equipment":
      state.equipment[location.slot] = itemId;
      break;
  }
};

const removeItemFromAll = (state: InventoryState, itemId: string) => {
  let removed = false;

  state.backpack = state.backpack.map((slot) => {
    if (slot === itemId) {
      removed = true;
      return null;
    }
    return slot;
  });

  (Object.keys(state.equipment) as EquipmentSlot[]).forEach((slot) => {
    if (state.equipment[slot] === itemId) {
      state.equipment[slot] = null;
      removed = true;
    }
  });

  state.quickSlots = state.quickSlots.map((slot) => {
    if (slot === itemId) {
      removed = true;
      return null;
    }
    return slot;
  });

  if (state.mascotRoom.decorations.some((dec) => dec.itemId === itemId)) {
    state.mascotRoom.decorations = state.mascotRoom.decorations.filter((dec) => dec.itemId !== itemId);
    removed = true;
  }

  return removed;
};

const canAcceptItemAt = (state: InventoryState, item: InventoryItem, location: InventoryLocation) => {
  if (!item) return false;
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

const createItemFromTemplate = (
  key: ItemTemplateKey,
  overrides?: Partial<Omit<InventoryItem, "id" | "key">>,
): InventoryItem => {
  const template = ITEM_LIBRARY[key];
  const id = generateId();
  return {
    id,
    ...template,
    ...overrides,
    key,
  };
};

const DEFAULT_DECORATIONS: MascotDecoration[] = [
  { id: "placement-1", itemId: "decor-victory", x: 12, y: 68 },
  { id: "placement-2", itemId: "decor-fern", x: 70, y: 72 },
  { id: "placement-3", itemId: "decor-arcade", x: 40, y: 58 },
];

const createDefaultState = (): InventoryState => {
  const sword = createItemFromTemplate("starlight-sword");
  const circlet = createItemFromTemplate("aurora-circlet");
  const cloak = createItemFromTemplate("nebula-cloak");
  const tonicPack = createItemFromTemplate("focus-tonic");
  const tonicQuick = createItemFromTemplate("focus-tonic");
  const snacksPack = createItemFromTemplate("study-snacks");
  const snacksQuick = createItemFromTemplate("study-snacks");
  const dashQuick = createItemFromTemplate("cosmic-dash");
  const companion = createItemFromTemplate("comet-companion");
  const trophy = { ...createItemFromTemplate("victory-trophy"), id: "decor-victory" };
  const fern = { ...createItemFromTemplate("pixel-fern"), id: "decor-fern" };
  const arcade = { ...createItemFromTemplate("arcade-terminal"), id: "decor-arcade" };

  const itemsById: Record<string, InventoryItem> = {
    [sword.id]: sword,
    [circlet.id]: circlet,
    [cloak.id]: cloak,
    [tonicPack.id]: tonicPack,
    [tonicQuick.id]: tonicQuick,
    [snacksPack.id]: snacksPack,
    [snacksQuick.id]: snacksQuick,
    [dashQuick.id]: dashQuick,
    [companion.id]: companion,
    [trophy.id]: trophy,
    [fern.id]: fern,
    [arcade.id]: arcade,
  };

  const backpack: (string | null)[] = Array(DEFAULT_BACKPACK_SIZE).fill(null);
  backpack[0] = sword.id;
  backpack[1] = tonicPack.id;
  backpack[2] = snacksPack.id;

  const equipment: Record<EquipmentSlot, string | null> = {
    head: circlet.id,
    body: cloak.id,
    hand: null,
    companion: companion.id,
  };

  const quickSlots: (string | null)[] = Array(DEFAULT_QUICK_SLOTS).fill(null);
  quickSlots[0] = tonicQuick.id;
  quickSlots[1] = snacksQuick.id;
  quickSlots[2] = dashQuick.id;

  return {
    itemsById,
    backpack,
    equipment,
    quickSlots,
    mascotRoom: {
      decorations: DEFAULT_DECORATIONS.map((dec) => ({ ...dec })),
    },
    tutorial: {
      inventorySeen: false,
      mascotSeen: false,
      quickbarUsed: false,
    },
  };
};

const hydrateState = (state: unknown): InventoryState => {
  const defaults = createDefaultState();
  if (!state || typeof state !== "object") {
    return defaults;
  }

  try {
    const parsed = state as InventoryState;
    const itemsById = parsed.itemsById ?? defaults.itemsById;
    const backpackSource = parsed.backpack ?? defaults.backpack;
    const equipmentSource = parsed.equipment ?? defaults.equipment;
    const quickSlotsSource = parsed.quickSlots ?? defaults.quickSlots;
    const mascotRoom = parsed.mascotRoom ?? defaults.mascotRoom;
    const tutorial = parsed.tutorial ?? defaults.tutorial;

    const backpack = [...backpackSource];
    while (backpack.length < DEFAULT_BACKPACK_SIZE) {
      backpack.push(null);
    }

    const quickSlots = [...quickSlotsSource];
    while (quickSlots.length < DEFAULT_QUICK_SLOTS) {
      quickSlots.push(null);
    }

    const equipment: Record<EquipmentSlot, string | null> = {
      head: equipmentSource.head ?? null,
      body: equipmentSource.body ?? null,
      hand: equipmentSource.hand ?? null,
      companion: equipmentSource.companion ?? null,
    };

    return {
      itemsById: Object.keys(itemsById).length ? itemsById : defaults.itemsById,
      backpack: backpack.length ? backpack : defaults.backpack,
      equipment,
      quickSlots: quickSlots.length ? quickSlots : defaults.quickSlots,
      mascotRoom: {
        decorations:
          mascotRoom?.decorations?.length
            ? mascotRoom.decorations.map((dec) => ({ ...dec }))
            : defaults.mascotRoom.decorations,
      },
      tutorial,
    };
  } catch (error) {
    console.error("Failed to hydrate inventory state", error);
    return defaults;
  }
};

const inventoryReducer = (state: InventoryState, action: InventoryAction): InventoryState => {
  switch (action.type) {
    case "HYDRATE":
      return action.state;
    case "MOVE_ITEM": {
      const { from, to } = action;
      if (from.type === to.type && "slot" in from && "slot" in to && from.slot === to.slot) {
        return state;
      }
      if (from.type === "backpack" && to.type === "backpack" && from.index === to.index) {
        return state;
      }
      if (from.type === "quickbar" && to.type === "quickbar" && from.index === to.index) {
        return state;
      }

      const sourceItemId = getItemIdAtLocation(state, from);
      if (!sourceItemId) {
        return state;
      }
      const item = state.itemsById[sourceItemId];
      if (!item || !canAcceptItemAt(state, item, to)) {
        return state;
      }

      const targetItemId = getItemIdAtLocation(state, to);

      const draft = cloneState(state);
      setItemIdAtLocation(draft, from, null);

      if (targetItemId) {
        const targetItem = draft.itemsById[targetItemId];
        if (!targetItem) {
          return state;
        }

        setItemIdAtLocation(draft, to, null);

        if (canAcceptItemAt(draft, targetItem, from)) {
          setItemIdAtLocation(draft, from, targetItemId);
        } else {
          const emptyIndex = findEmptyBackpackIndex(draft);
          if (emptyIndex !== -1) {
            draft.backpack[emptyIndex] = targetItemId;
          } else {
            draft.backpack = [...draft.backpack, targetItemId];
          }
        }
      }

      setItemIdAtLocation(draft, to, sourceItemId);
      return draft;
    }

    case "GRANT_CUSTOM_ITEM": {
      const draft = cloneState(state);
      draft.itemsById[action.item.id] = action.item;
      const emptyIndex = findEmptyBackpackIndex(draft);
      if (emptyIndex !== -1) {
        draft.backpack[emptyIndex] = action.item.id;
      } else {
        draft.backpack = [...draft.backpack, action.item.id];
      }
      return draft;
    }
    case "SET_TUTORIAL": {
      return {
        ...state,
        tutorial: {
          ...state.tutorial,
          ...action.payload,
        },
      };
    }
    case "USE_QUICK_ITEM": {
      const itemId = state.quickSlots[action.index];
      if (!itemId) {
        return state;
      }
      const draft = cloneState(state);
      removeItemFromAll(draft, itemId);
      delete draft.itemsById[itemId];
      return draft;
    }
    case "PLACE_DECORATION": {
      const item = state.itemsById[action.itemId];
      if (!item || (item.type !== "decor" && item.type !== "trophy" && item.type !== "pet")) {
        return state;
      }
      if (state.mascotRoom.decorations.some((dec) => dec.itemId === item.id)) {
        return state;
      }
      const draft = cloneState(state);
      removeItemFromAll(draft, item.id);
      draft.mascotRoom.decorations.push({
        id: generateId(),
        itemId: item.id,
        x: 20 + draft.mascotRoom.decorations.length * 18,
        y: 60,
      });
      return draft;
    }
    case "REMOVE_DECORATION": {
      const placement = state.mascotRoom.decorations.find((dec) => dec.id === action.placementId);
      if (!placement) {
        return state;
      }
      const draft = cloneState(state);
      draft.mascotRoom.decorations = draft.mascotRoom.decorations.filter((dec) => dec.id !== action.placementId);
      const itemId = placement.itemId;
      if (!draft.itemsById[itemId]) {
        return state;
      }
      const emptyIndex = findEmptyBackpackIndex(draft);
      if (emptyIndex !== -1) {
        draft.backpack[emptyIndex] = itemId;
      } else {
        draft.backpack = [...draft.backpack, itemId];
      }
      return draft;
    }
    case "UPDATE_DECORATION_POSITION": {
      const draft = cloneState(state);
      draft.mascotRoom.decorations = draft.mascotRoom.decorations.map((dec) =>
        dec.id === action.placementId
          ? {
              ...dec,
              x: Math.min(90, Math.max(0, action.position.x)),
              y: Math.min(90, Math.max(0, action.position.y)),
            }
          : dec,
      );
      return draft;
    }
    case "RESET_MASCOT_LAYOUT": {
      const draft = cloneState(state);
      draft.mascotRoom.decorations = DEFAULT_DECORATIONS.map((dec) => ({ ...dec }));
      return draft;
    }
    default:
      return state;
  }
};

interface InventoryContextValue {
  itemsById: Record<string, InventoryItem>;
  backpack: (string | null)[];
  equipment: Record<EquipmentSlot, string | null>;
  quickSlots: (string | null)[];
  mascotRoom: MascotRoomState;
  tutorial: TutorialState;
  equipmentItems: Record<EquipmentSlot, InventoryItem | null>;
  moveItem: (from: InventoryLocation, to: InventoryLocation) => void;
  grantItem: (key: ItemTemplateKey, overrides?: Partial<Omit<InventoryItem, "id" | "key">>) => InventoryItem | null;
  grantCustomItem: (item: InventoryItem) => void;
  consumeQuickItem: (index: number) => void;
  markTutorialStep: (payload: Partial<TutorialState>) => void;
  placeDecoration: (itemId: string) => void;
  removeDecoration: (placementId: string) => void;
  updateDecorationPosition: (placementId: string, position: { x: number; y: number }) => void;
  resetMascotLayout: () => void;
  getItemById: (id: string | null | undefined) => InventoryItem | undefined;
}

const InventoryContext = createContext<InventoryContextValue | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(inventoryReducer, undefined, () => {
    if (typeof window === "undefined") {
      return createDefaultState();
    }
    const stored = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!stored) {
      return createDefaultState();
    }
    try {
      const parsed = JSON.parse(stored);
      return hydrateState(parsed);
    } catch (error) {
      console.warn("Could not parse stored inventory state", error);
      return createDefaultState();
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const moveItem = useCallback((from: InventoryLocation, to: InventoryLocation) => {
    dispatch({ type: "MOVE_ITEM", from, to });
  }, []);

  const grantItem = useCallback<InventoryContextValue["grantItem"]>((key, overrides) => {
    const item = createItemFromTemplate(key, overrides);
    dispatch({ type: "GRANT_CUSTOM_ITEM", item });
    return item;
  }, []);

  const grantCustomItem = useCallback((item: InventoryItem) => {
    dispatch({ type: "GRANT_CUSTOM_ITEM", item });
  }, []);

  const consumeQuickItem = useCallback((index: number) => {
    dispatch({ type: "USE_QUICK_ITEM", index });
  }, []);

  const markTutorialStep = useCallback((payload: Partial<TutorialState>) => {
    dispatch({ type: "SET_TUTORIAL", payload });
  }, []);

  const placeDecoration = useCallback((itemId: string) => {
    dispatch({ type: "PLACE_DECORATION", itemId });
  }, []);

  const removeDecoration = useCallback((placementId: string) => {
    dispatch({ type: "REMOVE_DECORATION", placementId });
  }, []);

  const updateDecorationPosition = useCallback((placementId: string, position: { x: number; y: number }) => {
    dispatch({ type: "UPDATE_DECORATION_POSITION", placementId, position });
  }, []);

  const resetMascotLayout = useCallback(() => {
    dispatch({ type: "RESET_MASCOT_LAYOUT" });
  }, []);

  const equipmentItems = useMemo(() => {
    const entries = Object.entries(state.equipment) as [EquipmentSlot, string | null][];
    return entries.reduce<Record<EquipmentSlot, InventoryItem | null>>((acc, [slot, itemId]) => {
      acc[slot] = itemId ? state.itemsById[itemId] ?? null : null;
      return acc;
    }, {
      head: null,
      body: null,
      hand: null,
      companion: null,
    });
  }, [state.equipment, state.itemsById]);

  const getItemById = useCallback(
    (id: string | null | undefined) => (id ? state.itemsById[id] : undefined),
    [state.itemsById],
  );

  const value: InventoryContextValue = useMemo(
    () => ({
      itemsById: state.itemsById,
      backpack: state.backpack,
      equipment: state.equipment,
      quickSlots: state.quickSlots,
      mascotRoom: state.mascotRoom,
      tutorial: state.tutorial,
      equipmentItems,
      moveItem,
      grantItem,
      grantCustomItem,
      consumeQuickItem,
      markTutorialStep,
      placeDecoration,
      removeDecoration,
      updateDecorationPosition,
      resetMascotLayout,
      getItemById,
    }),
    [
      state.itemsById,
      state.backpack,
      state.equipment,
      state.quickSlots,
      state.mascotRoom,
      state.tutorial,
      equipmentItems,
      moveItem,
      grantItem,
      grantCustomItem,
      consumeQuickItem,
      markTutorialStep,
      placeDecoration,
      removeDecoration,
      updateDecorationPosition,
      resetMascotLayout,
      getItemById,
    ],
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error("useInventory must be used within an InventoryProvider");
  }
  return context;
};

export const ITEM_KEYS = Object.keys(ITEM_LIBRARY) as ItemTemplateKey[];
