import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Droplets, Sparkles, Sun, Moon, Cloud, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useGameState } from '@/hooks/use-game-state';

interface MoodOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  message: string;
  buff: string;
}

const moodOptions: MoodOption[] = [
  {
    id: 'energetic',
    label: 'Energetic',
    icon: <Sun size={20} />,
    color: 'bg-yellow-500',
    message: 'Your vibrant energy illuminates the path ahead! The Healing Fountain grants you +20% XP bonus for your next activity.',
    buff: 'energy_boost'
  },
  {
    id: 'focused',
    label: 'Focused',
    icon: <Star size={20} />,
    color: 'bg-blue-500',
    message: 'Your mind is as clear as pristine waters! The Fountain blesses you with enhanced concentration for complex tasks.',
    buff: 'focus_boost'
  },
  {
    id: 'creative',
    label: 'Creative',
    icon: <Sparkles size={20} />,
    color: 'bg-purple-500',
    message: 'Your creative spirit flows like magic! The Fountain inspires you with innovative problem-solving abilities.',
    buff: 'creativity_boost'
  },
  {
    id: 'calm',
    label: 'Calm',
    icon: <Moon size={20} />,
    color: 'bg-indigo-500',
    message: 'Your inner peace creates a sanctuary for learning. The Fountain grants you stress-free study sessions.',
    buff: 'calm_boost'
  },
  {
    id: 'challenged',
    label: 'Challenged',
    icon: <Cloud size={20} />,
    color: 'bg-gray-500',
    message: 'Even in challenging times, your strength shines through. The Fountain offers you resilience and determination.',
    buff: 'resilience_boost'
  },
  {
    id: 'happy',
    label: 'Happy',
    icon: <Heart size={20} />,
    color: 'bg-pink-500',
    message: 'Your joy creates ripples of positive energy! The Fountain amplifies your happiness into a learning superpower.',
    buff: 'happiness_boost'
  }
];

interface HealingFountainProps {
  onClose: () => void;
}

