import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Heart, Zap } from 'lucide-react';
import kyrosAvatar from '@/assets/kyros-avatar.png';
import type { EquipmentSlot, InventoryItem } from '@/state/inventory';

interface AvatarCompanionProps {
  level: number;
  xp: number;
  maxXp: number;
  mood: 'happy' | 'excited' | 'focused' | 'tired';
  name: string;
  onInteract: () => void;
  equippedItems?: Partial<Record<EquipmentSlot, InventoryItem | null>>;
}

export const AvatarCompanion: React.FC<AvatarCompanionProps> = ({
  level,
  xp,
  maxXp,
  mood,
  name,
  onInteract,
  equippedItems
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);

  const equippedList = useMemo(() => {
    if (!equippedItems) {
      return [] as Array<{ slot: EquipmentSlot; item: InventoryItem }>;
    }
    return (Object.entries(equippedItems) as [EquipmentSlot, InventoryItem | null][])
      .filter(([, item]) => Boolean(item))
      .map(([slot, item]) => ({ slot, item: item as InventoryItem }));
  }, [equippedItems]);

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

          {equippedList.length > 0 && (
            <div className="space-y-2">
              <p className="font-pixel text-[11px] uppercase tracking-wider text-primary">Equipped Gear</p>
              <div className="grid gap-2">
                {equippedList.map(({ slot, item }) => (
                  <div
                    key={slot}
                    className="flex items-center justify-between rounded-md border border-primary/40 bg-primary/10 px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg" aria-hidden>
                        {item.icon}
                      </span>
                      <div className="text-left">
                        <p className="font-pixel text-[10px] uppercase text-primary">{slot}</p>
                        <p className="text-[11px] font-retro text-foreground">{item.name}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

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