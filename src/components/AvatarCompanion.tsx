import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Heart, Zap } from 'lucide-react';
import kyrosAvatar from '@/assets/kyros-avatar.png';

interface AvatarCompanionProps {
  level: number;
  xp: number;
  maxXp: number;
  mood: 'happy' | 'excited' | 'focused' | 'tired';
  name: string;
  onInteract: () => void;
}

export const AvatarCompanion: React.FC<AvatarCompanionProps> = ({
  level,
  xp,
  maxXp,
  mood,
  name,
  onInteract
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);

  const getMoodEmoji = (mood: string) => {
    switch (mood) {
      case 'happy': return '😊';
      case 'excited': return '🎉';
      case 'focused': return '🎯';
      case 'tired': return '😴';
      default: return '😊';
    }
  };

  const handleAvatarClick = () => {
    setIsAnimating(true);
    setShowSparkles(true);
    onInteract();
    
    setTimeout(() => {
      setIsAnimating(false);
      setShowSparkles(false);
    }, 1000);
  };

  return (
    <Card className="card-pixel border-primary/50">
      <CardContent className="p-6">
        <div className="text-center space-y-4">
          {/* Avatar */}
          <div className="relative mx-auto w-24 h-24">
            <img
              src={kyrosAvatar}
              alt="Kyros Avatar"
              className={`w-full h-full object-contain cursor-pointer transition-transform duration-200 ${
                isAnimating ? 'animate-pixel-bounce' : 'hover:scale-110'
              }`}
              onClick={handleAvatarClick}
            />
            
            {/* Sparkles Animation */}
            {showSparkles && (
              <div className="absolute inset-0 pointer-events-none">
                <Sparkles className="absolute top-0 right-0 text-accent animate-sparkle" size={16} />
                <Sparkles className="absolute bottom-2 left-2 text-secondary animate-sparkle" size={12} style={{ animationDelay: '0.3s' }} />
                <Sparkles className="absolute top-4 left-0 text-primary-glow animate-sparkle" size={14} style={{ animationDelay: '0.6s' }} />
              </div>
            )}
            
            {/* Mood Indicator */}
            <div className="absolute -bottom-2 -right-2 text-2xl bg-card rounded-full p-1 border-2 border-primary">
              {getMoodEmoji(mood)}
            </div>
          </div>

          {/* Avatar Info */}
          <div className="space-y-2">
            <h3 className="font-pixel text-lg text-primary">{name}</h3>
            <div className="flex items-center justify-center gap-2 text-sm">
              <Zap className="text-accent" size={16} />
              <span className="font-retro">Level {level}</span>
            </div>
          </div>

          {/* XP Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-retro">
              <span>XP: {xp}</span>
              <span>{maxXp}</span>
            </div>
            <div className="xp-bar h-3 rounded-lg">
              <div 
                className="xp-fill h-full rounded-lg"
                style={{ width: `${(xp / maxXp) * 100}%` }}
              />
            </div>
          </div>

          {/* Interaction Button */}
          <Button 
            variant="pixel" 
            size="sm" 
            onClick={handleAvatarClick}
            className="w-full"
          >
            <Heart size={14} />
            Chat with {name}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};