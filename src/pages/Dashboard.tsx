import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AvatarCompanion } from '@/components/AvatarCompanion';
import { SubjectHub } from '@/components/SubjectHub';
import { ChatInterface } from '@/components/ChatInterface';
import { CareerGuidance } from '@/components/CareerGuidance';
import { PixelSage } from '@/components/PixelSage';
import { HealingFountain } from '@/components/HealingFountain';
import { Spellbook } from '@/components/Spellbook';
import { EnergyShield } from '@/components/EnergyShield';
import { 
  PixelSageNPC, 
  HealingFountainNPC, 
  SpellbookNPC, 
  EnergyShieldNPC 
} from '@/components/InWorldNPC';
import { useGameState } from '@/hooks/use-game-state';
import { 
  BookOpen, 
  Target, 
  Trophy, 
  Calendar,
  Brain,
  TrendingUp,
  Users,
  Settings,
  Heart,
  Zap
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

export const Dashboard: React.FC<DashboardProps> = ({ avatarConfig, testResults }) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showPixelSage, setShowPixelSage] = useState(false);
  const [showHealingFountain, setShowHealingFountain] = useState(false);
  const [showSpellbook, setShowSpellbook] = useState(false);
  const [userStats] = useState<UserStats>({
    level: 5,
    xp: 1250,
    maxXp: 1500,
    streak: 7,
    totalSubjects: 8,
    completedMissions: 12,
  });
  
  const { gameState, quests } = useGameState();

  const missions = [
    { id: 1, title: 'Complete Math Quiz', progress: 80, reward: '50 XP', status: 'active' },
    { id: 2, title: 'Study for History Test', progress: 45, reward: '75 XP', status: 'active' },
    { id: 3, title: 'Finish Science Project', progress: 100, reward: '100 XP', status: 'completed' },
    { id: 4, title: 'Practice Piano', progress: 30, reward: '40 XP', status: 'active' },
  ];

  const achievements = [
    { id: 1, title: 'First Steps', description: 'Complete your first lesson', unlocked: true },
    { id: 2, title: 'Streak Master', description: '7-day learning streak', unlocked: true },
    { id: 3, title: 'Math Wizard', description: 'Master level 3 in Mathematics', unlocked: true },
    { id: 4, title: 'Knowledge Seeker', description: 'Study 5 different subjects', unlocked: false },
  ];

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    setShowChat(true);
  };

  const handleAvatarInteract = () => {
    setShowPixelSage(true);
  };

  const handlePixelSageOpen = () => {
    setShowPixelSage(true);
  };

  const handleHealingFountainOpen = () => {
    setShowHealingFountain(true);
  };

  const handleSpellbookOpen = () => {
    setShowSpellbook(true);
  };

  const canCheckInMood = !gameState.lastMoodCheckIn || 
    (Date.now() - gameState.lastMoodCheckIn.getTime()) > 18 * 60 * 60 * 1000;

  return (
    <div className="min-h-screen bg-background stars-bg">
      <div className="container mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-pixel text-primary">Welcome back, Scholar!</h1>
            <p className="text-muted-foreground font-retro mt-1">Ready for another adventure in learning?</p>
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

            {/* In-World NPCs */}
            <Card className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm">Magic Companions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <PixelSageNPC 
                  onClick={handlePixelSageOpen} 
                  cooldown={gameState.pixelSageCooldown}
                />
                <HealingFountainNPC 
                  onClick={handleHealingFountainOpen}
                  available={canCheckInMood}
                />
                <SpellbookNPC 
                  onClick={handleSpellbookOpen}
                  unlocked={gameState.spellbookUnlocked}
                />
              </CardContent>
            </Card>

            {/* Energy Shield */}
            <EnergyShield />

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
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Missions</span>
                  <span className="font-pixel text-xs text-secondary">{userStats.completedMissions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Level</span>
                  <span className="font-pixel text-xs text-primary">{userStats.level}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Mood Streak</span>
                  <span className="font-pixel text-xs text-cyan-400">{gameState.moodStreak}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {showChat ? (
              <ChatInterface
                subject={selectedSubject?.name}
                onClose={() => setShowChat(false)}
              />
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
                      <h2 className="text-2xl font-pixel text-primary mb-2">Active Quests</h2>
                      <p className="text-muted-foreground font-retro">Complete magical quests to earn XP and unlock new powers!</p>
                    </div>
                    
                    <div className="grid gap-4">
                      {quests.map((quest) => (
                        <Card key={quest.id} className={`card-pixel ${quest.completed ? 'border-green-500/50 shadow-glow' : ''}`}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="font-pixel text-sm">{quest.title}</h3>
                                <p className="text-xs font-retro text-muted-foreground mt-1">{quest.description}</p>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge variant="outline" className="font-retro text-xs">
                                    {quest.type}
                                  </Badge>
                                  <Badge variant="secondary" className="font-retro text-xs">
                                    Reward: {quest.rewards.xp} XP
                                  </Badge>
                                  {quest.rewards.buffs && (
                                    <Badge variant="outline" className="font-retro text-xs text-accent">
                                      +{quest.rewards.buffs.length} Buffs
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <Badge 
                                variant={quest.completed ? 'default' : 'secondary'}
                                className="font-retro text-xs"
                              >
                                {quest.completed ? 'Completed!' : `${quest.progress}/${quest.maxProgress}`}
                              </Badge>
                            </div>
                            
                            <div className="xp-bar h-2 rounded-full">
                              <div 
                                className="xp-fill h-full rounded-full"
                                style={{ width: `${(quest.progress / quest.maxProgress) * 100}%` }}
                              />
                            </div>
                            <div className="text-right mt-1">
                              <span className="text-xs font-retro text-muted-foreground">
                                {Math.round((quest.progress / quest.maxProgress) * 100)}%
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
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
                        <Card key={achievement.id} className={`card-pixel ${achievement.unlocked ? 'shadow-glow' : 'opacity-50'}`}>
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${achievement.unlocked ? 'bg-primary' : 'bg-muted'}`}>
                                <Trophy size={20} className={achievement.unlocked ? 'text-primary-foreground' : 'text-muted-foreground'} />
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
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-pixel text-primary mb-2">Learning Progress</h2>
                      <p className="text-muted-foreground font-retro">Track your journey to mastery!</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center">
                          <TrendingUp className="mx-auto text-accent mb-2" size={24} />
                          <h3 className="font-pixel text-lg text-primary">1,250</h3>
                          <p className="font-retro text-sm text-muted-foreground">Total XP Earned</p>
                        </CardContent>
                      </Card>
                      
                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center">
                          <Calendar className="mx-auto text-secondary mb-2" size={24} />
                          <h3 className="font-pixel text-lg text-primary">7</h3>
                          <p className="font-retro text-sm text-muted-foreground">Day Streak</p>
                        </CardContent>
                      </Card>
                      
                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center">
                          <Brain className="mx-auto text-accent mb-2" size={24} />
                          <h3 className="font-pixel text-lg text-primary">45</h3>
                          <p className="font-retro text-sm text-muted-foreground">Lessons Completed</p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="career">
                  <CareerGuidance />
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>

        {/* Overlays for In-World Entities */}
        {showPixelSage && (
          <PixelSage
            subject={selectedSubject?.name}
            onClose={() => setShowPixelSage(false)}
          />
        )}

        {showHealingFountain && (
          <HealingFountain
            onClose={() => setShowHealingFountain(false)}
          />
        )}

        {showSpellbook && (
          <Spellbook
            onClose={() => setShowSpellbook(false)}
          />
        )}
      </div>
    </div>
  );
};