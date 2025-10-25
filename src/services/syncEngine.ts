export type SyncEventType = "grade" | "focus-session" | "wellness" | "team-project";

export interface SyncEventPayload {
  subject?: string;
  score?: number;
  durationMinutes?: number;
  streakDays?: number;
  teamMembers?: string[];
  status?: "success" | "in-progress" | "pending";
  notes?: string;
}

export interface SyncEvent {
  id: string;
  type: SyncEventType;
  title: string;
  description: string;
  timestamp: string;
  payload: SyncEventPayload;
  metadata?: Record<string, unknown>;
}

export type SyncGoalCategory = "academic" | "wellness" | "teamwork" | "personal";

export interface SyncGoal {
  id: string;
  title: string;
  dueDate: string;
  description: string;
  category: SyncGoalCategory;
  targetValue?: string;
}

export interface SyncFetchResult<T> {
  data: T;
  source: "api" | "mock";
  error?: string;
}

const API_BASE = import.meta.env.VITE_SYNC_API_BASE;

const SUPPORTED_EVENT_TYPES: SyncEventType[] = [
  "grade",
  "focus-session",
  "wellness",
  "team-project",
];

const SUPPORTED_GOAL_CATEGORIES: SyncGoalCategory[] = [
  "academic",
  "wellness",
  "teamwork",
  "personal",
];

interface RawSyncEvent {
  id?: string | number;
  type?: string;
  title?: string;
  description?: string;
  timestamp?: string;
  createdAt?: string;
  occurredAt?: string;
  subject?: string;
  score?: number;
  durationMinutes?: number;
  streakDays?: number;
  teamMembers?: string[];
  status?: string;
  notes?: string;
  payload?: Partial<SyncEventPayload> & {
    type?: string;
  };
}

interface RawSyncGoal {
  id?: string | number;
  title?: string;
  description?: string;
  category?: string;
  dueDate?: string;
  due_at?: string;
  targetValue?: string;
  target_value?: string;
}

