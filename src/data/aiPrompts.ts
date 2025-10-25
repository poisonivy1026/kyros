import { format } from "date-fns";

export type MentorTone = "exploratory" | "analytical" | "uplifting" | "grounded";

export interface MentorPersonaTheme {
  primary: string;
  accent: string;
  backgroundGradient: string;
  border: string;
  glow: string;
}

export interface MentorPersona {
  id: string;
  label: string;
  tagline: string;
  tone: MentorTone;
  voice: string;
  styleNotes: string[];
  compatibleCareers: string[];
  theme: MentorPersonaTheme;
  samplePhrases: string[];
}

export interface QuickActionPreset {
  id: string;
  label: string;
  description: string;
  hint: string;
  messageTemplate: (context: PixelSagePromptContext) => string;
  spellbookDeck?: string | ((context: PixelSagePromptContext) => string);
}

export interface PlayerPromptProfile {
  name: string;
  careerPath: string;
  level?: number;
  rankTitle?: string;
  strengths?: string[];
}

export interface QuestPromptContext {
  id: string;
  title: string;
  summary: string;
  objective: string;
  progress: number;
  reward: string;
  milestone?: string;
  powerUps?: string[];
  risks?: string[];
  suggestedDeck?: string;
}

export interface WellbeingSnapshot {
  energy: number;
  focus: number;
  mood: string;
  stressLevel: "low" | "moderate" | "elevated";
  affirmation?: string;
  lastCheckIn?: string;
}

export interface PlatformEventSummary {
  id: string;
  label: string;
  occurredAt: string;
}

export interface EncouragementMetrics {
  totalEncouragements: number;
  lastEncouragementAt?: string | null;
  achievementBadges?: string[];
}

export interface PixelSagePromptContext {
  player: PlayerPromptProfile;
  mentor: MentorPersona;
  quest: QuestPromptContext;
  wellbeing: WellbeingSnapshot;
  recentEvents: PlatformEventSummary[];
  encouragement?: EncouragementMetrics;
  requestedActionId?: string | null;
}

export interface TutorPromptPayload {
  systemPrompt: string;
  userPrompt: string;
}

export const mentorPersonas: MentorPersona[] = [
  {
    id: "nova-scout",
    label: "Nova Scout",
    tagline: "Illuminates the path for inventive technologists",
    tone: "exploratory",
    voice: "upbeat-synth",
    styleNotes: [
      "Uses cosmic imagery and playful curiosity",
      "Celebrates prototypes and iteration",
      "Encourages experimenting with mechanics"
    ],
    compatibleCareers: ["game-designer", "software-innovator", "xr-architect"],
    theme: {
      primary: "#8b5cf6",
      accent: "#22d3ee",
      backgroundGradient: "from-purple-900 via-indigo-700 to-blue-900",
      border: "border-indigo-400/60",
      glow: "shadow-[0_0_25px_rgba(139,92,246,0.45)]"
    },
    samplePhrases: [
      "Let's prototype a solution together!",
      "A tiny tweak could unlock a whole new mechanic.",
      "Your curiosity is the strongest power-up in this sector."
    ]
  },
  {
    id: "mira-visionary",
    label: "Mira Visionary",
    tagline: "Weaves stories and artistry into every challenge",
    tone: "uplifting",
    voice: "warm-chime",
    styleNotes: [
      "Paints vivid imagery and metaphors",
      "Connects quests with creative expression",
      "Balances encouragement with grounded feedback"
    ],
    compatibleCareers: ["digital-artist", "ui-ux-alchemist", "story-designer"],
    theme: {
      primary: "#f472b6",
      accent: "#facc15",
      backgroundGradient: "from-rose-900 via-fuchsia-700 to-amber-800",
      border: "border-rose-400/60",
      glow: "shadow-[0_0_25px_rgba(244,114,182,0.45)]"
    },
    samplePhrases: [
      "Your color palette for today: courage, curiosity, and a dash of rest.",
      "Let's storyboard the next move so it feels natural.",
      "Your quest rhythm is syncing beautifully—shall we add a new motif?"
    ]
  },
  {
    id: "orion-strategist",
    label: "Orion Strategist",
    tagline: "Guides analytical thinkers through complex frontiers",
    tone: "analytical",
    voice: "calm-orbit",
    styleNotes: [
      "Frames objectives as tactical missions",
      "Highlights cause-and-effect with clarity",
      "Fosters resilience through structured reflection"
    ],
    compatibleCareers: ["astro-biologist", "data-navigator", "biotech-innovator"],
    theme: {
      primary: "#38bdf8",
      accent: "#34d399",
      backgroundGradient: "from-slate-900 via-cyan-800 to-emerald-900",
      border: "border-cyan-400/60",
      glow: "shadow-[0_0_25px_rgba(56,189,248,0.45)]"
    },
    samplePhrases: [
      "Diagnostic scan complete—let's tune the next move.",
      "This quest is a systems puzzle; we'll solve it layer by layer.",
      "Steady breathing, steady progress—that's the Navigator's creed."
    ]
  }
];

