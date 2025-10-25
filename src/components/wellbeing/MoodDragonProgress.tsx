import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useWellbeing } from '@/store/wellbeingStore';
import { Flame, Shield, Sparkles } from 'lucide-react';

const getMilestones = (progress: number) => {
  return [
    { threshold: 0, label: 'Dragon Awakening', unlocked: true, icon: Sparkles },
    { threshold: 25, label: 'First Breath', unlocked: progress >= 25, icon: Flame },
    { threshold: 50, label: 'Wings Unfurled', unlocked: progress >= 50, icon: Shield },
    { threshold: 75, label: 'Dragon\'s Roar', unlocked: progress >= 75, icon: Flame },
    { threshold: 100, label: 'Boss Battle Ready!', unlocked: progress >= 100, icon: Shield }
  ];
};

export const MoodDragonProgress: React.FC = () => {
  const { state } = useWellbeing();
  const { moodDragonProgress, currentStreak } = state;
  const milestones = getMilestones(moodDragonProgress);
  const nextMilestone = milestones.find(m => !m.unlocked);

  return (
    <Card className="card-pixel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-pixel flex items-center gap-2">
              <Flame className="text-orange-500" size={20} />
              Mood Dragon Progress
            </CardTitle>
            <CardDescription className="font-retro">
              Grow your wellbeing streak to unlock the boss battle
            </CardDescription>
          </div>
          <Badge variant="secondary" className="font-retro">
            {Math.floor(moodDragonProgress)}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative">
          <div className="text-center mb-4">
            <div className="text-6xl mb-2">🐉</div>
            <p className="font-retro text-sm text-muted-foreground">
              {moodDragonProgress >= 100 
                ? 'Your dragon is ready for battle!' 
                : `Dragon is ${Math.floor(moodDragonProgress)}% awakened`}
            </p>
          </div>

          <Progress value={moodDragonProgress} className="h-4" />
          
          {nextMilestone && (
            <div className="mt-2 text-center">
              <p className="text-xs font-retro text-muted-foreground">
                Next: {nextMilestone.label} at {nextMilestone.threshold}%
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h4 className="font-pixel text-sm">Milestones</h4>
          <div className="space-y-2">
            {milestones.map((milestone) => {
              const Icon = milestone.icon;
              return (
                <div
                  key={milestone.threshold}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
                    milestone.unlocked 
                      ? 'bg-primary/10 border border-primary' 
                      : 'bg-muted/50 opacity-50'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${
                    milestone.unlocked ? 'bg-primary' : 'bg-muted'
                  }`}>
                    <Icon size={16} className={
                      milestone.unlocked ? 'text-primary-foreground' : 'text-muted-foreground'
                    } />
                  </div>
                  <div className="flex-1">
                    <p className="font-retro text-sm">{milestone.label}</p>
                    <p className="text-xs text-muted-foreground font-retro">
                      {milestone.threshold}% progress
                    </p>
                  </div>
                  {milestone.unlocked && (
                    <Badge variant="default" className="font-retro text-xs">
                      ✓
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-secondary/20 border border-secondary rounded-lg p-4 space-y-2">
          <h4 className="font-pixel text-sm text-secondary">How to Progress</h4>
          <ul className="space-y-1 text-xs font-retro text-muted-foreground">
            <li>✓ Daily mood check-ins (+10% each)</li>
            <li>✓ Complete CBT sessions (+5% each)</li>
            <li>✓ Finish focus timer sessions (+5% each)</li>
            <li>✓ Maintain your wellbeing streak (bonus +2% per day)</li>
          </ul>
        </div>

        {moodDragonProgress >= 100 && (
          <div className="bg-accent/20 border border-accent rounded-lg p-4 text-center shadow-glow">
            <p className="font-pixel text-accent mb-2">🎉 Boss Battle Unlocked!</p>
            <p className="text-xs font-retro text-muted-foreground">
              Visit the adventure map to challenge the Mood Dragon
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
