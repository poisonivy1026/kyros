import { describe, expect, it } from "vitest";
import {
  buildPixelSagePrompt,
  fallbackTutorResponses,
  mentorPersonas,
  PixelSagePromptContext
} from "./aiPrompts";

const baseContext = (): PixelSagePromptContext => ({
  player: {
    name: "Avery",
    careerPath: "game-designer",
    level: 4,
    rankTitle: "Prototype Scout",
    strengths: ["systems thinking", "iterative testing"]
  },
  mentor: mentorPersonas[0],
  quest: {
    id: "quest-bridge",
    title: "Repair the Logic Bridge",
    summary: "Rebuild the logic pathway so the team can cross safely.",
    objective: "Stabilize the bridge sequence using fail-safe loops.",
    progress: 45,
    reward: "Unlocks Mood Dragon corridor",
    milestone: "Simulated stability at 58%",
    powerUps: ["Prototype sprint", "Debug lantern"],
    risks: ["Logic loop collapse"],
    suggestedDeck: "logic-bridge-fundamentals"
  },
  wellbeing: {
    mood: "Curious",
    energy: 72,
    focus: 64,
    stressLevel: "moderate",
    affirmation: "Small wins unlock secret doors",
    lastCheckIn: new Date().toISOString()
  },
  recentEvents: [
    { id: "evt-1", label: "Unlocked Logic Mountains checkpoint", occurredAt: new Date().toISOString() },
    { id: "evt-2", label: "Logged mindful streak day 5", occurredAt: new Date().toISOString() }
  ],
  encouragement: {
    totalEncouragements: 2,
    lastEncouragementAt: new Date().toISOString(),
    achievementBadges: ["first-boost"]
  }
});

describe("buildPixelSagePrompt", () => {
  it("weaves player career, mentor persona, and quest objective into the system prompt", () => {
    const context = baseContext();
    const { systemPrompt } = buildPixelSagePrompt(context, "How do I stabilise the bridge?");

    expect(systemPrompt).toContain(context.player.careerPath);
    expect(systemPrompt).toContain(context.mentor.label);
    expect(systemPrompt).toContain(context.quest.objective);
    expect(systemPrompt).toContain(`Progress: ${context.quest.progress}%`);
    expect(systemPrompt).toContain(`Strengths: ${context.player.strengths?.join(", ")}`);
  });

  it("threads quest summary, milestone, and wellbeing snapshot into the user prompt", () => {
    const context = baseContext();
    const { userPrompt } = buildPixelSagePrompt(context, "Can you recap my next move?");

    expect(userPrompt).toContain(context.quest.summary);
    expect(userPrompt).toContain(context.quest.milestone ?? "");
    expect(userPrompt).toContain(`${context.wellbeing.energy}%`);
    expect(userPrompt).toContain(context.quest.powerUps[0]);
    expect(userPrompt).toContain(context.recentEvents[0].label);
  });

  it("reinforces quick action requests inside the system prompt guidance", () => {
    const context = { ...baseContext(), requestedActionId: "explain-quest" as const };
    const { systemPrompt } = buildPixelSagePrompt(context, "Quick breakdown, please");

    expect(systemPrompt).toContain("explain-quest");
    expect(systemPrompt).toMatch(/Prioritize resolving the requested quick action/i);
  });
});

describe("fallbackTutorResponses", () => {
  it("references quest title and adapts encouragement for low energy", () => {
    const context = baseContext();
    context.wellbeing.energy = 30;
    const responses = fallbackTutorResponses(context);

    expect(responses.length).toBeGreaterThan(0);
    expect(responses[0]).toContain(context.quest.title);
    expect(responses.join(" ")).toMatch(/recharge|break|breath/i);
  });
});