export const careerMentorMap: Record<string, string> = {
  "game-designer": "nova-scout",
  "software-innovator": "nova-scout",
  "xr-architect": "nova-scout",
  "digital-artist": "mira-visionary",
  "ui-ux-alchemist": "mira-visionary",
  "story-designer": "mira-visionary",
  "astro-biologist": "orion-strategist",
  "data-navigator": "orion-strategist",
  "biotech-innovator": "orion-strategist"
};

export const quickActionPresets: QuickActionPreset[] = [
  {
    id: "explain-quest",
    label: "Explain quest",
    description: "Break down the current quest in simpler steps",
    hint: "Use when you need clarity on what to do next",
    messageTemplate: (context) =>
      `Can you walk me through the quest "${context.quest.title}" and what my next effective move should be?`
  },
  {
    id: "start-flashcards",
    label: "Start flashcards",
    description: "Launch a spellbook deck aligned with the quest",
    hint: "Perfect for short study bursts",
    spellbookDeck: (context) => context.quest.suggestedDeck || "core-insights",
    messageTemplate: (context) =>
      `Let's launch the spellbook deck for ${context.quest.title}. What key concepts should I focus on first?`
  },
  {
    id: "boost-confidence",
    label: "Boost confidence",
    description: "Ask for encouragement synced to wellbeing",
    hint: "Use when motivation dips",
    messageTemplate: (context) =>
      `I'm feeling ${context.wellbeing.mood.toLowerCase()}. Could you send me an encouragement aligned with my ${context.player.careerPath} path?`
  },
  {
    id: "plan-sprint",
    label: "Plan sprint",
    description: "Schedule a focused block with milestones",
    hint: "Use before a deep work session",
    messageTemplate: (context) =>
      `Help me plan a focused sprint for "${context.quest.title}". I have about 45 minutes—what milestones should I aim for?`
  }
];

const formatEvents = (events: PlatformEventSummary[]) =>
  events
    .slice(0, 4)
    .map((event) => `- ${event.label} (${format(new Date(event.occurredAt), "MMM d, h:mma")})`)
    .join("\n") || "- No recent platform events logged.";

