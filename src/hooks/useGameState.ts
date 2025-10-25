import { useCallback, useMemo } from "react";
import { shallow } from "zustand/shallow";
import { useGameStore, GameStore } from "@/state/gameStore";
import { ChatMessage } from "@/types/game";

const playerProfileSelector = (state: GameStore) => ({
  profile: state.profile,
  mentor: state.mentor,
  careerPaths: state.careerPaths,
  selectCareer: state.selectCareer,
});

const avatarSelector = (state: GameStore) => ({
  avatar: state.avatar,
  mentor: state.mentor,
  chatPersona: state.social.chatPersona,
  updateAvatar: state.updateAvatar,
  setChatPersona: state.setChatPersona,
});

const questSelector = (state: GameStore) => ({
  quests: state.quests,
  getActiveQuests: state.getActiveQuests,
  getCompletedQuests: state.getCompletedQuests,
  completeQuest: state.completeQuest,
});

const wellbeingSelector = (state: GameStore) => ({
  wellbeing: state.wellbeing,
  getLatestWellbeingEntry: state.getLatestWellbeingEntry,
  logMood: state.logMood,
  streak: state.profile.streak,
});

const assessmentSelector = (state: GameStore) => ({
  assessment: state.assessment,
  recordAssessment: state.recordAssessment,
});

export const usePlayerProfile = () => useGameStore(playerProfileSelector, shallow);

export const useAvatarState = () => useGameStore(avatarSelector, shallow);

export const useQuestState = () => {
  const slice = useGameStore(questSelector, shallow);

  const activeQuests = useMemo(
    () => slice.getActiveQuests(),
    [slice.getActiveQuests, slice.quests]
  );

  const completedQuests = useMemo(
    () => slice.getCompletedQuests(),
    [slice.getCompletedQuests, slice.quests]
  );

  return {
    ...slice,
    activeQuests,
    completedQuests,
  };
};

export const useWellbeingState = () => {
  const slice = useGameStore(wellbeingSelector, shallow);

  const latestEntry = useMemo(
    () => slice.getLatestWellbeingEntry(),
    [slice.getLatestWellbeingEntry, slice.wellbeing]
  );

  return {
    ...slice,
    latestEntry,
  };
};

export const useAssessmentState = () => useGameStore(assessmentSelector, shallow);

export const useSocialState = () =>
  useGameStore(
    (state) => ({
      social: state.social,
      setChatPersona: state.setChatPersona,
      appendConversationMessage: state.appendConversationMessage,
      resetConversation: state.resetConversation,
    }),
    shallow
  );

export const useChatState = (channel?: string) => {
  const channelKey = channel ?? "general";

  const slice = useGameStore(
    useMemo(
      () =>
        (state: GameStore) => ({
          persona: state.social.chatPersona,
          messages: state.getConversation(channelKey),
          appendConversationMessage: state.appendConversationMessage,
          resetConversation: state.resetConversation,
        }),
      [channelKey]
    ),
    shallow
  );

  const appendMessage = useCallback(
    (message: Omit<ChatMessage, "id" | "timestamp"> & { id?: string; timestamp?: string }) =>
      slice.appendConversationMessage(channelKey, message),
    [channelKey, slice.appendConversationMessage]
  );

  const reset = useCallback(() => slice.resetConversation(channelKey), [channelKey, slice.resetConversation]);

  return {
    persona: slice.persona,
    messages: slice.messages,
    appendMessage,
    resetConversation: reset,
  };
};
