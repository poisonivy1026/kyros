export type MicrogameType = "rhythm" | "logic" | "memory" | "focus";
export type TriggerContext =
  | "platformer"
  | "quest"
  | "spellbook"
  | "desktop"
  | "sage";

export interface MicrogameReward {
  xp: number;
  inventory?: string[];
  buff?: {
    id: string;
    name: string;
    description: string;
    duration: string;
  };
  achievement?: string;
}

export interface MicrogameDefinition {
  id: string;
  name: string;
  subtitle: string;
  type: MicrogameType;
  subjects: string[];
  careers: string[];
  description: string;
  difficulty: "easy" | "moderate" | "hard";
  reward: MicrogameReward;
  trigger: {
    context: TriggerContext;
    description: string;
    location?: string;
  };
  durationSeconds: number;
  accessibilityNotes: string[];
  analyticsTag: string;
}

export const microgameDefinitions: MicrogameDefinition[] = [
  {
    id: "rhythm-harmonic-hike",
    name: "Harmonic Hike",
    subtitle: "Keep the beat to cross the Echo Bridge",
    type: "rhythm",
    subjects: ["music", "performing-arts"],
    careers: ["Sound Engineer", "Performer", "Composer"],
    description:
      "Match the crystalline beat pulses to stabilize the bridge resonance and guide your party safely across.",
    difficulty: "moderate",
    reward: {
      xp: 65,
      inventory: ["Tempo Token"],
      buff: {
        id: "beat-sense",
        name: "Beat Sense",
        description: "Improves rhythm timing windows during the next mission.",
        duration: "1 quest",
      },
      achievement: "Echo Bridge Maestro",
    },
    trigger: {
      context: "platformer",
      description: "Portal nodes inside the Crystal Caverns play a synced beat.",
      location: "Crystal Caverns Portal",
    },
    durationSeconds: 90,
    accessibilityNotes: [
      "Visual rhythm pulses paired with optional audio cues.",
      "Supports spacebar or on-screen tap controls.",
    ],
    analyticsTag: "platformer.rhythm",
  },
  {
    id: "logic-gate-bridge",
    name: "Circuit Sigil",
    subtitle: "Re-route the logic gates to restore power",
    type: "logic",
    subjects: ["coding", "science", "mathematics"],
    careers: ["Systems Architect", "Robotics Engineer"],
    description:
      "Solve a multi-step puzzle that aligns elemental runes with logic gate constraints to reopen the bridge circuitry.",
    difficulty: "hard",
    reward: {
      xp: 85,
      inventory: ["Architect Rune"],
      buff: {
        id: "logic-insight",
        name: "Logic Insight",
        description: "Unlocks advanced hints for STEM quests.",
        duration: "Until logout",
      },
    },
    trigger: {
      context: "quest",
      description: "Triggered by Pixel Sage recommendations during complex quests.",
      location: "Quest Step: Restore the Sky Relay",
    },
    durationSeconds: 120,
    accessibilityNotes: [
      "Supports keyboard-only selection and descriptive narration.",
      "Drag interactions mirrored with tap-to-select ordering.",
    ],
    analyticsTag: "quest.logic",
  },
  {
    id: "memory-rune-recall",
    name: "Rune Recall",
    subtitle: "Memorize the ancient glyph sequence",
    type: "memory",
    subjects: ["literature", "history"],
    careers: ["Archivist", "Curator", "Anthropologist"],
    description:
      "Flip sigil cards and find pairs before the starlight fades to keep the Spellbook resonance active.",
    difficulty: "easy",
    reward: {
      xp: 40,
      inventory: ["Luminescent Bookmark"],
      achievement: "Rune Whisperer",
    },
    trigger: {
      context: "spellbook",
      description: "Appears when completing a spellbook research strand.",
      location: "Spellbook Study Alcove",
    },
    durationSeconds: 75,
    accessibilityNotes: [
      "High-contrast glyphs with optional reduced motion flips.",
      "Cards labeled for screen reader friendly navigation.",
    ],
    analyticsTag: "spellbook.memory",
  },
  {
    id: "focus-starlight-precision",
    name: "Starlight Focus",
    subtitle: "Anchor the starlight beam at the precise moment",
    type: "focus",
    subjects: ["mindfulness", "wellbeing"],
    careers: ["Pilot", "Medic"],
    description:
      "Lock in a timing beam by clicking during the calm window while ignoring drifting distractions.",
    difficulty: "moderate",
    reward: {
      xp: 55,
      inventory: ["Focus Crystal"],
      buff: {
        id: "steady-hands",
        name: "Steady Hands",
        description: "Reduces distraction intensity for one session.",
        duration: "1 session",
      },
    },
    trigger: {
      context: "desktop",
      description: "Desktop World mindfulness nodes trigger the focus pulse.",
      location: "Desktop Board: Aurora Node",
    },
    durationSeconds: 60,
    accessibilityNotes: [
      "Reduced flashing with neurodiversity settings enabled.",
      "Supports keyboard and adaptive switch activation.",
    ],
    analyticsTag: "desktop.focus",
  },
];

export const getMicrogameById = (id: string) =>
  microgameDefinitions.find((definition) => definition.id === id);

export const getMicrogamesForSubject = (subject: string) =>
  microgameDefinitions.filter((definition) =>
    definition.subjects.includes(subject)
  );

export const getMicrogamesByTriggerContext = (context: TriggerContext) =>
  microgameDefinitions.filter(
    (definition) => definition.trigger.context === context
  );

export const createMicrogameAttemptId = () =>
  `attempt-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