export const buildPixelSagePrompt = (
  context: PixelSagePromptContext,
  userMessage: string
): TutorPromptPayload => {
  const { player, mentor, quest, wellbeing, recentEvents, encouragement, requestedActionId } = context;

  const strengthsLine = player.strengths?.length
    ? player.strengths.join(", ")
    : "emerging strengths still calibrating";
  const rankLine = player.rankTitle ? `${player.rankTitle} · ` : "";
  const actionReminder = requestedActionId
    ? `Prioritize resolving the requested quick action: ${requestedActionId}. Acknowledge the action and narrate how it shapes the guidance.`
    : "Respond organically to the learner's request while weaving in mentor persona traits.";

  const systemPrompt = `You are Pixel Sage embodying the mentor persona "${mentor.label}" (${mentor.tagline}).
Your tone is ${mentor.tone} with vocal texture ${mentor.voice}. Stay aligned with the following style anchors:
${mentor.styleNotes.map((note, index) => `${index + 1}. ${note}`).join("\n")}.

Learner profile:
- Name: ${player.name || "Adventurer"}
- Career focus: ${player.careerPath}
- ${rankLine}Level ${player.level ?? 1}
- Strengths: ${strengthsLine}
- Encouragement stats: ${(encouragement?.totalEncouragements ?? 0)} total boosts, last ping ${
    encouragement?.lastEncouragementAt ?? "not yet recorded"
  }

Quest telemetry:
- Current quest: ${quest.title}
- Objective: ${quest.objective}
- Progress: ${quest.progress}%
- Reward: ${quest.reward}
- Latest milestone: ${quest.milestone ?? "none logged"}

Wellbeing snapshot:
- Mood: ${wellbeing.mood}
- Energy: ${wellbeing.energy}/100
- Focus: ${wellbeing.focus}/100
- Stress: ${wellbeing.stressLevel}
- Affirmation anchor: ${wellbeing.affirmation ?? "Provide a fresh affirmation."}

Recent platformer events:\n${formatEvents(recentEvents)}

Guidelines:
- Use warm pixel-fantasy metaphors grounded in real study tactics.
- Surface mentor-specific catchphrases occasionally (see sample phrases).
- Offer one actionable suggestion tethered to the learner's wellbeing.
- Connect guidance back to ${player.careerPath} each time.
- ${actionReminder}
- Conclude with a short encouragement or micro-celebration.`;

  const wellbeingLine = `Mood ${wellbeing.mood} · Energy ${wellbeing.energy}% · Focus ${wellbeing.focus}%`;
  const eventsAttachment = formatEvents(recentEvents);

  const userPrompt = `Learner input: ${userMessage}
---
Context attachments:
• Quest summary: ${quest.summary}
• Immediate objective: ${quest.objective}
• Upcoming milestone: ${quest.milestone ?? "No milestone set"}
• Suggested power-ups: ${(quest.powerUps && quest.powerUps.length)
    ? quest.powerUps.join(", ")
    : "Coach should propose relevant power-ups"}
• Wellbeing: ${wellbeingLine}
• Recent events:\n${eventsAttachment}

Respond as the mentor persona ${mentor.label}, keeping replies under 180 words unless deep dive context is explicitly requested. Reflect the learner's feelings, keep narrative continuity, and encourage steady pacing.`;

  return {
    systemPrompt,
    userPrompt
  };
};

export const buildQuickActionMessage = (
  actionId: string,
  context: PixelSagePromptContext
): { message: string; preset: QuickActionPreset | undefined; selectedDeck?: string } => {
  const preset = quickActionPresets.find((action) => action.id === actionId);
  if (!preset) {
    return {
      message: `Please help with the quick action "${actionId}" using the current quest context.`,
      preset: undefined,
      selectedDeck: undefined
    };
  }

  const selectedDeck = typeof preset.spellbookDeck === "function"
    ? preset.spellbookDeck(context)
    : preset.spellbookDeck;

  return {
    message: preset.messageTemplate(context),
    preset,
    selectedDeck
  };
};

export const fallbackTutorResponses = (
  context: PixelSagePromptContext
): string[] => [
  `Signal interference detected, but I've still got guidance! Focus on "${context.quest.title}" by tackling ${context.quest.objective.toLowerCase()}. Take a ${
    context.wellbeing.energy < 40 ? "short recharge break" : "deep breath"
  } and queue up one tiny win. I'm cheering from the pixel sidelines!`,
  `Even offline, your ${context.player.careerPath} instincts shine. Sketch the next move for "${context.quest.title}" and note one question for our next sync. Remember: ${
    context.wellbeing.affirmation ?? "small steps unlock secret doors"
  }.`,
  `Connection lag can't dim your momentum. Revisit the ${context.quest.milestone ?? "latest milestone"} and celebrate a micro-achievement. When we're back online, we'll amplify the plan together.`
];
