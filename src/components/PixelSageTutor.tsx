import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";
import { fetchAiTutorStream, RateLimitError } from "@/services/aiTutor";
import { buildQuickActionMessage } from "@/data/aiPrompts";
import {
  Activity,
  AlertTriangle,
  Bot,
  BookOpen,
  Clock,
  RefreshCcw,
  Send,
  Sparkles,
  Stars,
  Target,
  User,
  WifiOff,
  Zap,
  Wand2,
  Flame
} from "lucide-react";

interface PixelSageTutorProps {
  initialTopic?: string | null;
  onClose: () => void;
}

type ChatRole = "user" | "assistant" | "system";

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  actionId?: string;
  isStreaming?: boolean;
  usedFallback?: boolean;
  isCached?: boolean;
}

interface SendOptions {
  actionId?: string;
  selectedDeck?: string;
  trackAction?: boolean;
}

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const MAX_MESSAGE_LENGTH = 800;

export const PixelSageTutor: React.FC<PixelSageTutorProps> = ({ initialTopic, onClose }) => {
  const {
    state,
    promptContext,
    mentorOptions,
    quickActions,
    setMentorPersona,
    recordEncouragement,
    cacheTutorResponse,
    logPlatformEvent,
    launchSpellbookDeck,
    recordQuickAction,
    updateWellbeing,
    recordFallback
  } = useGameStore();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryPayload, setRetryPayload] = useState<{ content: string; options?: SendOptions } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const initialisedRef = useRef(false);
  const messagesRef = useRef<ChatMessage[]>([]);

  const { mentor, activeQuest, wellbeing, ai } = state;
  const cachedResponse = ai.lastResponse;

  useEffect(() => {
    messagesRef.current = messages;
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (initialisedRef.current) {
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: "system",
          content: `${mentor.label}'s voice engaged. Expect ${mentor.tone} guidance with ${mentor.voice} flair.`,
          createdAt: new Date().toISOString()
        }
      ]);
      return;
    }

    const welcome: ChatMessage = {
      id: createId(),
      role: "assistant",
      content: `Hey ${promptContext.player.name}! I'm ${mentor.label}, synced to your ${promptContext.player.careerPath} quest "${activeQuest.title}". Ready to map out your next move?`,
      createdAt: new Date().toISOString()
    };

    const initialMessages: ChatMessage[] = [welcome];

    if (cachedResponse) {
      initialMessages.push({
        id: createId(),
        role: "assistant",
        content: cachedResponse,
        createdAt: new Date().toISOString(),
        isCached: true
      });
    }

    setMessages(initialMessages);
    if (initialTopic) {
      setInput(`Can we connect ${initialTopic} to my current quest?`);
    }
    initialisedRef.current = true;
  }, [mentor, promptContext.player.name, promptContext.player.careerPath, activeQuest.title, cachedResponse, initialTopic]);

  const themeClasses = useMemo(
    () => ({
      gradient: mentor.theme.backgroundGradient,
      border: mentor.theme.border,
      glow: mentor.theme.glow,
      accent: mentor.theme.accent,
      primary: mentor.theme.primary
    }),
    [mentor.theme]
  );

  const handleSend = useCallback(
    async (content: string, options: SendOptions = {}) => {
      const trimmed = content.trim();
      if (!trimmed) return;

      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        toast({
          title: "Message too long",
          description: "Try shortening your request so Pixel Sage can respond faster.",
          variant: "destructive"
        });
        return;
      }

      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      setError(null);
      setInput("");
      setRetryPayload(null);

      const timestamp = new Date().toISOString();
      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: trimmed,
        createdAt: timestamp,
        actionId: options.actionId
      };

      const assistantId = createId();
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
        isStreaming: true,
        actionId: options.actionId
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setIsStreaming(true);

      const conversationHistory = [
        ...messagesRef.current
          .filter((msg) => msg.role === "user" || msg.role === "assistant")
          .map((msg) => ({ role: msg.role as "user" | "assistant", content: msg.content })),
        { role: "user" as const, content: trimmed }
      ];

      let assembled = "";
      try {
        const meta = await fetchAiTutorStream(
          {
            userMessage: trimmed,
            context: { ...promptContext, requestedActionId: options.actionId ?? null },
            conversationHistory,
            signal: controller.signal,
            cachedResponse
          },
          (token) => {
            assembled += token;
            setMessages((prev) =>
              prev.map((message) =>
                message.id === assistantId
                  ? {
                      ...message,
                      content: assembled
                    }
                  : message
              )
            );
          }
        );

        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content: meta.fullText,
                  isStreaming: false,
                  usedFallback: meta.usedFallback
                }
              : message
          )
        );

        cacheTutorResponse(meta.fullText);

        if (meta.usedFallback) {
          recordFallback();
        } else {
          recordEncouragement();
        }

        if (options.trackAction !== false && options.actionId) {
          recordQuickAction(options.actionId);
          logPlatformEvent(`Quick action completed: ${options.actionId}`, "action");
        }

        if (options.trackAction !== false && options.selectedDeck) {
          launchSpellbookDeck(options.selectedDeck);
          logPlatformEvent(`Spellbook deck primed: ${options.selectedDeck}`, "spellbook");
        }
      } catch (err) {
        if (err instanceof RateLimitError) {
          setError(err.message);
          setRetryPayload({ content: trimmed, options });
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    isStreaming: false,
                    usedFallback: true,
                    content: err.message
                  }
                : message
            )
          );
        } else if ((err as { name?: string }).name === "AbortError") {
          // Swallow aborts quietly
        } else {
          const fallbackMessage = "Pixel Sage hit a connection snag. Let's retry when you're ready.";
          setError(fallbackMessage);
          setRetryPayload({ content: trimmed, options });
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    isStreaming: false,
                    usedFallback: true,
                    content: fallbackMessage
                  }
                : message
            )
          );
          recordFallback();
        }
      } finally {
        setIsStreaming(false);
        controllerRef.current = null;
      }
    },
    [cacheTutorResponse, cachedResponse, launchSpellbookDeck, logPlatformEvent, promptContext, recordEncouragement, recordFallback, recordQuickAction, toast]
  );

  const handleQuickAction = (actionId: string) => {
    const { message, selectedDeck } = buildQuickActionMessage(actionId, promptContext);
    const preset = quickActions.find((action) => action.id === actionId);

    setMessages((prev) => [
      ...prev,
      {
        id: createId(),
        role: "system",
        content: `Quick action triggered: ${preset?.label ?? actionId}.`,
        createdAt: new Date().toISOString(),
        actionId
      }
    ]);

    recordQuickAction(actionId);
    logPlatformEvent(`Quick action armed: ${preset?.label ?? actionId}`, "action");

    if (selectedDeck) {
      launchSpellbookDeck(selectedDeck);
      logPlatformEvent(`Spellbook deck primed: ${selectedDeck}`, "spellbook");
    }

    void handleSend(message, { actionId, selectedDeck, trackAction: false });
  };

  const handleRetry = () => {
    if (!retryPayload) return;
    void handleSend(retryPayload.content, retryPayload.options);
  };

  const handleMentorChange = (value: string) => {
    setMentorPersona(value);
    toast({
      title: "Mentor voice updated",
      description: `${mentorOptions.find((option) => option.id === value)?.label ?? "New mentor"} synced to your career path.`
    });
  };

  const activeDeck = state.spellbook.activeDeck ? state.spellbook.decks[state.spellbook.activeDeck] : null;

  return (
    <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm px-4 py-6 overflow-y-auto">
      <div
        className={cn(
          "mx-auto grid w-full max-w-6xl gap-6 rounded-3xl border-2 p-6 shadow-2xl",
          "bg-gradient-to-br",
          themeClasses.gradient,
          themeClasses.border,
          themeClasses.glow
        )}
      >
        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <Card className="card-pixel flex h-[80vh] flex-col border-primary/40 bg-background/90">
            <CardHeader className="border-b border-primary/30 pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-3 font-pixel text-xl text-primary">
                    <Sparkles className="text-accent" />
                    Pixel Sage · {mentor.label}
                  </CardTitle>
                  <p className="font-retro text-xs text-muted-foreground">
                    {mentor.tagline}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-retro text-muted-foreground">
                    <Badge variant="outline" className="border-primary/40 text-[10px] text-primary">
                      Tone: {mentor.tone}
                    </Badge>
                    <Badge variant="outline" className="border-primary/40 text-[10px] text-primary">
                      Voice: {mentor.voice}
                    </Badge>
                    <Badge variant="outline" className="border-primary/40 text-[10px] text-primary">
                      Career: {promptContext.player.careerPath}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Select value={mentor.id} onValueChange={handleMentorChange}>
                    <SelectTrigger className="font-retro text-xs">
                      <SelectValue placeholder="Mentor persona" />
                    </SelectTrigger>
                    <SelectContent>
                      {mentorOptions.map((persona) => (
                        <SelectItem key={persona.id} value={persona.id} className="font-retro text-xs">
                          {persona.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="sm" onClick={onClose} className="font-retro text-xs">
                    Close
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-4 p-4">
              {error && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={16} />
                      <span className="font-retro">{error}</span>
                    </div>
                    {retryPayload && (
                      <Button variant="outline" size="sm" onClick={handleRetry} className="font-retro text-xs">
                        <RefreshCcw size={14} /> Retry
                      </Button>
                    )}
                  </div>
                </div>
              )}

              <ScrollArea className="flex-1 pr-3">
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isUser = message.role === "user";
                    const isAssistant = message.role === "assistant";
                    const isSystem = message.role === "system";

                    return (
                      <div
                        key={message.id}
                        className={cn("flex", {
                          "justify-end": isUser,
                          "justify-center": isSystem,
                          "justify-start": isAssistant && !isSystem
                        })}
                      >
                        <div
                          className={cn(
                            "max-w-[80%] rounded-lg border border-primary/20 p-3 shadow-sm",
                            isUser && "bg-primary text-primary-foreground",
                            isAssistant && !message.usedFallback && "bg-background/80",
                            isAssistant && message.usedFallback && "bg-amber-900/40 text-amber-100 border-amber-400/40",
                            isSystem && "bg-muted/60 text-muted-foreground"
                          )}
                        >
                          <div className="flex items-start gap-2">
                            {isAssistant && <Bot size={16} className="mt-1 text-primary" />}
                            {isUser && <User size={16} className="mt-1" />}
                            {isSystem && <Stars size={16} className="mt-1 text-accent" />}
                            <div className="space-y-2">
                              <p className="font-retro text-sm leading-relaxed whitespace-pre-wrap">
                                {message.content}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 text-[10px] font-retro uppercase tracking-wide text-muted-foreground">
                                <span>{new Date(message.createdAt).toLocaleTimeString()}</span>
                                {message.usedFallback && (
                                  <Badge variant="outline" className="border-amber-400/60 text-amber-200">
                                    <WifiOff size={10} className="mr-1" /> Offline Mode
                                  </Badge>
                                )}
                                {message.isCached && (
                                  <Badge variant="outline" className="border-teal-400/60 text-teal-200">
                                    Cached guidance
                                  </Badge>
                                )}
                                {message.actionId && (
                                  <Badge variant="outline" className="border-primary/60 text-primary">
                                    {message.actionId}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={scrollRef} />
                </div>
              </ScrollArea>

              <div className="rounded-lg border border-primary/40 bg-background/80 p-3">
                <Textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Share your question or ask Pixel Sage for a new quest strategy..."
                  className="min-h-[90px] font-retro"
                  disabled={isStreaming}
                  maxLength={MAX_MESSAGE_LENGTH}
                />
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-[11px] font-retro text-muted-foreground">
                    {input.length}/{MAX_MESSAGE_LENGTH} chars
                  </div>
                  <Button
                    onClick={() => void handleSend(input)}
                    disabled={!input.trim() || isStreaming}
                    variant="pixel"
                    className="px-4"
                  >
                    <Send size={16} />
                    Send
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex h-[80vh] flex-col gap-4">
            <Card className="card-pixel border-primary/40 bg-background/90">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-pixel text-sm">
                  <Target size={16} className="text-primary" /> Current Quest
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 font-retro text-xs text-muted-foreground">
                <div>
                  <h3 className="text-sm font-semibold text-primary">{activeQuest.title}</h3>
                  <p>{activeQuest.summary}</p>
                </div>
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-primary">
                  <p className="text-[11px] uppercase tracking-wide">Objective</p>
                  <p className="text-xs text-primary-foreground">{activeQuest.objective}</p>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wide">
                    <span>Progress</span>
                    <span>{activeQuest.progress}%</span>
                  </div>
                  <Progress value={activeQuest.progress} className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-primary/30 p-2">
                    <p className="text-[11px] uppercase tracking-wide text-primary">Reward</p>
                    <p>{activeQuest.reward}</p>
                  </div>
                  <div className="rounded-lg border border-primary/30 p-2">
                    <p className="text-[11px] uppercase tracking-wide text-primary">Milestone</p>
                    <p>{activeQuest.milestone ?? "TBD"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-pixel border-primary/40 bg-background/90">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-pixel text-sm">
                  <Wand2 size={16} className="text-primary" /> Suggested Power-ups
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 font-retro text-xs text-muted-foreground">
                <div className="flex flex-wrap gap-2">
                  {activeQuest.powerUps.map((power) => (
                    <Badge key={power} variant="outline" className="border-primary/40 text-primary">
                      <Zap size={12} className="mr-1" /> {power}
                    </Badge>
                  ))}
                </div>
                <div className="text-[11px] uppercase tracking-wide text-primary">Risks</div>
                <ul className="space-y-1 pl-4">
                  {activeQuest.risks.map((risk) => (
                    <li key={risk} className="list-disc">
                      {risk}
                    </li>
                  ))}
                </ul>
                {activeDeck && (
                  <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                    <div className="flex items-center gap-2 text-xs text-primary">
                      <BookOpen size={14} /> Active deck: {activeDeck.title}
                    </div>
                    {activeDeck.lastLaunchedAt && (
                      <p className="mt-1 text-[10px] uppercase tracking-wide">
                        Launched {new Date(activeDeck.lastLaunchedAt).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="card-pixel border-primary/40 bg-background/90">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-pixel text-sm">
                  <Activity size={16} className="text-primary" /> Wellbeing Sync
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 font-retro text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Mood</span>
                  <Badge variant="outline" className="border-primary/40 text-primary">
                    {wellbeing.mood}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Energy</span>
                  <span>{wellbeing.energy}/100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Focus</span>
                  <span>{wellbeing.focus}/100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Stress</span>
                  <span className="text-amber-300">{wellbeing.stressLevel}</span>
                </div>
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-primary">
                  <p className="text-[11px] uppercase tracking-wide">Affirmation</p>
                  <p>{wellbeing.affirmation}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="font-retro text-xs"
                  onClick={() =>
                    updateWellbeing({
                      energy: Math.min(100, wellbeing.energy + 4),
                      focus: Math.min(100, wellbeing.focus + 3),
                      lastCheckIn: new Date().toISOString()
                    })
                  }
                >
                  <Flame size={14} className="mr-1" /> Log micro-break
                </Button>
              </CardContent>
            </Card>

            <Card className="card-pixel border-primary/40 bg-background/90">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-pixel text-sm">
                  <Sparkles size={16} className="text-primary" /> Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickActions.map((action) => (
                  <Button
                    key={action.id}
                    variant="gaming"
                    className="w-full justify-between font-retro text-xs"
                    onClick={() => handleQuickAction(action.id)}
                    disabled={isStreaming}
                  >
                    <span className="flex items-center gap-2">
                      <Zap size={14} /> {action.label}
                    </span>
                    <span className="text-[10px] text-accent-foreground/80">{action.hint}</span>
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card className="card-pixel border-primary/40 bg-background/90">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-pixel text-sm">
                  <Clock size={16} className="text-primary" /> Recent Events
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 font-retro text-xs text-muted-foreground">
                {state.platformEvents.slice(0, 4).map((event) => (
                  <div key={event.id} className="rounded-lg border border-primary/20 bg-primary/5 p-2">
                    <p className="text-primary">{event.label}</p>
                    <p className="text-[10px] uppercase tracking-wide">
                      {new Date(event.occurredAt).toLocaleString()}
                    </p>
                  </div>
                ))}
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-primary">
                  <p className="text-[11px] uppercase tracking-wide">Encouragements</p>
                  <p className="text-xs">
                    {ai.encouragementCount} boosts • {ai.achievements.length} mentor achievements unlocked
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
