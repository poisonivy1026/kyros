import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AvatarCompanion } from "@/components/AvatarCompanion";
import { SubjectHub } from "@/components/SubjectHub";
import { ChatInterface } from "@/components/ChatInterface";
import { CareerGuidance } from "@/components/CareerGuidance";
import WorldPortalCard from "@/components/WorldPortalCard";
import { BookOpen, Trophy, Calendar, TrendingUp, Users, Settings, Zap } from "lucide-react";
import { AVAILABLE_WORLD_IDS, WORLDS } from "@/game/worldData";
import { useGameStore, xpForNextLevel } from "@/state/gameStore";
import { shallow } from "zustand/shallow";

interface Subject {
  id: string;
  name: string;
  icon: React.ReactNode;
  progress: number;
  level: number;
  color: string;
}

interface UserStats {
  level: number;
  xp: number;
  maxXp: number;
  streak: number;
  totalSubjects: number;
  completedMissions: number;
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

const CalculatorIcon = () => <span className="text-2xl">∑</span>;
const AtomIcon = () => <span className="text-2xl">⚛️</span>;
const GlobeIcon = () => <span className="text-2xl">🌍</span>;
const PaletteIcon = () => <span className="text-2xl">🎨</span>;
const MusicIcon = () => <span className="text-2xl">🎵</span>;
const CodeIcon = () => <span className="text-2xl">👩‍💻</span>;

const subjects: Subject[] = [
  { id: "math", name: "Mathematics", icon: <CalculatorIcon />, progress: 75, level: 3, color: "text-blue-400" },
  { id: "science", name: "Science", icon: <AtomIcon />, progress: 60, level: 2, color: "text-green-400" },
  { id: "literature", name: "Literature", icon: <BookOpen />, progress: 85, level: 4, color: "text-purple-400" },
  { id: "history", name: "History", icon: <GlobeIcon />, progress: 40, level: 1, color: "text-yellow-400" },
  { id: "art", name: "Art", icon: <PaletteIcon />, progress: 90, level: 5, color: "text-pink-400" },
  { id: "music", name: "Music", icon: <MusicIcon />, progress: 55, level: 2, color: "text-indigo-400" },
  { id: "coding", name: "Programming", icon: <CodeIcon />, progress: 70, level: 3, color: "text-cyan-400" },
  { id: "business", name: "Business", icon: <TrendingUp />, progress: 30, level: 1, color: "text-orange-400" },
];

const CalculatorIcon = () => <span className="text-2xl">∑</span>;
const AtomIcon = () => <span className="text-2xl">⚛️</span>;
const GlobeIcon = () => <span className="text-2xl">🌍</span>;
const PaletteIcon = () => <span className="text-2xl">🎨</span>;
const MusicIcon = () => <span className="text-2xl">🎵</span>;
const CodeIcon = () => <span className="text-2xl">👩‍💻</span>;

export const Dashboard: React.FC<DashboardProps> = ({ avatarConfig, testResults }) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showChat, setShowChat] = useState(false);

  const { xp, level, collectibles, worldStages } = useGameStore(
    (state) => ({
      xp: state.xp,
      level: state.level,
      collectibles: state.collectibles,
      worldStages: state.worldStages,
    }),
    shallow,
  );

  const missions = useMemo(() => {
    return AVAILABLE_WORLD_IDS.slice(0, 3).map((worldId) => {
      const quest = WORLDS[worldId].quest;
      const stage = worldStages[worldId];
      const percentage = Math.round(
        (stage.questProgress / Math.max(1, quest.target)) * 100,
      );

      return {
        id: quest.id,
        title: quest.label,
        progress: percentage,
        reward: `${quest.rewardXp} XP`,
        status: stage.completed ? "completed" : "active",
      };
    });
  }, [worldStages]);

  const prevThreshold = level > 1 ? xpForNextLevel(level - 1) : 0;
  const nextThreshold = xpForNextLevel(level);
  const xpInLevel = Math.max(0, xp - prevThreshold);
  const xpToLevel = Math.max(1, nextThreshold - prevThreshold);
  const xpPercent = Math.min(100, Math.round((xpInLevel / xpToLevel) * 100));
  const xpRemaining = Math.max(0, nextThreshold - xp);

  const completedWorlds = useMemo(
    () => Object.values(worldStages).filter((stage) => stage.completed).length,
    [worldStages],
  );

  const recentCollectibles = useMemo(() => collectibles.slice(0, 4), [collectibles]);

  const achievements = useMemo(
    () => [
      {
        id: "first-orb",
        title: "First Resonance",
        description: "Collect your first energy orb in any world.",
        unlocked: collectibles.length > 0,
      },
      {
        id: "harmony-complete",
        title: "Harmony Hero",
        description: "Complete the Harmony Soundscape quest.",
        unlocked: worldStages.harmony?.completed ?? false,
      },
      {
        id: "logic-progress",
        title: "Logic Trailblazer",
        description: "Gather logic glyphs in the Logic Mountains world.",
        unlocked: (worldStages.logic?.questProgress ?? 0) > 0,
      },
      {
        id: "xp-ace",
        title: "XP Voyager",
        description: "Reach 1,000 total XP.",
        unlocked: xp >= 1000,
      },
    ],
    [collectibles.length, worldStages, xp],
  );

  const userStats: UserStats = {
    level,
    xp: Math.round(xpInLevel),
    maxXp: xpToLevel,
    streak: 7,
    totalSubjects: subjects.length,
    completedMissions: completedWorlds,
  };

  const activeMissions = missions.filter((mission) => mission.status === "active").length;

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    setShowChat(true);
  };

  const handleAvatarInteract = () => {
    setShowChat(true);
    setSelectedSubject(null);
  };

  return (
    <div className="min-h-screen bg-background stars-bg">
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-pixel text-primary">Welcome back, Scholar!</h1>
            <p className="text-muted-foreground font-retro mt-1">
              Status feeds from your latest adventures have synced.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="font-retro">
              <Zap size={14} className="mr-1" />
              {userStats.streak} day streak
            </Badge>
            <Button variant="outline" size="icon">
              <Settings size={16} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <AvatarCompanion
              level={userStats.level}
              xp={userStats.xp}
              maxXp={userStats.maxXp}
              mood="happy"
              name="Kyros"
              onInteract={handleAvatarInteract}
            />

            <Card className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm font-retro">
                <div className="flex justify-between">
                  <span>Total XP</span>
                  <span className="font-pixel text-xs text-primary">{xp}</span>
                </div>
                <div className="flex justify-between">
                  <span>XP to Level Up</span>
                  <span className="font-pixel text-xs text-secondary">{xpRemaining}</span>
                </div>
                <div className="flex justify-between">
                  <span>Worlds Completed</span>
                  <span className="font-pixel text-xs text-accent">{completedWorlds}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Missions</span>
                  <span className="font-pixel text-xs text-emerald-300">{activeMissions}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="card-pixel">
              <CardHeader className="pb-2">
                <CardTitle className="font-pixel text-sm">Level Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-2 flex items-center justify-between text-xs font-retro">
                  <span>Level {level}</span>
                  <span>{xpPercent}%</span>
                </div>
                <div className="xp-bar h-2 rounded-full">
                  <div className="xp-fill h-full rounded-full" style={{ width: `${xpPercent}%` }} />
                </div>
              </CardContent>
            </Card>
          </div>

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

                <TabsContent value="hub" className="space-y-8">
                  <SubjectHub onSubjectSelect={handleSubjectSelect} />

                  <div className="space-y-4">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="font-pixel text-lg text-primary">World Portals</h3>
                        <p className="font-retro text-xs text-muted-foreground">
                          Launch into themed adventures and convert real-world mastery into XP.
                        </p>
                      </div>
                      <Badge variant="outline" className="font-retro text-xs">
                        Adventure Ready
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {AVAILABLE_WORLD_IDS.slice(0, 3).map((worldId) => (
                        <WorldPortalCard key={worldId} worldId={worldId} />
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="missions">
                  <div className="space-y-4">
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Active Missions</h2>
                      <p className="text-muted-foreground font-retro">
                        Complete missions to earn XP and unlock new realms.
                      </p>
                    </div>

                    <div className="grid gap-4">
                      {missions.map((mission) => (
                        <Card key={mission.id} className="card-pixel">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="font-pixel text-sm">{mission.title}</h3>
                                <p className="text-xs font-retro text-accent mt-1">
                                  Reward: {mission.reward}
                                </p>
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
                                style={{ width: `${mission.progress}%` }}
                              />
                            </div>
                            <div className="text-right mt-1">
                              <span className="text-xs font-retro text-muted-foreground">
                                {mission.progress}%
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="achievements" className="space-y-8">
                  <div className="space-y-4">
                    <div className="text-center">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Achievements</h2>
                      <p className="text-muted-foreground font-retro">
                        Milestones earned through your adventures.
                      </p>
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

                  <div className="space-y-3">
                    <h3 className="font-pixel text-lg text-primary">Recent Energy Rewards</h3>
                    {recentCollectibles.length === 0 ? (
                      <p className="font-retro text-sm text-muted-foreground">
                        Collect harmony orbs during an adventure to earn new rewards and XP boosts.
                      </p>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-2">
                        {recentCollectibles.map((collectible) => (
                          <Card key={collectible.id} className="card-pixel border-accent/50">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-pixel text-sm text-primary">{collectible.name}</p>
                                  <p className="text-xs font-retro text-muted-foreground">
                                    {collectible.description ?? "Mystery energy shard"}
                                  </p>
                                </div>
                                <Badge variant="secondary" className="font-retro text-xs">
                                  +{collectible.xp} XP
                                </Badge>
                              </div>
                              <p className="mt-2 text-xs font-retro text-muted-foreground">
                                {new Date(collectible.timestamp).toLocaleString()}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="progress" className="space-y-6">
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-pixel text-primary mb-2">Learning Progress</h2>
                    <p className="text-muted-foreground font-retro">
                      Track your journey to mastery and discover your momentum.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="card-pixel">
                      <CardContent className="p-4 text-center">
                        <TrendingUp className="mx-auto text-accent mb-2" size={24} />
                        <h3 className="font-pixel text-lg text-primary">{xp}</h3>
                        <p className="font-retro text-sm text-muted-foreground">Total XP Earned</p>
                      </CardContent>
                    </Card>

                    <Card className="card-pixel">
                      <CardContent className="p-4 text-center">
                        <Calendar className="mx-auto text-secondary mb-2" size={24} />
                        <h3 className="font-pixel text-lg text-primary">{userStats.streak}</h3>
                        <p className="font-retro text-sm text-muted-foreground">Day Streak</p>
                      </CardContent>
                    </Card>

                    <Card className="card-pixel">
                      <CardContent className="p-4 text-center">
                        <Users className="mx-auto text-accent mb-2" size={24} />
                        <h3 className="font-pixel text-lg text-primary">{completedWorlds}</h3>
                        <p className="font-retro text-sm text-muted-foreground">Worlds Completed</p>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="career">
                  <CareerGuidance />
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
