import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useWellbeing } from '@/store/wellbeingStore';
import { useToast } from '@/hooks/use-toast';
import { Shield, Play, Pause, RotateCcw } from 'lucide-react';

const FOCUS_DURATIONS = [
  { label: '5 min', value: 5 * 60, xp: 10 },
  { label: '15 min', value: 15 * 60, xp: 25 },
  { label: '25 min', value: 25 * 60, xp: 50 },
  { label: '45 min', value: 45 * 60, xp: 100 }
];

export const EnergyShieldTimer: React.FC = () => {
  const { addBuff } = useWellbeing();
  const { toast } = useToast();
  const [selectedDuration, setSelectedDuration] = useState(FOCUS_DURATIONS[2]);
  const [timeRemaining, setTimeRemaining] = useState(selectedDuration.value);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeRemaining]);

  const handleComplete = () => {
    setIsRunning(false);
    setIsCompleted(true);

    const buff = {
      id: `shield-${Date.now()}`,
      name: 'Energy Shield',
      type: 'energy-shield' as const,
      duration: 30 * 60 * 1000,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      effect: 'Reduced hazard damage, +1 extra life'
    };

    addBuff(buff);

    toast({
      title: '🛡️ Energy Shield Activated!',
      description: `+${selectedDuration.xp} XP! Shield active for 30 minutes.`,
    });
  };

  const handleStart = () => {
    if (isCompleted) {
      handleReset();
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsCompleted(false);
    setTimeRemaining(selectedDuration.value);
  };

  const handleDurationChange = (duration: typeof FOCUS_DURATIONS[number]) => {
    if (!isRunning) {
      setSelectedDuration(duration);
      setTimeRemaining(duration.value);
      setIsCompleted(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((selectedDuration.value - timeRemaining) / selectedDuration.value) * 100;

  return (
    <Card className="card-pixel">
      <CardHeader>
        <CardTitle className="font-pixel flex items-center gap-2">
          <Shield className="text-secondary" size={20} />
          Energy Shield Timer
        </CardTitle>
        <CardDescription className="font-retro">
          Focus session to earn protective buffs
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center space-y-4">
          <div className="text-6xl font-pixel text-primary">
            {formatTime(timeRemaining)}
          </div>
          
          <Progress value={progress} className="h-3" />

          {isCompleted && (
            <div className="bg-secondary/20 border border-secondary rounded-lg p-3">
              <p className="font-retro text-sm text-secondary">
                🎉 Focus session complete! Shield activated!
              </p>
            </div>
          )}
        </div>

        {!isRunning && !isCompleted && (
          <div>
            <label className="font-retro text-sm mb-3 block">Select Duration</label>
            <div className="grid grid-cols-4 gap-2">
              {FOCUS_DURATIONS.map((duration) => (
                <Button
                  key={duration.value}
                  variant={selectedDuration.value === duration.value ? 'default' : 'outline'}
                  className="font-retro text-xs"
                  onClick={() => handleDurationChange(duration)}
                  disabled={isRunning}
                >
                  {duration.label}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          {!isRunning ? (
            <Button
              onClick={handleStart}
              className="flex-1 font-retro"
            >
              <Play size={16} className="mr-2" />
              {isCompleted ? 'Start New Session' : 'Start'}
            </Button>
          ) : (
            <Button
              onClick={handlePause}
              variant="secondary"
              className="flex-1 font-retro"
            >
              <Pause size={16} className="mr-2" />
              Pause
            </Button>
          )}
          
          <Button
            onClick={handleReset}
            variant="outline"
            className="font-retro"
            disabled={!isRunning && timeRemaining === selectedDuration.value}
          >
            <RotateCcw size={16} />
          </Button>
        </div>

        <div className="text-center text-xs font-retro text-muted-foreground">
          Complete a focus session to earn +{selectedDuration.xp} XP and an Energy Shield buff
        </div>
      </CardContent>
    </Card>
  );
};
