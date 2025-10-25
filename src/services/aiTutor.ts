import { buildPixelSagePrompt, fallbackTutorResponses, PixelSagePromptContext } from "@/data/aiPrompts";

export interface TutorConversationMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiTutorStreamRequest {
  userMessage: string;
  context: PixelSagePromptContext;
  conversationHistory?: TutorConversationMessage[];
  signal?: AbortSignal;
  cachedResponse?: string | null;
}

export interface AiTutorStreamMeta {
  fullText: string;
  usedFallback: boolean;
  fromCache: boolean;
  model: string;
}

export type TokenListener = (token: string) => void;

export class RateLimitError extends Error {
  constructor(message = "Pixel Sage needs a short recharge before the next chat.") {
    super(message);
    this.name = "RateLimitError";
  }
}

const RATE_LIMIT_MAX = 6;
const RATE_LIMIT_WINDOW_MS = 30_000;
const requestTimestamps: number[] = [];

const DEFAULT_MODEL = "gpt-4o-mini";
const DEFAULT_ENDPOINT = "https://api.openai.com/v1/chat/completions";

const registerCall = () => {
  const now = Date.now();
  while (requestTimestamps.length && now - requestTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
    requestTimestamps.shift();
  }

  if (requestTimestamps.length >= RATE_LIMIT_MAX) {
    throw new RateLimitError();
  }

  requestTimestamps.push(now);
};

const streamFallback = async (message: string, onToken?: TokenListener) => {
  if (!onToken) {
    return;
  }

  const particles = message.split(/(\s+)/);
  for (const particle of particles) {
    if (!particle) continue;
    onToken(particle);
    // Yield to the event loop to keep the UI responsive without forcing a delay.
    await Promise.resolve();
  }
};

const buildMessages = (
  systemPrompt: string,
  userPrompt: string,
  conversationHistory?: TutorConversationMessage[]
) => {
  const history = conversationHistory ?? [];
  return [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: userPrompt }
  ];
};

const parseOpenAIStream = async (
  response: Response,
  onToken?: TokenListener
): Promise<string> => {
  const reader = response.body?.getReader();
  if (!reader) {
    return "";
  }

  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let fullText = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const event = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf("\n\n");

      const dataLine = event
        .split("\n")
        .map((line) => line.trim())
        .find((line) => line.startsWith("data:"));

      if (!dataLine) continue;

      const data = dataLine.replace("data:", "").trim();
      if (!data || data === "[DONE]") continue;

      try {
        const parsed = JSON.parse(data);
        const token = parsed?.choices?.[0]?.delta?.content ?? "";
        if (token) {
          fullText += token;
          onToken?.(token);
        }
      } catch (error) {
        console.warn("Pixel Sage stream parse warning", error);
      }
    }
  }

  return fullText;
};

export const fetchAiTutorStream = async (
  request: AiTutorStreamRequest,
  onToken?: TokenListener
): Promise<AiTutorStreamMeta> => {
  registerCall();

  const { userMessage, context, conversationHistory, signal, cachedResponse } = request;
  const prompt = buildPixelSagePrompt(context, userMessage);
  const apiKey = import.meta.env.VITE_AI_TUTOR_API_KEY;
  const model = import.meta.env.VITE_AI_TUTOR_MODEL || DEFAULT_MODEL;
  const endpoint = import.meta.env.VITE_AI_TUTOR_API_URL || DEFAULT_ENDPOINT;

  // Guardrail: if we're offline or no API key, lean on cache or fallback stubs.
  if (!apiKey) {
    if (cachedResponse) {
      await streamFallback(cachedResponse, onToken);
      return {
        fullText: cachedResponse,
        usedFallback: true,
        fromCache: true,
        model: "cached-offline"
      };
    }

    const fallback = fallbackTutorResponses(context)[0];
    await streamFallback(fallback, onToken);
    return {
      fullText: fallback,
      usedFallback: true,
      fromCache: false,
      model: "offline-stub"
    };
  }

  const controller = new AbortController();

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", () => controller.abort(), { once: true });
    }
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        stream: true,
        temperature: 0.7,
        messages: buildMessages(prompt.systemPrompt, prompt.userPrompt, conversationHistory)
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Pixel Sage API request failed with status ${response.status}`);
    }

    const fullText = await parseOpenAIStream(response, onToken);
    return {
      fullText,
      usedFallback: false,
      fromCache: false,
      model
    };
  } catch (error) {
    if (error instanceof RateLimitError) {
      throw error;
    }

    if ((error as { name?: string }).name === "AbortError") {
      throw error;
    }

    console.warn("Pixel Sage tutor falling back due to error", error);
    const fallbackPool = fallbackTutorResponses(context);
    const fallback = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
    await streamFallback(fallback, onToken);
    return {
      fullText: fallback,
      usedFallback: true,
      fromCache: false,
      model: "fallback-stub"
    };
  }
};

export const emitTutorRecap = (
  context: PixelSagePromptContext,
  onToken?: TokenListener
) => streamFallback(fallbackTutorResponses(context)[0], onToken);
