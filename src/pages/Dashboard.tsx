import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AvatarCompanion } from '@/components/AvatarCompanion';
import { SubjectHub } from '@/components/SubjectHub';
import { ChatInterface } from '@/components/ChatInterface';
import { CareerGuidance } from '@/components/CareerGuidance';
import { useQuest } from '@/context/QuestProvider';
import type { QuestInstance } from '@/types/quest';
import {
  Target,
  Calendar,
  Brain,
  TrendingUp,
  Settings,
  Zap,
  Compass,
  Sun,
  CheckCircle2,
} from 'lucide-react';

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

const questTypeBadge = (type: QuestInstance['type']) => {
  switch (type) {
    case 'main':
      return { label: 'Main', icon: <Target size={14} className="mr-1" />, variant: 'default' as const };
    case 'side':
      return { label: 'Side', icon: <Compass size={14} className="mr-1" />, variant: 'secondary' as const };
    case 'daily':
      return { label: 'Daily', icon: <Sun size={14} className="mr-1" />, variant: 'outline' as const };
    default:
      return { label: type, icon: null, variant: 'default' as const };
  }
};

const getQuestProgress = (quest: QuestInstance) => {
  const totals = quest.objectives.reduce(
    (acc, objective) => {
      acc.progress += objective.progress;
      acc.target += objective.target;
      return acc;
    },
    { progress: 0, target: 0 },
  );

  if (totals.target === 0) {
    return 0;
  }

  return Math.min(100, (totals.progress / totals.target) * 100);
};

const formatNumber = (value: number) => Math.round(value).toLocaleString();

