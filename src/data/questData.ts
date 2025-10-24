import type { AchievementDefinition, QuestDefinition } from "@/types/quest";

export const questDefinitions: QuestDefinition[] = [
  {
    id: "main-001",
    type: "main",
    title: "Orientation Expedition",
    summary: "Complete the onboarding rituals with your guide.",
    description:
      "Configure your avatar, finish the placement challenge, and check in with Kyros to unlock the Commons Lounge downtime block.",
    reward: {
      xp: 200,
      downtimeUnlocks: ["Commons Lounge downtime"],
      items: ["Starter gear voucher"],
    },
    objectives: [
      {
        id: "avatar-ready",
        label: "Shape your avatar",
        description: "Express yourself by completing avatar customization.",
        eventId: "avatar_customization_complete",
        target: 1,
      },
      {
        id: "placement-finished",
        label: "Finish the placement challenge",
        description: "Wrap up the adaptive placement quiz to map your starting path.",
        eventId: "placement_assessment_complete",
        target: 1,
      },
      {
        id: "companion-checkin",
        label: "Chat with Kyros",
        description: "Tap Kyros in the dashboard to log your first mentorship check-in.",
        eventId: "companion_checkin",
        target: 1,
      },
    ],
    autoActivate: true,
    order: 1,
  },
  {
    id: "main-002",
    type: "main",
    title: "Arena Initiation",
    summary: "Launch your first mission and conquer the arena micro-quiz.",
    description:
      "Explore the learning hub, start a subject mission, then clear the arena micro-quiz to unlock the Simulation Arena.",
    reward: {
      xp: 300,
      downtimeUnlocks: ["Simulation Arena access"],
      items: ["Arena keycard"],
    },
    objectives: [
      {
        id: "hub-launch",
        label: "Open a subject mission",
        description: "Select any subject card from the learning hub to begin a mission.",
        eventId: "subject_session_started",
        target: 1,
      },
      {
        id: "arena-quiz",
        label: "Win the arena micro-quiz",
        description: "Beat the knowledge check launched from the quest tracker.",
        eventId: "quest_quiz_mastery",
        target: 1,
        microgame: {
          type: "knowledge-quiz",
          title: "Arena Micro-Quiz",
          question: "Which core value keeps the Kyros Academy moving forward?",
          description: "Choose the best answer to clear the arena gates.",
          options: [
            { id: "option-1", label: "Stagnation", correct: false },
            { id: "option-2", label: "Curiosity", correct: true },
            { id: "option-3", label: "Perfection", correct: false },
          ],
        },
      },
    ],
    prerequisites: ["main-001"],
    autoActivate: true,
    order: 2,
  },
  {
    id: "side-001",
    type: "side",
    title: "Wellness Warmup",
    summary: "Balance mind and body for sharper focus.",
    description:
      "Complete a focus sprint and log a mindful break to unlock the Zen Garden downtime block.",
    reward: {
      xp: 150,
      downtimeUnlocks: ["Zen Garden break"],
      items: ["Wellness badge"],
    },
    objectives: [
      {
        id: "focus-timer",
        label: "Complete a focus timer sprint",
        description: "Launch the focus microgame and stay on task until the timer ends.",
        eventId: "focus_timer_completed",
        target: 1,
        microgame: {
          type: "focus-timer",
          title: "Focus Sprint",
          description: "Stay locked-in for a short burst to earn momentum.",
          durationSeconds: 10,
        },
      },
      {
        id: "mindful-log",
        label: "Log a mindful break",
        description: "Capture a quick reflection to keep your wellness streak alive.",
        eventId: "mindful_break_logged",
        target: 1,
        manualTriggerLabel: "Log break",
      },
    ],
    autoActivate: true,
    order: 3,
  },
  {
    id: "daily-001",
    type: "daily",
    title: "Daily Warmup",
    summary: "Kick off the day with fast wins.",
    description:
      "Mark the daily tip, complete a focus sprint, and check in with Kyros to keep your streak alive.",
    reward: {
      xp: 120,
      downtimeUnlocks: ["Arcade Corner tokens"],
      items: ["Daily boost ticket"],
    },
    objectives: [
      {
        id: "daily-tip",
        label: "Review the daily tip",
        description: "Mark the daily inspiration snippet as viewed.",
        eventId: "daily_tip_watched",
        target: 1,
        manualTriggerLabel: "Mark viewed",
      },
      {
        id: "daily-focus",
        label: "Complete a focus sprint",
        description: "Use the focus timer to lock in for the day.",
        eventId: "focus_timer_completed",
        target: 1,
      },
      {
        id: "daily-checkin",
        label: "Check in with Kyros",
        description: "Tap Kyros to log your daily mentorship moment.",
        eventId: "companion_checkin",
        target: 1,
      },
    ],
    autoActivate: true,
    repeatable: "daily",
    order: 10,
  },
];

export const achievementDefinitions: AchievementDefinition[] = [
  {
    id: "achv-001",
    title: "Avatar Artisan",
    description: "Complete your avatar customization for the first time.",
    eventId: "avatar_customization_complete",
    threshold: 1,
    xpReward: 50,
    icon: "Sparkles",
  },
  {
    id: "achv-002",
    title: "Focus Sprinter",
    description: "Finish two focus timer sprints.",
    eventId: "focus_timer_completed",
    threshold: 2,
    xpReward: 75,
    icon: "Zap",
  },
  {
    id: "achv-003",
    title: "Quest Champion",
    description: "Complete three quests to prove your dedication.",
    eventId: "quest_completed",
    threshold: 3,
    xpReward: 100,
    icon: "Trophy",
  },
];
