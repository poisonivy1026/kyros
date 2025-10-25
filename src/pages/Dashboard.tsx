import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AvatarCompanion } from "@/components/AvatarCompanion";
import { SubjectHub } from "@/components/SubjectHub";
import { ChatInterface } from "@/components/ChatInterface";
import { CareerGuidance } from "@/components/CareerGuidance";
import { useToast } from "@/components/ui/use-toast";
import {
  DoorOpen,
  Sparkles,
  Monitor,
  Zap,
  Settings,
  Trophy,
  Calendar,
  Brain,
  TrendingUp,
} from "lucide-react";
import { useGame, type MicrogameSource } from "@/state/game-store";
import { getMicrogameById } from "@/data/microgames";

interface Subject {
  id: string;
  name: string;
  icon: React.ReactNode;
  progress: number;
  level: number;
  color: string;
}

interface AvatarConfig {
  bodyType: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  eyeStyle: string;
  eyeColor: string;
  outfit: string;
  accessory: string;
  personality: string;
}

interface TestResults {
  totalQuestions: number;
  correctAnswers: number;
  skillGaps: string[];
  strengths: string[];
  recommendedLevel: string;
  subjectScores: { [key: string]: number };
}

interface DashboardProps {
  avatarConfig?: AvatarConfig | null;
  testResults?: TestResults | null;
}

interface Mission {
  id: number;
  title: string;
  progress: number;
  reward: string;
  status: "active" | "completed";
  description?: string;
  microgameId?: string;
  triggerContext?: MicrogameSource;
}

interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  key: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ avatarConfig, testResults }) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showChat, setShowChat] = useState(false);

  const {
    state: { profile, settings, stats, microgameLog, activeMicrogame, adventurePaused },
    startMicrogame,
    updateSettings,
  } = useGame();
  const { toast } = useToast();

  const totalSubjects = 8;

  const microgameSummary = useMemo(() => {
    const summary = new Map<string, { attempts: number; success: number }>();
    microgameLog.forEach((attempt) => {
      const current = summary.get(attempt.definitionId) ?? { attempts: 0, success: 0 };
      current.attempts += 1;
      if (attempt.success) {
        current.success += 1;
      }
      summary.set(attempt.definitionId, current);
    });
    return summary;
  }, [microgameLog]);

  const getMicrogameStats = (id: string) => microgameSummary.get(id) ?? { attempts: 0, success: 0 };

  const runeStats = getMicrogameStats("memory-rune-recall");
  const logicStats = getMicrogameStats("logic-gate-bridge");
  const focusStats = getMicrogameStats("focus-starlight-precision");

  const hasRuneAchievement = profile.achievements.includes("Rune Whisperer");
  const hasEchoAchievement = profile.achievements.includes("Echo Bridge Maestro");
  const hasLogicBuff = profile.buffs.some((buff) => buff.id === "logic-insight");
  const hasFocusBuff = profile.buffs.some((buff) => buff.id === "steady-hands");

  const missions: Mission[] = [
    { id: 1, title: "Complete Math Quiz", progress: 80, reward: "50 XP", status: "active" },
    { id: 2, title: "Study for History Test", progress: 45, reward: "75 XP", status: "active" },
    { id: 3, title: "Finish Science Project", progress: 100, reward: "100 XP", status: "completed" },
    { id: 4, title: "Practice Piano", progress: 30, reward: "40 XP", status: "active" },
    {
      id: 5,
      title: "Spellbook Rune Recall",
      progress: hasRuneAchievement ? 100 : Math.min(85, runeStats.attempts * 25),
      reward: "Luminescent Bookmark",
      status: hasRuneAchievement ? "completed" : "active",
      description: "Match the glyph pairs in the spellbook alcove to amplify your study boost.",
      microgameId: "memory-rune-recall",
      triggerContext: "spellbook",
    },
    {
      id: 6,
      title: "Circuit Sigil Calibration",
      progress: hasLogicBuff ? 100 : Math.min(80, 40 + logicStats.attempts * 15),
      reward: "Architect Rune",
      status: hasLogicBuff ? "completed" : "active",
      description: "Solve Pixel Sage's recommended logic gate puzzle to reopen the sky relay.",
      microgameId: "logic-gate-bridge",
      triggerContext: "quest",
    },
  ];

  const missionsCompleted = missions.filter((mission) => mission.status === "completed").length;

  const achievementDefinitions: AchievementDefinition[] = [
    { id: "first-steps", title: "First Steps", description: "Complete your first lesson", key: "First Steps" },
    { id: "streak-master", title: "Streak Master", description: "7-day learning streak", key: "Streak Master" },
    { id: "math-wizard", title: "Math Wizard", description: "Master level 3 in Mathematics", key: "Math Wizard" },
    { id: "knowledge-seeker", title: "Knowledge Seeker", description: "Study 5 different subjects", key: "Knowledge Seeker" },
    {
      id: "echo-bridge-maestro",
      title: "Echo Bridge Maestro",
      description: "Stabilise the Echo Bridge via the rhythm microgame portal.",
      key: "Echo Bridge Maestro",
    },
    {
      id: "rune-whisperer",
      title: "Rune Whisperer",
      description: "Unlock the spellbook resonance by completing Rune Recall.",
      key: "Rune Whisperer",
    },
  ];

  const achievements = achievementDefinitions.map((achievement) => ({
    ...achievement,
    unlocked: profile.achievements.includes(achievement.key),
  }));

  const recentAttempts = microgameLog.slice(0, 5);
  const successRate = stats.totalAttempts
    ? Math.round((stats.totalSuccess / stats.totalAttempts) * 100)
    : 0;

  const portalMicrogame = getMicrogameById("rhythm-harmonic-hike");
  const focusMicrogame = getMicrogameById("focus-starlight-precision");

  const scrollToSensorySettings = () => {
    document.getElementById("sensory-preferences")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleMicrogameLaunch = (definitionId: string, source: MicrogameSource, label: string) => {
    if (activeMicrogame) {
      toast({
        title: "Microgame in progress",
        description: "Finish the active challenge before launching a new one.",
      });
      return;
    }

    const started = startMicrogame(definitionId, source);
    if (!started) {
      toast({
        title: "Microgame unavailable",
        description: "That challenge could not be loaded. Please try again soon.",
      });
    } else {
      toast({
        title: `${label} activated`,
        description: "Complete the challenge to apply your rewards!",
      });
    }
  };

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    setShowChat(true);
  };

  const handleAvatarInteract = () => {
    setShowChat(true);
    setSelectedSubject(null);
  };

  const quickStats = [
    { label: "Subjects", value: totalSubjects, accent: "text-accent" },
    { label: "Missions", value: missionsCompleted, accent: "text-secondary" },
    { label: "Level", value: profile.level, accent: "text-primary" },
  ];

  const microgameActive = Boolean(activeMicrogame);
  const portalDisabled = microgameActive || !portalMicrogame;

  return (
    <div className="min-h-screen bg-background stars-bg">
      <div className="container mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-pixel text-primary">Welcome back, Scholar!</h1>
            <p className="text-muted-foreground font-retro mt-1">
              Ready for another adventure in learning?
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="font-retro">
              <Zap size={14} className="mr-1" />
              {profile.streak} day streak
            </Badge>
            {adventurePaused && (
              <Badge variant="outline" className="font-retro text-xs">
                Adventure paused for microgame
              </Badge>
            )}
            <Button variant="outline" size="icon" onClick={scrollToSensorySettings}>
              <Settings size={16} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Avatar & Stats */}
          <div className="lg:col-span-1 space-y-4">
            <AvatarCompanion
              level={profile.level}
              xp={profile.xp}
              maxXp={profile.xpForNextLevel}
              mood="happy"
              name="Kyros"
              onInteract={handleAvatarInteract}
            />

            <Card className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {quickStats.map((stat) => (
                  <div className="flex justify-between" key={stat.label}>
                    <span className="font-retro text-sm">{stat.label}</span>
                    <span className={`font-pixel text-xs ${stat.accent}`}>{stat.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card id="sensory-preferences" className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm">Sensory Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs font-retro text-muted-foreground">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-pixel text-primary">Reduced Motion</p>
                    <p>Minimise motion cues across microgames.</p>
                  </div>
                  <Switch
                    checked={settings.reducedMotion}
                    onCheckedChange={(checked) => updateSettings({ reducedMotion: checked })}
                    aria-label="Toggle reduced motion"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-pixel text-primary">Input Mode</p>
                  <ToggleGroup
                    type="single"
                    value={settings.alternateInput}
                    onValueChange={(value) =>
                      value && updateSettings({ alternateInput: value as typeof settings.alternateInput })
                    }
                  >
                    <ToggleGroupItem value="mixed" className="font-retro text-[11px]">
                      Mixed
                    </ToggleGroupItem>
                    <ToggleGroupItem value="keyboard" className="font-retro text-[11px]">
                      Keyboard
                    </ToggleGroupItem>
                    <ToggleGroupItem value="tap" className="font-retro text-[11px]">
                      Tap
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-pixel text-primary">Audio Cues</p>
                    <p>Enable supportive rhythm and focus sounds.</p>
                  </div>
                  <Switch
                    checked={settings.audioCues}
                    onCheckedChange={(checked) => updateSettings({ audioCues: checked })}
                    aria-label="Toggle audio cues"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm flex items-center gap-2 text-primary">
                  <DoorOpen size={16} />
                  Adventure Portal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs font-retro text-muted-foreground">
                <p>
                  Step into the Crystal Caverns portal to launch the rhythm microgame and steady the Echo Bridge.
                </p>
                <div className="flex items-center justify-between">
                  <span>Reward</span>
                  <span className="font-pixel text-primary">
                    +{portalMicrogame?.reward.xp ?? 60} XP
                  </span>
                </div>
                <Button
                  variant="gaming"
                  size="sm"
                  disabled={portalDisabled}
                  onClick={() =>
                    portalMicrogame &&
                    handleMicrogameLaunch(portalMicrogame.id, "platformer", portalMicrogame.name)
                  }
                >
                  {microgameActive ? "Microgame Active" : "Enter Portal"}
                </Button>
                {hasEchoAchievement && (
                  <p className="text-[11px] text-primary/80">
                    Achievement unlocked: Echo Bridge Maestro
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {showChat ? (
              <ChatInterface subject={selectedSubject?.name} onClose={() => setShowChat(false)} />
            ) : (
              <Tabs defaultValue="hub" className="space-y-4">
                <TabsList className="grid w-full grid-cols-5 font-retro">
                  <TabsTrigger value="hub">Learning Hub</TabsTrigger>
                  <TabsTrigger value="missions">Missions</TabsTrigger>
                  <TabsTrigger value="achievements">Achievements</TabsTrigger>
                  <TabsTrigger value="progress">Progress</TabsTrigger>
                  <TabsTrigger value="career">Career</TabsTrigger>
                </TabsList>

                <TabsContent value="hub">
                  <SubjectHub onSubjectSelect={handleSubjectSelect} />
                </TabsContent>

                <TabsContent value="missions">
                  <div className="space-y-4">
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Active Missions</h2>
                      <p className="text-muted-foreground font-retro">
                        Complete missions to earn XP and level up!
                      </p>
                    </div>

                    <div className="grid gap-4">
                      {missions.map((mission) => {
                        const linkedMicrogame = mission.microgameId
                          ? getMicrogameById(mission.microgameId)
                          : undefined;
                        return (
                          <Card key={mission.id} className="card-pixel">
                            <CardContent className="p-4 space-y-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h3 className="font-pixel text-sm">{mission.title}</h3>
                                  <p className="text-xs font-retro text-accent mt-1">
                                    Reward: {mission.reward}
                                  </p>
                                  {mission.description && (
                                    <p className="text-[11px] font-retro text-muted-foreground mt-2">
                                      {mission.description}
                                    </p>
                                  )}
                                </div>
                                <Badge
                                  variant={mission.status === "completed" ? "default" : "secondary"}
                                  className="font-retro text-xs"
                                >
                                  {mission.status === "completed" ? "Completed!" : "Active"}
                                </Badge>
                              </div>

                              <div className="xp-bar h-2 rounded-full">
                                <div
                                  className="xp-fill h-full rounded-full"
                                  style={{ width: `${Math.min(mission.progress, 100)}%` }}
                                />
                              </div>
                              <div className="flex justify-between items-center text-xs font-retro text-muted-foreground">
                                <span>{Math.min(mission.progress, 100)}%</span>
                                {linkedMicrogame && (
                                  <Button
                                    variant="hero"
                                    size="sm"
                                    disabled={microgameActive}
                                    onClick={() =>
                                      handleMicrogameLaunch(
                                        linkedMicrogame.id,
                                        mission.triggerContext ?? "quest",
                                        linkedMicrogame.name,
                                      )
                                    }
                                  >
                                    <Sparkles size={12} className="mr-1" />
                                    Start Microgame
                                  </Button>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="achievements">
                  <div className="space-y-4">
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Achievements</h2>
                      <p className="text-muted-foreground font-retro">Your learning milestones!</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {achievements.map((achievement) => (
                        <Card
                          key={achievement.id}
                          className={`card-pixel ${achievement.unlocked ? "shadow-glow" : "opacity-50"}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`p-2 rounded-lg ${achievement.unlocked ? "bg-primary" : "bg-muted"}`}
                              >
                                <Trophy
                                  size={20}
                                  className={achievement.unlocked ? "text-primary-foreground" : "text-muted-foreground"}
                                />
                              </div>
                              <div>
                                <h3 className="font-pixel text-sm">{achievement.title}</h3>
                                <p className="text-xs font-retro text-muted-foreground mt-1">
                                  {achievement.description}
                                </p>
                              </div>
                              {achievement.unlocked && (
                                <div className="ml-auto">
                                  <Badge variant="default" className="font-retro text-xs">
                                    Unlocked!
                                  </Badge>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="progress">
                  <div className="space-y-6">
                    <div className="text-center mb-2">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Learning Progress</h2>
                      <p className="text-muted-foreground font-retro">
                        Track your journey to mastery!
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center space-y-2">
                          <TrendingUp className="mx-auto text-accent" size={24} />
                          <h3 className="font-pixel text-lg text-primary">{profile.xp}/{profile.xpForNextLevel}</h3>
                          <p className="font-retro text-sm text-muted-foreground">XP toward next level</p>
                        </CardContent>
                      </Card>

                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center space-y-2">
                          <Calendar className="mx-auto text-secondary" size={24} />
                          <h3 className="font-pixel text-lg text-primary">{profile.streak}</h3>
                          <p className="font-retro text-sm text-muted-foreground">Day streak</p>
                        </CardContent>
                      </Card>

                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center space-y-2">
                          <Brain className="mx-auto text-accent" size={24} />
                          <h3 className="font-pixel text-lg text-primary">{stats.currentStreak}</h3>
                          <p className="font-retro text-sm text-muted-foreground">Microgame streak</p>
                        </CardContent>
                      </Card>
                    </div>

                    <Card className="card-pixel">
                      <CardHeader className="pb-3">
                        <CardTitle className="font-pixel text-sm">Microgame Insights</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4 font-retro text-xs text-muted-foreground">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                          <div>
                            <p className="font-pixel text-primary text-sm">Attempts</p>
                            <p>{stats.totalAttempts}</p>
                          </div>
                          <div>
                            <p className="font-pixel text-primary text-sm">Successes</p>
                            <p>{stats.totalSuccess}</p>
                          </div>
                          <div>
                            <p className="font-pixel text-primary text-sm">Success Rate</p>
                            <p>{successRate}%</p>
                          </div>
                          <div>
                            <p className="font-pixel text-primary text-sm">Longest Streak</p>
                            <p>{stats.longestStreak}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h4 className="font-pixel text-xs text-primary">Recent Attempts</h4>
                          {recentAttempts.length === 0 ? (
                            <p>No microgames attempted yet. Step into a challenge to earn rewards!</p>
                          ) : (
                            recentAttempts.map((attempt) => (
                              <div
                                key={attempt.attemptId}
                                className="flex justify-between items-center rounded-md border border-primary/20 bg-primary/5 px-3 py-2"
                              >
                                <div>
                                  <p className="font-pixel text-xs text-primary">{attempt.name}</p>
                                  <p className="text-[11px] text-muted-foreground">
                                    {new Date(attempt.timestamp).toLocaleString()} · {attempt.triggerSource}
                                  </p>
                                </div>
                                <Badge variant={attempt.success ? "default" : "outline"} className="font-retro text-[10px]">
                                  {attempt.success ? `Success (+${attempt.xpAwarded} XP)` : "Attempt logged"}
                                </Badge>
                              </div>
                            ))
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="career">
                  <div className="space-y-4">
                    <Card className="card-pixel">
                      <CardContent className="p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-primary">
                            <Monitor size={16} />
                            <span className="font-pixel text-sm">Desktop World Node</span>
                          </div>
                          <p className="text-xs font-retro text-muted-foreground">
                            Anchor the Aurora Node pulse to build focus resilience before career planning.
                          </p>
                        </div>
                        <div className="flex flex-col items-start gap-1 md:items-end">
                          <Button
                            variant="hero"
                            size="sm"
                            disabled={microgameActive || !focusMicrogame}
                            onClick={() =>
                              focusMicrogame &&
                              handleMicrogameLaunch(focusMicrogame.id, "desktop", focusMicrogame.name)
                            }
                          >
                            Launch Focus Timing
                          </Button>
                          {hasFocusBuff ? (
                            <p className="text-[11px] text-primary/80">Buff active: Steady Hands</p>
                          ) : (
                            <p className="text-[11px] text-muted-foreground">
                              Attempts logged: {focusStats.attempts}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                    <CareerGuidance />
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
