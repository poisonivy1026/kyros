import React, { useState, useEffect } from 'react';
import { useWellbeing } from '@/store/wellbeingStore';
import { Shield, Brain, Zap, Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const buffIcons = {
  'energy-shield': Shield,
  'mental-clarity': Brain,
  'focus-boost': Zap,
  'calm-aura': Heart
};

export const BuffIndicator: React.FC = () => {
  const { state } = useWellbeing();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(state.activeBuffs.length > 0);
  }, [state.activeBuffs]);

  if (!visible || state.activeBuffs.length === 0) {
    return null;
  }

  return (
    <div className="buff-indicator space-y-2">
      {state.activeBuffs.map((buff) => {
        const Icon = buffIcons[buff.type] || Shield;
        const timeLeft = Math.max(
          0,
          Math.floor((buff.expiresAt.getTime() - Date.now()) / 1000 / 60)
        );

        return (
          <Badge
            key={buff.id}
            variant="secondary"
            className="font-retro flex items-center gap-2 px-3 py-2 shadow-glow"
          >
            <Icon size={16} />
            <span className="text-xs">{buff.name}</span>
            <span className="text-xs text-muted-foreground">
              {timeLeft}m
            </span>
          </Badge>
        );
      })}
    </div>
  );
};
