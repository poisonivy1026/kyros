import React, { useState, useEffect } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { EducationalVideo } from "@/components/EducationalVideo";
import { AvatarCustomization } from "@/components/AvatarCustomization";
import { AHSTest } from "@/components/AHSTest";
import { Dashboard } from "./Dashboard";
import { useAvatarState, useAssessmentState } from "@/hooks/useGameState";
import { useGameStore } from "@/state/gameStore";
import type { AvatarAppearance, AssessmentResults } from "@/types/game";

type AppStage = "loading" | "video" | "avatar" | "test" | "dashboard";

const Index = () => {
  const [currentStage, setCurrentStage] = useState<AppStage>("loading");
  const { updateAvatar } = useAvatarState();
  const { assessment } = useAssessmentState();
  const setChatPersona = useGameStore((state) => state.setChatPersona);
  const hasHydrated = useGameStore((state) => state.hasHydrated);

  useEffect(() => {
    if (hasHydrated && assessment && currentStage !== "dashboard") {
      setCurrentStage("dashboard");
    }
  }, [hasHydrated, assessment, currentStage]);

  const handleLoadingComplete = () => {
    if (assessment) {
      setCurrentStage("dashboard");
      return;
    }

    setCurrentStage("video");
  };

  const handleVideoComplete = () => {
    setCurrentStage("avatar");
  };

  const handleAvatarComplete = (config: AvatarAppearance) => {
    updateAvatar(config);
    setChatPersona(config.personality);
    setCurrentStage("test");
  };

  const handleTestComplete = (_results: AssessmentResults) => {
    setCurrentStage("dashboard");
  };

  switch (currentStage) {
    case "loading":
      return <LoadingScreen onComplete={handleLoadingComplete} />;
    case "video":
      return <EducationalVideo onComplete={handleVideoComplete} />;
    case "avatar":
      return <AvatarCustomization onComplete={handleAvatarComplete} />;
    case "test":
      return <AHSTest onComplete={handleTestComplete} />;
    case "dashboard":
      return <Dashboard />;
    default:
      return <LoadingScreen onComplete={handleLoadingComplete} />;
  }
};

export default Index;
