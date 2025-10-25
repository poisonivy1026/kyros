import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HealingFountain } from '@/components/wellbeing/HealingFountain';
import { EnergyShieldTimer } from '@/components/wellbeing/EnergyShieldTimer';
import { SensorySettings } from '@/components/wellbeing/SensorySettings';
import { MoodDragonProgress } from '@/components/wellbeing/MoodDragonProgress';
import { CBTSession } from '@/components/wellbeing/CBTSession';
import { BuffIndicator } from '@/components/BuffIndicator';
import { useWellbeing } from '@/store/wellbeingStore';
import { ArrowLeft, Sparkles, Heart } from 'lucide-react';

export const WellbeingHub: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useWellbeing();

  return (
    <div className="min-h-screen bg-background stars-bg">
      <BuffIndicator />
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft size={20} />
            </Button>
            <div>
              <h1 className="text-3xl font-pixel text-primary flex items-center gap-2">
                <Sparkles className="text-accent" />
                Wellbeing Hub
              </h1>
              <p className="text-muted-foreground font-retro mt-1">
                Your healing fountain powered by Cure.ai
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-retro text-muted-foreground">Current Streak</p>
              <p className="text-2xl font-pixel text-primary">{state.currentStreak} days 🔥</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="checkin" className="space-y-4">
              <TabsList className="grid w-full grid-cols-3 font-retro">
                <TabsTrigger value="checkin">Check-In</TabsTrigger>
                <TabsTrigger value="mindfulness">Mindfulness</TabsTrigger>
                <TabsTrigger value="focus">Focus Timer</TabsTrigger>
              </TabsList>

              <TabsContent value="checkin" className="space-y-6">
                <HealingFountain />
              </TabsContent>

              <TabsContent value="mindfulness" className="space-y-6">
                <CBTSession />
              </TabsContent>

              <TabsContent value="focus" className="space-y-6">
                <EnergyShieldTimer />
              </TabsContent>
            </Tabs>

            <SensorySettings />
          </div>

          <div className="space-y-6">
            <MoodDragonProgress />

            {state.activeBuffs.length > 0 && (
              <div className="card-pixel p-4 space-y-3">
                <h3 className="font-pixel text-sm flex items-center gap-2">
                  <Heart className="text-secondary" size={16} />
                  Active Buffs
                </h3>
                <div className="space-y-2">
                  {state.activeBuffs.map((buff) => {
                    const timeLeft = Math.max(
                      0,
                      Math.floor((buff.expiresAt.getTime() - Date.now()) / 1000 / 60)
                    );
                    return (
                      <div
                        key={buff.id}
                        className="bg-secondary/10 border border-secondary rounded-lg p-3"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-retro text-sm">{buff.name}</p>
                          <p className="text-xs font-pixel text-secondary">
                            {timeLeft}m
                          </p>
                        </div>
                        <p className="text-xs font-retro text-muted-foreground">
                          {buff.effect}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="card-pixel p-4 space-y-3">
              <h3 className="font-pixel text-sm">Quick Stats</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Total Check-ins</span>
                  <span className="font-pixel text-xs text-accent">
                    {state.moodEntries.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-retro text-sm">CBT Sessions</span>
                  <span className="font-pixel text-xs text-primary">
                    {state.totalSessions}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-retro text-sm">Longest Streak</span>
                  <span className="font-pixel text-xs text-secondary">
                    {state.longestStreak} days
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
