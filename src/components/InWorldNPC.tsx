import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Heart, BookOpen, Shield } from 'lucide-react';

interface InWorldNPCProps {
  type: 'sage' | 'fountain' | 'spellbook' | 'shield';
  name: string;
  description: string;
  icon: React.ReactNode;
  isActive?: boolean;
  cooldown?: boolean;
  onClick: () => void;
  questHint?: string;
  progress?: number;
}

export const InWorldNPC: React.FC<InWorldNPCProps> = ({
  type,
  name,
  description,
  icon,
  isActive = true,
  cooldown = false,
  onClick,
  questHint,
  progress
}) => {
  const getNPCStyles = () => {
    switch (type) {
      case 'sage':
        return {
          bgColor: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20',
          borderColor: 'border-purple-500/50',
          iconBg: 'bg-gradient-to-br from-purple-400 to-pink-500',
          glowColor: 'shadow-purple-500/50'
        };
      case 'fountain':
        return {
          bgColor: 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20',
          borderColor: 'border-cyan-500/50',
          iconBg: 'bg-gradient-to-br from-cyan-400 to-blue-500',
          glowColor: 'shadow-cyan-500/50'
        };
      case 'spellbook':
        return {
          bgColor: 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20',
          borderColor: 'border-indigo-500/50',
          iconBg: 'bg-gradient-to-br from-indigo-400 to-purple-500',
          glowColor: 'shadow-indigo-500/50'
        };
      case 'shield':
        return {
          bgColor: 'bg-gradient-to-br from-green-500/20 to-emerald-500/20',
          borderColor: 'border-green-500/50',
          iconBg: 'bg-gradient-to-br from-green-400 to-emerald-500',
          glowColor: 'shadow-green-500/50'
        };
      default:
        return {
          bgColor: 'bg-muted/20',
          borderColor: 'border-muted/50',
          iconBg: 'bg-muted',
          glowColor: 'shadow-muted/50'
        };
    }
  };

  const styles = getNPCStyles();

  return (
    <div className="relative group">
      {/* NPC Container */}
      <div
        className={`
          relative p-4 rounded-lg border-2 transition-all duration-300 cursor-pointer
          ${styles.bgColor} ${styles.borderColor}
          ${isActive && !cooldown ? 'hover:scale-105 shadow-lg' : 'opacity-60'}
          ${isActive && !cooldown ? `shadow-glow ${styles.glowColor}` : ''}
        `}
        onClick={isActive && !cooldown ? onClick : undefined}
      >
        {/* Status Indicator */}
        <div className="absolute top-2 right-2">
          {cooldown ? (
            <Badge variant="secondary" className="font-retro text-xs">
              Cooldown
            </Badge>
          ) : isActive ? (
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          ) : (
            <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
          )}
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-3">
          <div className={`w-16 h-16 ${styles.iconBg} rounded-full flex items-center justify-center text-white ${isActive && !cooldown ? 'animate-glow-pulse' : ''}`}>
            {icon}
          </div>
        </div>

        {/* Name */}
        <h3 className="font-pixel text-sm text-center mb-1">{name}</h3>
        
        {/* Description */}
        <p className="font-retro text-xs text-muted-foreground text-center mb-3">
          {description}
        </p>

        {/* Progress Bar (if applicable) */}
        {progress !== undefined && (
          <div className="mb-3">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Quest Hint */}
        {questHint && (
          <div className="p-2 bg-accent/10 rounded border border-accent/30 mb-3">
            <p className="font-retro text-xs text-accent text-center">
              💡 {questHint}
            </p>
          </div>
        )}

        {/* Action Button */}
        <Button
          size="sm"
          variant={isActive && !cooldown ? "pixel" : "outline"}
          className="w-full font-retro text-xs"
          disabled={!isActive || cooldown}
        >
          {cooldown ? 'Unavailable' : isActive ? 'Interact' : 'Locked'}
        </Button>
      </div>

      {/* Hover Effects */}
      {isActive && !cooldown && (
        <div className="absolute inset-0 rounded-lg border-2 border-primary/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-t from-primary/10 to-transparent"></div>
        </div>
      )}
    </div>
  );
};

// Pre-configured NPC instances for easier usage
export const PixelSageNPC: React.FC<{ onClick: () => void; cooldown?: boolean }> = ({ onClick, cooldown = false }) => (
  <InWorldNPC
    type="sage"
    name="Pixel Sage"
    description="Ancient keeper of knowledge"
    icon={<Sparkles size={24} />}
    isActive={true}
    cooldown={cooldown}
    onClick={onClick}
    questHint="Ask for learning wisdom"
  />
);

export const HealingFountainNPC: React.FC<{ onClick: () => void; available?: boolean }> = ({ onClick, available = true }) => (
  <InWorldNPC
    type="fountain"
    name="Healing Fountain"
    description="Restore your wellbeing"
    icon={<Heart size={24} />}
    isActive={available}
    onClick={onClick}
    questHint="Daily mood check-in"
  />
);

export const SpellbookNPC: React.FC<{ onClick: () => void; unlocked?: boolean }> = ({ onClick, unlocked = true }) => (
  <InWorldNPC
    type="spellbook"
    name="Arcane Spellbook"
    description="Practice magical knowledge"
    icon={<BookOpen size={24} />}
    isActive={unlocked}
    onClick={onClick}
    questHint="Master flashcard spells"
  />
);

export const EnergyShieldNPC: React.FC<{ onClick: () => void; active?: boolean; cooldown?: boolean }> = ({ onClick, active = false, cooldown = false }) => (
  <InWorldNPC
    type="shield"
    name="Energy Shield"
    description="Activate protective power"
    icon={<Shield size={24} />}
    isActive={true}
    cooldown={cooldown}
    onClick={onClick}
    questHint={active ? "Shield active" : "Boost your focus"}
  />
);