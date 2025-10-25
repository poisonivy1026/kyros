import type { MicrogameDefinition } from "@/data/microgames";
import type { GameCompletionPayload, GameSettings } from "@/state/game-store";

export interface MicrogameComponentProps {
  definition: MicrogameDefinition;
  settings: GameSettings;
  onComplete: (result: GameCompletionPayload) => void;
  onAbort?: () => void;
}
