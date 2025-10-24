import { useEffect } from "react";

import type { EquipmentSlot, InventoryItem } from "@/state/inventory";

export interface PhaserEquipmentPayload {
  head: string | null;
  body: string | null;
  hand: string | null;
  companion: string | null;
}

const mapEquipmentToPayload = (equipment: Record<EquipmentSlot, InventoryItem | null>): PhaserEquipmentPayload => ({
  head: equipment.head?.spriteKey ?? null,
  body: equipment.body?.spriteKey ?? null,
  hand: equipment.hand?.spriteKey ?? null,
  companion: equipment.companion?.spriteKey ?? null,
});

/**
 * Sends equipped item updates to a Phaser bridge when available. If a bridge is not present,
 * we emit a custom event so the rest of the application can hook into avatar updates without
 * throwing runtime errors in the browser.
 */
export const usePhaserCharacterSync = (equipment: Record<EquipmentSlot, InventoryItem | null>) => {
  useEffect(() => {
    const payload = mapEquipmentToPayload(equipment);

    if (typeof window === "undefined") {
      return;
    }

    const bridge = (window as unknown as {
      kyrosPhaser?: { updateCharacter?: (data: PhaserEquipmentPayload) => void };
    }).kyrosPhaser;

    if (bridge?.updateCharacter) {
      bridge.updateCharacter(payload);
    }

    window.dispatchEvent(new CustomEvent("kyros-avatar-update", { detail: payload }));
  }, [equipment]);
};