export const Dashboard: React.FC<DashboardProps> = ({ avatarConfig, testResults }) => {
  const {
    level,
    xpIntoLevel,
    xpForCurrentLevel,
    totalXp,
    activeQuests,
    completedQuests,
    achievements,
    recordEvent,
    unlockedDowntime,
  } = useQuest();

  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showChat, setShowChat] = useState(false);

  const userStats = useMemo<UserStats>(
    () => ({
      level,
      xp: Math.round(xpIntoLevel),
      maxXp: xpForCurrentLevel,
      streak: 7,
      totalSubjects: 8,
      completedMissions: completedQuests.length,
    }),
    [level, xpIntoLevel, xpForCurrentLevel, completedQuests.length],
  );

  const lessonsCompleted = useMemo(
    () => completedQuests.length * 3 + activeQuests.length,
    [completedQuests.length, activeQuests.length],
  );

  const recentCompletions = useMemo(
    () => completedQuests.slice(-4).reverse(),
    [completedQuests],
  );

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    setShowChat(true);
  };

  const handleAvatarInteract = () => {
    recordEvent('companion_checkin');
    setShowChat(true);
    setSelectedSubject(null);
  };

  return (
    <div className="min-h-screen bg-background stars-bg">
      <div className="container mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-pixel text-primary">Welcome back, Scholar!</h1>
            <p className="text-muted-foreground font-retro mt-1">Ready for another adventure in learning?</p>
            {testResults?.recommendedLevel ? (
              <p className="text-accent font-retro text-xs mt-2">
                Placement recommendation: {testResults.recommendedLevel}
              </p>
            ) : null}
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
          {/* Left Sidebar - Avatar & Stats */}
          <div className="lg:col-span-1 space-y-4">
            <AvatarCompanion
              level={userStats.level}
              xp={userStats.xp}
              maxXp={userStats.maxXp}
              mood="happy"
              name="Kyros"
              onInteract={handleAvatarInteract}
            />

            {/* Quick Stats */}
            <Card className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Subjects</span>
                  <span className="font-pixel text-xs text-accent">{userStats.totalSubjects}</span>
                </div>
                {avatarConfig?.personality ? (
                  <div className="flex justify-between">
                    <span className="font-retro text-sm">Persona</span>
                    <span className="font-pixel text-xs text-secondary">{avatarConfig.personality}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Quests completed</span>
                  <span className="font-pixel text-xs text-secondary">{userStats.completedMissions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Level</span>
                  <span className="font-pixel text-xs text-primary">{userStats.level}</span>
                </div>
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
                  <div className="space-y-6">
                    <div className="text-center">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Quest Missions</h2>
                      <p className="text-muted-foreground font-retro">
                        Complete quests to earn XP and unlock special downtime blocks.
                      </p>
                    </div>

                    <div className="grid gap-4">
                      {activeQuests.length === 0 ? (
                        <Card className="card-pixel border-dashed border-primary/30">
                          <CardContent className="p-6 text-center space-y-2">
                            <h3 className="font-pixel text-sm text-primary">All quests complete!</h3>
                            <p className="font-retro text-xs text-muted-foreground">
                              Visit the quest log to activate new missions and daily tasks.
                            </p>
                          </CardContent>
                        </Card>
                      ) : (
                        activeQuests.map((quest) => {
                          const badge = questTypeBadge(quest.type);
                          const questProgress = getQuestProgress(quest);

                          return (
                            <Card key={quest.id} className="card-pixel">
                              <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h3 className="font-pixel text-sm text-primary">{quest.title}</h3>
                                    <p className="font-retro text-xs text-muted-foreground mt-1">{quest.summary}</p>
                                  </div>
                                  <Badge variant={badge.variant} className="font-retro text-[10px] flex items-center">
                                    {badge.icon}
                                    {badge.label}
                                  </Badge>
                                </div>

                                <div>
                                  <div className="flex justify-between text-xs font-retro text-muted-foreground">
                                    <span>Overall progress</span>
                                    <span>{Math.round(questProgress)}%</span>
                                  </div>
                                  <Progress value={questProgress} className="h-2 mt-1" />
                                </div>

                                <div className="grid gap-2">
                                  {quest.objectives.map((objective) => (
                                    <div
                                      key={objective.id}
                                      className="flex items-center justify-between rounded-lg border border-primary/20 px-3 py-2"
                                    >
                                      <div className="flex items-center gap-2">
                                        <CheckCircle2
                                          size={16}
                                          className={objective.completed ? 'text-primary' : 'text-muted-foreground'}
                                        />
                                        <span className="font-retro text-xs text-primary">{objective.label}</span>
                                      </div>
                                      <span className="font-retro text-[11px] text-muted-foreground">
                                        {objective.progress}/{objective.target}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })
                      )}
                    </div>

                    {recentCompletions.length > 0 ? (
                      <div className="space-y-3">
                        <h3 className="font-pixel text-sm text-secondary">Recent completions</h3>
                        <div className="grid gap-3 md:grid-cols-2">
                          {recentCompletions.map((quest) => (
                            <Card key={quest.id} className="card-pixel border-secondary/30">
                              <CardContent className="p-4 flex items-center justify-between gap-3">
                                <div>
                                  <h4 className="font-pixel text-xs text-secondary">{quest.title}</h4>
                                  <p className="font-retro text-[11px] text-muted-foreground">
                                    Rewarded {quest.reward.xp} XP
                                  </p>
                                </div>
                                <Badge variant="secondary" className="font-retro text-[10px]">
                                  Complete
                                </Badge>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </TabsContent>

                <TabsContent value="achievements">
                  <div className="space-y-4">
                    <div className="text-center">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Achievements</h2>
                      <p className="text-muted-foreground font-retro">
                        Unlock milestones by finishing quests and microgames.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {achievements.map((achievement) => {
                        const progressPercent = Math.min(
                          100,
                          (achievement.progress / achievement.threshold) * 100,
                        );

                        return (
                          <Card
                            key={achievement.id}
                            className={`card-pixel ${achievement.unlocked ? 'shadow-glow border-accent/60' : 'opacity-90'}`}
                          >
                            <CardContent className="p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <h3 className="font-pixel text-sm text-primary">{achievement.title}</h3>
                                <Badge
                                  variant={achievement.unlocked ? 'secondary' : 'outline'}
                                  className="font-retro text-[10px]"
                                >
                                  {achievement.unlocked ? 'Unlocked' : 'Locked'}
                                </Badge>
                              </div>
                              <p className="font-retro text-xs text-muted-foreground">{achievement.description}</p>
                              <Progress value={progressPercent} className="h-2" />
                              <div className="flex justify-between text-[11px] font-retro text-muted-foreground">
                                <span>
                                  {achievement.progress}/{achievement.threshold}
                                </span>
                                <span>Reward: {achievement.xpReward ?? 0} XP</span>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="progress">
                  <div className="space-y-6">
                    <div className="text-center mb-2">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Learning Progress</h2>
                      <p className="text-muted-foreground font-retro">
                        Track your quest XP, momentum, and unlocks.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center">
                          <TrendingUp className="mx-auto text-accent mb-2" size={24} />
                          <h3 className="font-pixel text-lg text-primary">{formatNumber(totalXp)}</h3>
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
                          <Brain className="mx-auto text-accent mb-2" size={24} />
                          <h3 className="font-pixel text-lg text-primary">{lessonsCompleted}</h3>
                          <p className="font-retro text-sm text-muted-foreground">Lessons Completed</p>
                        </CardContent>
                      </Card>
                    </div>

                    {unlockedDowntime.length > 0 ? (
                      <div className="text-center">
                        <p className="font-retro text-xs text-muted-foreground">
                          Downtime unlocked: {unlockedDowntime.join(', ')}
                        </p>
                      </div>
                    ) : null}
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