export const HealingFountain: React.FC<HealingFountainProps> = ({ onClose }) => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [currentBuff, setCurrentBuff] = useState<string | null>(null);
  const { toast } = useToast();
  const { gameState, checkInMood } = useGameState();

  const handleMoodSelect = (moodId: string) => {
    setSelectedMood(moodId);
    setIsAnimating(true);
    
    // Simulate fountain effect
    setTimeout(() => {
      const mood = moodOptions.find(m => m.id === moodId);
      if (mood) {
        checkInMood(moodId);
        setCurrentBuff(mood.buff);
        setShowResult(true);
        
        toast({
          title: "Fountain Blessing Received!",
          description: mood.message,
        });
      }
      setIsAnimating(false);
    }, 2000);
  };

  const handleComplete = () => {
    onClose();
  };

  const canCheckIn = !gameState.lastMoodCheckIn || 
    (Date.now() - gameState.lastMoodCheckIn.getTime()) > 18 * 60 * 60 * 1000; // 18 hours to allow next day check-ins

  const selectedMoodData = moodOptions.find(m => m.id === selectedMood);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl border-cyan-500/50 shadow-glow">
        <CardHeader className="pb-4 bg-gradient-to-r from-cyan-500/20 to-blue-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
                  <Droplets className="text-white" size={24} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-cyan-300 rounded-full animate-ping"></div>
              </div>
              <div>
                <CardTitle className="font-pixel text-lg text-cyan-400">Healing Fountain</CardTitle>
                <p className="font-retro text-sm text-muted-foreground mt-1">
                  {canCheckIn ? "Check in with your inner self" : "Return tomorrow for another blessing"}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-muted-foreground hover:text-foreground">
              ✕
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-6">
          {!showResult ? (
            <div className="space-y-6">
              {/* Fountain Visual */}
              <div className="flex justify-center py-8">
                <div className="relative">
                  <div className="w-32 h-32 bg-gradient-to-br from-cyan-300/30 to-blue-400/30 rounded-full flex items-center justify-center">
                    <div className={`w-24 h-24 bg-gradient-to-br from-cyan-400/50 to-blue-500/50 rounded-full flex items-center justify-center ${isAnimating ? 'animate-spin' : 'animate-pulse'}`}>
                      <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                        <Droplets className="text-white" size={32} />
                      </div>
                    </div>
                  </div>
                  
                  {/* Water ripples effect */}
                  {isAnimating && (
                    <>
                      <div className="absolute inset-0 rounded-full border-2 border-cyan-400 animate-ping"></div>
                      <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping" style={{ animationDelay: '0.5s' }}></div>
                    </>
                  )}
                </div>
              </div>

              {/* Instructions */}
              {!selectedMood && (
                <div className="text-center space-y-2">
                  <h3 className="font-pixel text-lg text-primary">How are you feeling today?</h3>
                  <p className="font-retro text-sm text-muted-foreground">
                    The Healing Fountain senses your emotional state and grants blessings to support your learning journey.
                  </p>
                  {gameState.moodStreak > 0 && (
                    <Badge variant="secondary" className="font-retro">
                      🔥 {gameState.moodStreak} day streak!
                    </Badge>
                  )}
                </div>
              )}

              {/* Mood Selection */}
              {!selectedMood && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {moodOptions.map((mood) => (
                    <Button
                      key={mood.id}
                      variant="outline"
                      onClick={() => handleMoodSelect(mood.id)}
                      disabled={!canCheckIn || isAnimating}
                      className="flex flex-col items-center gap-2 h-auto p-4 hover:scale-105 transition-transform"
                    >
                      <div className={`w-12 h-12 ${mood.color} rounded-full flex items-center justify-center text-white`}>
                        {mood.icon}
                      </div>
                      <span className="font-retro text-sm">{mood.label}</span>
                    </Button>
                  ))}
                </div>
              )}

              {/* Processing State */}
              {selectedMood && isAnimating && (
                <div className="text-center space-y-4">
                  <div className="animate-pulse">
                    <Sparkles className="mx-auto text-cyan-400 mb-2" size={32} />
                    <p className="font-pixel text-primary">The Fountain is channeling your energy...</p>
                  </div>
                  <div className="flex justify-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.1}s` }}
                      ></div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Result Screen */
            <div className="space-y-6 text-center">
              <div className="flex justify-center">
                <div className={`w-16 h-16 ${selectedMoodData?.color} rounded-full flex items-center justify-center text-white animate-glow-pulse`}>
                  {selectedMoodData?.icon}
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-pixel text-xl text-primary">Blessing Received!</h3>
                <p className="font-retro text-muted-foreground">
                  You are feeling <span className="font-pixel text-accent">{selectedMoodData?.label}</span>
                </p>
              </div>

              <div className="p-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-lg border border-cyan-500/30">
                <p className="font-retro text-sm text-cyan-400">
                  {selectedMoodData?.message}
                </p>
              </div>

              {currentBuff && (
                <div className="space-y-2">
                  <Badge variant="default" className="font-retro">
                    ✨ {currentBuff.replace('_', ' ').toUpperCase()} ACTIVE
                  </Badge>
                  <p className="font-retro text-xs text-muted-foreground">
                    This blessing will empower your next learning session!
                  </p>
                </div>
              )}

              {gameState.moodStreak > 1 && (
                <div className="p-3 bg-accent/10 rounded-lg border border-accent/30">
                  <p className="font-retro text-sm text-accent">
                    🔥 {gameState.moodStreak} day wellness streak! Your consistency strengthens your inner magic!
                  </p>
                </div>
              )}

              <Button
                onClick={handleComplete}
                variant="pixel"
                className="w-full"
              >
                Continue Journey
              </Button>
            </div>
          )}

          {/* Cooldown Notice */}
          {!canCheckIn && !showResult && (
            <div className="mt-4 p-3 bg-muted/50 rounded-lg border border-muted">
              <p className="font-retro text-xs text-muted-foreground text-center">
                The Fountain needs time to replenish its magic. Return tomorrow for another blessing.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};