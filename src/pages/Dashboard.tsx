import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AvatarCompanion } from '@/components/AvatarCompanion';
import { SubjectHub } from '@/components/SubjectHub';
import { ChatInterface } from '@/components/ChatInterface';
import { CareerGuidance } from '@/components/CareerGuidance';
import { selectActiveWorld, selectActiveWorldProgress, useWorldStore } from '@/store/worldStore';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  Zap,
  Map,
  ArrowRight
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
  const [userStats] = useState<UserStats>({
    level: 5,
    xp: 1250,
    maxXp: 1500,
    streak: 7,
    totalSubjects: 8,
    completedMissions: 12,
  });

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<string>(tabParam ?? 'hub');

  const activeWorld = useWorldStore(selectActiveWorld);
  const worldProgress = useWorldStore(selectActiveWorldProgress);
  const unlockedPortals = worldProgress.unlockedPortals.length;
  const totalPortals = activeWorld.portals.length;

  useEffect(() => {
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }

    if (!tabParam && activeTab !== 'hub') {
      setActiveTab('hub');
    }
  }, [tabParam, activeTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const next = new URLSearchParams(searchParams);
    if (value === 'hub') {
      next.delete('tab');
    } else {
      next.set('tab', value);
    }
    setSearchParams(next);
  };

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
    setShowChat(true);
    setSelectedSubject(null);
  };

  return (
    <div className="min-h-screen bg-background stars-bg">
      <div className="container mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-pixel text-primary">Welcome back, Scholar!</h1>
            <p className="mt-1 font-retro text-muted-foreground">Ready for another adventure in learning?</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/10 px-3 py-2 font-retro text-[11px] uppercase tracking-[0.18em] text-primary shadow-sm">
              <Map className="h-3.5 w-3.5" />
              <span>
                {unlockedPortals}/{totalPortals} portals unlocked in {activeWorld.name}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="gaming"
              size="sm"
              className="font-pixel text-xs uppercase tracking-[0.2em]"
              onClick={() => navigate('/world')}
            >
              <Map className="h-4 w-4" />
              Enter Desktop World
              <ArrowRight className="h-4 w-4" />
            </Button>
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
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Missions</span>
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
              <ChatInterface
                subject={selectedSubject?.name}
                onClose={() => setShowChat(false)}
              />
            ) : (
              <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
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
                      <p className="text-muted-foreground font-retro">Complete missions to earn XP and level up!</p>
                    </div>
                    
                    <div className="grid gap-4">
                      {missions.map((mission) => (
                        <Card key={mission.id} className="card-pixel">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="font-pixel text-sm">{mission.title}</h3>
                                <p className="text-xs font-retro text-accent mt-1">Reward: {mission.reward}</p>
                              </div>
                              <Badge 
                                variant={mission.status === 'completed' ? 'default' : 'secondary'}
                                className="font-retro text-xs"
                              >
                                {mission.status === 'completed' ? 'Completed!' : 'Active'}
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
      </div>
    </div>
  );
};