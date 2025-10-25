import { useEffect } from "react";
import { useGameStore } from "@/state/gameStore";

export const GameStateInitializer = () => {
  const { hasHydrated, hydrateDefaults, setHasHydrated, resetGame } = useGameStore(
    (state) => ({
      hasHydrated: state.hasHydrated,
      hydrateDefaults: state.hydrateDefaults,
      setHasHydrated: state.setHasHydrated,
      resetGame: state.resetGame,
    })
  );

  useEffect(() => {
    if (!hasHydrated) {
      hydrateDefaults();
      setHasHydrated(true);
    }
  }, [hasHydrated, hydrateDefaults, setHasHydrated]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const resetHelper = () => {
      resetGame();
      console.info("Game state reset via window.kyrosResetGame helper");
    };

    (window as typeof window & { kyrosResetGame?: () => void }).kyrosResetGame = resetHelper;

    return () => {
      if ((window as typeof window & { kyrosResetGame?: () => void }).kyrosResetGame === resetHelper) {
        delete (window as typeof window & { kyrosResetGame?: () => void }).kyrosResetGame;
      }
    };
  }, [resetGame]);

  return null;
};
