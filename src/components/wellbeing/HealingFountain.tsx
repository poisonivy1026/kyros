import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { useWellbeing } from '@/store/wellbeingStore';
import { cureAiClient, MoodEntry } from '@/services/cureAiClient';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Heart, CloudRain, Wind, Zap as ZapIcon, Smile } from 'lucide-react';

const moodOptions = [
  { value: 'happy', label: 'Happy', icon: Smile, color: 'text-yellow-500' },
  { value: 'calm', label: 'Calm', icon: Wind, color: 'text-blue-400' },
  { value: 'energetic', label: 'Energetic', icon: ZapIcon, color: 'text-orange-500' },
  { value: 'sad', label: 'Sad', icon: CloudRain, color: 'text-blue-600' },
  { value: 'anxious', label: 'Anxious', icon: Heart, color: 'text-purple-500' },
  { value: 'stressed', label: 'Stressed', icon: Sparkles, color: 'text-red-500' }
] as const;

export const HealingFountain: React.FC = () => {
  const { addMoodEntry, incrementStreak, updateMoodDragonProgress, state, canCheckInToday } = useWellbeing();
  const { toast } = useToast();
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [intensity, setIntensity] = useState([5]);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [response, setResponse] = useState<string>('');

  const canCheckIn = canCheckInToday();

  const handleSubmit = async () => {
    if (!selectedMood) {
      toast({
        title: 'Select a mood',
        description: 'Please choose how you\'re feeling today',
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const entry: MoodEntry = {
        timestamp: new Date(),
        mood: selectedMood as any,
        intensity: intensity[0],
        note: note || undefined
      };

      const result = await cureAiClient.logMood(entry);
      
      addMoodEntry(entry);
      incrementStreak();
      
      const dragonProgress = Math.min(100, state.moodDragonProgress + 10);
      updateMoodDragonProgress(dragonProgress);

      setResponse(result.supportiveText);
      
      toast({
        title: '✨ Check-in Complete!',
        description: `+${result.xpGained} XP earned! Your streak continues!`,
      });

      setSelectedMood('');
      setIntensity([5]);
      setNote('');
    } catch (error) {
      toast({
        title: 'Check-in Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="card-pixel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-pixel flex items-center gap-2">
              <Sparkles className="text-accent" size={20} />
              Healing Fountain
            </CardTitle>
            <CardDescription className="font-retro">
              Check in with your emotions daily
            </CardDescription>
          </div>
          <Badge variant={canCheckIn ? 'default' : 'secondary'} className="font-retro">
            {state.currentStreak} day streak 🔥
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {!canCheckIn && (
          <div className="bg-accent/10 border border-accent rounded-lg p-4 text-center">
            <p className="font-retro text-sm">
              ✅ You've already checked in today! Come back tomorrow to continue your streak.
            </p>
          </div>
        )}

        {response && (
          <div className="bg-primary/10 border border-primary rounded-lg p-4">
            <p className="font-retro text-sm">{response}</p>
          </div>
        )}

        <div>
          <label className="font-retro text-sm mb-3 block">How are you feeling today?</label>
          <div className="grid grid-cols-3 gap-3">
            {moodOptions.map(({ value, label, icon: Icon, color }) => (
              <Button
                key={value}
                variant={selectedMood === value ? 'default' : 'outline'}
                className="font-retro flex flex-col gap-2 h-auto py-4"
                onClick={() => setSelectedMood(value)}
                disabled={!canCheckIn}
              >
                <Icon className={selectedMood === value ? '' : color} size={24} />
                <span className="text-xs">{label}</span>
              </Button>
            ))}
          </div>
        </div>

        {selectedMood && (
          <>
            <div>
              <label className="font-retro text-sm mb-3 block">
                Intensity: {intensity[0]}/10
              </label>
              <Slider
                value={intensity}
                onValueChange={setIntensity}
                min={1}
                max={10}
                step={1}
                className="w-full"
                disabled={!canCheckIn}
              />
            </div>

            <div>
              <label className="font-retro text-sm mb-2 block">
                What's on your mind? (Optional)
              </label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share your thoughts..."
                className="font-retro resize-none"
                rows={3}
                disabled={!canCheckIn}
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !canCheckIn}
              className="w-full font-retro"
            >
              {isSubmitting ? 'Checking in...' : 'Complete Check-in'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};
