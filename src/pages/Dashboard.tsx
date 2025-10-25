import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AvatarCompanion } from "@/components/AvatarCompanion";
import { SubjectHub } from "@/components/SubjectHub";
import { ChatInterface } from "@/components/ChatInterface";
import { CareerGuidance } from "@/components/CareerGuidance";
import {
  BookOpen,
  Target,
  Trophy,
  Calendar,
  Brain,
  TrendingUp,
  Users,
  Settings,
  Zap,
} from "lucide-react";
import { useAvatarState, usePlayerProfile, useQuestState, useWellbeingState, useAssessmentState } from "@/hooks/useGameState";
import { useGameStore } from "@/state/gameStore";

interface Subject {
  id: string;
  name: string;
  icon: React.ReactNode;
  progress: number;
  level: number;
  color: string;
}

const moodMap: Record<string, "happy" | "excited" | "focused" | "tired"> = {
  energized: "excited",
  proud: "happy",
  balanced: "focused",
  tired: "tired",
  stressed: "tired",
};

export const Dashboard: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showChat, setShowChat] = useState(false);
  const { profile, mentor } = usePlayerProfile();
  const { avatar } = useAvatarState();
  const { activeQuests, quests } = useQuestState();
  const achievements = useGameStore((state) => state.achievements);
  const inventory = useGameStore((state) => state.inventory);
  const party = useGameStore((state) => state.party);
  const { latestEntry } = useWellbeingState();
  const { assessment } = useAssessmentState();

  const missions = activeQuests.length ? activeQuests : quests;
  const currentMood = latestEntry?.mood ? moodMap[latestEntry.mood] ?? "happy" : "happy";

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
            <h1 className="text-3xl font-pixel text-primary">Welcome back, {profile.name}!</h1>
            <p className="text-muted-foreground font-retro mt-1">
              {mentor.catchPhrase || "Ready for another adventure in learning?"}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="font-retro">
              <Zap size={14} className="mr-1" />
              {profile.streak} day streak
            </Badge>
            <Button variant="outline" size="icon">
              <Settings size={16} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <AvatarCompanion
              level={profile.level}
              xp={profile.xp}
              maxXp={profile.xpToLevel}
              mood={currentMood}
              name={mentor.name}
              onInteract={handleAvatarInteract}
            />

            <Card className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Subjects</span>
                  <span className="font-pixel text-xs text-accent">{profile.subjectsMastered}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Missions</span>
                  <span className="font-pixel text-xs text-secondary">{profile.completedMissions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Inventory</span>
                  <span className="font-pixel text-xs text-primary">{inventory.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="card-pixel">
              <CardHeader className="pb-3">
                <CardTitle className="font-pixel text-sm">Party Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {party ? (
                  <>
                    <div className="flex justify-between text-sm font-retro">
                      <span>{party.name}</span>
                      <Users size={16} className="text-accent" />
                    </div>
                    <div className="space-y-2">
                      {party.members.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between text-xs font-retro"
                        >
                          <span>
                            {member.avatar} {member.name}
                          </span>
                          <span
                            className={
                              member.isOnline ? "text-primary" : "text-muted-foreground"
                            }
                          >
                            {member.isOnline ? "Online" : "Away"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs font-retro text-muted-foreground">
                    Form a party to start co-op adventures!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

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
                      <h2 className="text-2xl font-pixel text-primary mb-2">Active Missions</h2>
                      <p className="text-muted-foreground font-retro">
                        Complete missions to earn XP and level up!
                      </p>
                    </div>

                    <div className="grid gap-4">
                      {missions.length ? (
                        missions.map((mission) => (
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
                        ))
                      ) : (
                        <Card className="card-pixel">
                          <CardContent className="p-6 text-center font-retro text-sm text-muted-foreground">
                            <Target className="mx-auto mb-2 text-accent" size={24} />
                            No missions yet. Complete the AHS Assessment to unlock your first quest!
                          </CardContent>
                        </Card>
                      )}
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
                      {achievements.length ? (
                        achievements.map((achievement) => (
                          <Card
                            key={achievement.id}
                            className={`card-pixel ${achievement.unlocked ? "shadow-glow" : "opacity-50"}`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${achievement.unlocked ? "bg-primary" : "bg-muted"}`}>
                                  <Trophy
                                    size={20}
                                    className={
                                      achievement.unlocked
                                        ? "text-primary-foreground"
                                        : "text-muted-foreground"
                                    }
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
                        ))
                      ) : (
                        <Card className="card-pixel">
                          <CardContent className="p-6 text-center font-retro text-sm text-muted-foreground">
                            <Trophy className="mx-auto mb-2 text-accent" size={24} />
                            Start your learning journey to earn achievements.
                          </CardContent>
                        </Card>
                      )}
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
                          <h3 className="font-pixel text-lg text-primary">{profile.lifetimeXp}</h3>
                          <p className="font-retro text-sm text-muted-foreground">Total XP Earned</p>
                        </CardContent>
                      </Card>

                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center">
                          <Calendar className="mx-auto text-secondary mb-2" size={24} />
                          <h3 className="font-pixel text-lg text-primary">{profile.streak}</h3>
                          <p className="font-retro text-sm text-muted-foreground">Day Streak</p>
                        </CardContent>
                      </Card>

                      <Card className="card-pixel">
                        <CardContent className="p-4 text-center">
                          <Brain className="mx-auto text-accent mb-2" size={24} />
                          <h3 className="font-pixel text-lg text-primary">{profile.completedMissions}</h3>
                          <p className="font-retro text-sm text-muted-foreground">Missions Completed</p>
                        </CardContent>
                      </Card>
                    </div>

                    {assessment && (
                      <Card className="card-pixel">
                        <CardHeader>
                          <CardTitle className="font-pixel text-lg flex items-center gap-2">
                            <BookOpen className="text-secondary" /> Latest Assessment Summary
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 font-retro text-sm">
                          <div className="flex justify-between">
                            <span>Recommended Level</span>
                            <Badge variant="outline">{assessment.recommendedLevel}</Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(assessment.subjectScores).map(([subject, score]) => (
                              <div key={subject} className="flex items-center justify-between">
                                <span>{subject}</span>
                                <span className="text-primary font-pixel text-xs">{score}%</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="career">
                  <CareerGuidance avatarAppearance={avatar} assessment={assessment ?? undefined} />
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