async function performRequest<T>(endpoint: string): Promise<T> {
  if (!API_BASE) {
    throw new Error("VITE_SYNC_API_BASE is not configured");
  }

  const url = `${API_BASE.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Sync API responded with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function coerceEventType(value?: string): SyncEventType {
  if (!value) return "grade";
  const normalized = value.toLowerCase();
  const match = SUPPORTED_EVENT_TYPES.find((type) => type === normalized);
  return match ?? "grade";
}

function coerceGoalCategory(value?: string): SyncGoalCategory {
  if (!value) return "academic";
  const normalized = value.toLowerCase() as SyncGoalCategory;
  return SUPPORTED_GOAL_CATEGORIES.includes(normalized)
    ? normalized
    : "academic";
}

function normalizeEvent(raw: RawSyncEvent, index: number): SyncEvent {
  const payload = {
    subject: raw.subject ?? raw.payload?.subject,
    score: raw.score ?? raw.payload?.score,
    durationMinutes: raw.durationMinutes ?? raw.payload?.durationMinutes,
    streakDays: raw.streakDays ?? raw.payload?.streakDays,
    teamMembers: raw.teamMembers ?? raw.payload?.teamMembers,
    status: (raw.status ?? raw.payload?.status) as SyncEventPayload["status"],
    notes: raw.notes ?? raw.payload?.notes,
  } satisfies SyncEventPayload;

  const timestamp =
    raw.timestamp ?? raw.createdAt ?? raw.occurredAt ?? new Date().toISOString();

  return {
    id: String(raw.id ?? `mock-${index}`),
    type: coerceEventType(raw.payload?.type ?? raw.type),
    title:
      raw.title ??
      (payload.subject
        ? `${payload.subject} milestone`
        : "Learning achievement"),
    description:
      raw.description ??
      payload.notes ??
      "An exciting real-world milestone synced into the adventure.",
    timestamp,
    payload,
    metadata: raw.payload as Record<string, unknown> | undefined,
  } satisfies SyncEvent;
}

function normalizeGoal(raw: RawSyncGoal, index: number): SyncGoal {
  const dueDate = raw.dueDate ?? raw.due_at ?? new Date().toISOString();

  return {
    id: String(raw.id ?? `mock-goal-${index}`),
    title: raw.title ?? "Upcoming milestone",
    description:
      raw.description ?? "Stay consistent to transform IRL wins into XP!",
    category: coerceGoalCategory(raw.category),
    dueDate,
    targetValue: raw.targetValue ?? raw.target_value,
  } satisfies SyncGoal;
}

function buildMockEvents(): SyncEvent[] {
  const now = Date.now();

  return [
    {
      id: "math-grade-bridge",
      type: "grade",
      title: "Math test mastered",
      description: "Scored 92% on Algebra II — the Logic Bridge is rebuilding!",
      timestamp: new Date(now - 1000 * 60 * 45).toISOString(),
      payload: {
        subject: "Mathematics",
        score: 92,
        status: "success",
        notes: "Bridge cables are tightening themselves across Math Mountain",
      },
    },
    {
      id: "focus-session-forest",
      type: "focus-session",
      title: "Deep focus sprint",
      description: "Completed a 50 minute focus session on Science revision.",
      timestamp: new Date(now - 1000 * 60 * 12).toISOString(),
      payload: {
        subject: "Science",
        durationMinutes: 50,
        status: "success",
        notes: "The mist inside Focus Forest is starting to lift.",
      },
    },
    {
      id: "wellness-breathing",
      type: "wellness",
      title: "7-day wellness streak",
      description:
        "Logged mindfulness and sleep hygiene check-ins for 7 days straight.",
      timestamp: new Date(now - 1000 * 5).toISOString(),
      payload: {
        streakDays: 7,
        status: "success",
        notes: "Mood Dragon feels calmer thanks to your consistency!",
      },
    },
  ];
}

function buildMockGoals(): SyncGoal[] {
  const now = Date.now();
  const inDays = (days: number) => new Date(now + days * 86400000).toISOString();

  return [
    {
      id: "goal-geometry-bridge",
      title: "Geometry bridge blueprint",
      description: "Finish the geometry assignment to reinforce the Logic Bridge.",
      category: "academic",
      dueDate: inDays(2),
      targetValue: "Score ≥ 85%",
    },
    {
      id: "goal-focus-potions",
      title: "Two Pomodoro brews",
      description: "Complete two 25-minute focus sessions to clear Focus Forest",
      category: "personal",
      dueDate: inDays(1),
      targetValue: "2 × 25min sessions",
    },
    {
      id: "goal-wellness-mood",
      title: "Keep mood aura glowing",
      description: "Log a mindfulness or gratitude check-in by 9pm.",
      category: "wellness",
      dueDate: inDays(0.5),
      targetValue: "1 check-in",
    },
  ];
}

export async function fetchIRLEvents(): Promise<SyncFetchResult<SyncEvent[]>> {
  try {
    const result = await performRequest<RawSyncEvent[] | { data: RawSyncEvent[] }>(
      "/events",
    );

    const rawEvents = Array.isArray(result)
      ? result
      : Array.isArray((result as { data?: RawSyncEvent[] }).data)
        ? ((result as { data?: RawSyncEvent[] }).data as RawSyncEvent[])
        : [];

    return {
      data: rawEvents.map(normalizeEvent),
      source: "api",
    } satisfies SyncFetchResult<SyncEvent[]>;
  } catch (error) {
    console.warn("Falling back to mock events", error);
    return {
      data: buildMockEvents(),
      source: "mock",
      error: error instanceof Error ? error.message : "Unknown sync error",
    } satisfies SyncFetchResult<SyncEvent[]>;
  }
}

export async function fetchUpcomingGoals(): Promise<SyncFetchResult<SyncGoal[]>> {
  try {
    const result = await performRequest<RawSyncGoal[] | { data: RawSyncGoal[] }>(
      "/goals",
    );

    const rawGoals = Array.isArray(result)
      ? result
      : Array.isArray((result as { data?: RawSyncGoal[] }).data)
        ? ((result as { data?: RawSyncGoal[] }).data as RawSyncGoal[])
        : [];

    return {
      data: rawGoals.map(normalizeGoal),
      source: "api",
    } satisfies SyncFetchResult<SyncGoal[]>;
  } catch (error) {
    console.warn("Falling back to mock goals", error);
    return {
      data: buildMockGoals(),
      source: "mock",
      error: error instanceof Error ? error.message : "Unknown sync error",
    } satisfies SyncFetchResult<SyncGoal[]>;
  }
}

export const __mockData = {
  events: buildMockEvents,
  goals: buildMockGoals,
};
