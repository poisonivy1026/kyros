import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Zap, Clock, Power, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useGameState } from '@/hooks/use-game-state';

interface EnergyShieldProps {
  className?: string;
}

interface PowerUp {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  duration: number;
  color: string;
}

const powerUps: PowerUp[] = [
  {
    id: 'focus_amplifier',
    name: 'Focus Amplifier',
    icon: <Zap size={16} />,
    description: '+50% concentration boost',
    duration: 30000,
    color: 'bg-yellow-500'
  },
  {
    id: 'learning_aura',
    name: 'Learning Aura',
    icon: <Shield size={16} />,
    description: '+25% XP gain boost',
    duration: 45000,
    color: 'bg-blue-500'
  },
  {
    id: 'stress_barrier',
    name: 'Stress Barrier',
    icon: <AlertTriangle size={16} />,
    description: 'Immunity to distractions',
    duration: 60000,
    color: 'bg-green-500'
  }
];

export const EnergyShield: React.FC<EnergyShieldProps> = ({ className }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [selectedPowerUp, setSelectedPowerUp] = useState<PowerUp | null>(null);
  const { toast } = useToast();
  const { gameState, activateEnergyShield, getRemainingShieldTime } = useGameState();

  const remainingTime = getRemainingShieldTime();
  const isActive = gameState.energyShieldActive;
  const isOnCooldown = gameState.shieldCooldown;

  useEffect(() => {
    // Update remaining time display
    const timer = setInterval(() => {
      // Force re-render to update remaining time
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingTime]);

  const handleActivateShield = (powerUp?: PowerUp) => {
    const duration = powerUp ? powerUp.duration : 60000; // Default 1 minute
    const success = activateEnergyShield(duration);
    
    if (success) {
      setSelectedPowerUp(powerUp || null);
      
      toast({
        title: "Energy Shield Activated! 🛡️",
        description: powerUp 
          ? `${powerUp.name} activated for ${Math.round(duration / 1000)}s`
          : `Basic shield activated for ${Math.round(duration / 1000)}s`,
      });
    } else {
      toast({
        title: "Shield Unavailable",
        description: isOnCooldown 
          ? "Energy Shield is recharging. Please wait." 
          : "Shield is already active!",
        variant: "destructive",
      });
    }
  };

  const formatTime = (milliseconds: number) => {
    const seconds = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${seconds}s`;
  };

  const getShieldStatus = () => {
    if (isActive) {
      return {
        status: 'Active',
        color: 'text-green-500',
        bgColor: 'bg-green-500/10',
        borderColor: 'border-green-500/50',
        icon: <Shield className="animate-pulse" />
      };
    }
    
    if (isOnCooldown) {
      return {
        status: 'Recharging',
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/50',
        icon: <Clock className="animate-spin" />
      };
    }
    
    return {
      status: 'Ready',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/50',
      icon: <Power />
    };
  };

  const shieldStatus = getShieldStatus();

  return (
    <div className={`relative ${className}`}>
      {/* Main Shield Display */}
      <Card className={`border-2 ${shieldStatus.borderColor} ${shieldStatus.bgColor} transition-all duration-300`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full ${isActive ? 'bg-green-500/20 animate-pulse' : 'bg-muted'} flex items-center justify-center`}>
                <div className={shieldStatus.color}>
                  {shieldStatus.icon}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-pixel text-sm">Energy Shield</h3>
                  <Badge 
                    variant={isActive ? "default" : isOnCooldown ? "secondary" : "outline"} 
                    className="font-retro text-xs"
                  >
                    {shieldStatus.status}
                  </Badge>
                </div>
                {isActive && (
                  <p className="font-retro text-xs text-muted-foreground">
                    {selectedPowerUp ? selectedPowerUp.name : 'Basic Protection'} - {formatTime(remainingTime)}
                  </p>
                )}
                {isOnCooldown && (
                  <p className="font-retro text-xs text-muted-foreground">
                    Cooldown: {formatTime(5 * 60 * 1000 - (Date.now() - (gameState.energyShieldEndTime?.getTime() || 0)))}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Quick Activate Button */}
              <Button
                size="sm"
                onClick={() => handleActivateShield()}
                disabled={isActive || isOnCooldown}
                variant={isActive ? "secondary" : "pixel"}
                className="font-retro text-xs"
              >
                {isActive ? 'Active' : isOnCooldown ? 'Cooldown' : 'Activate'}
              </Button>
              
              {/* Details Toggle */}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowDetails(!showDetails)}
                className="font-retro text-xs"
              >
                {showDetails ? 'Hide' : 'Details'}
              </Button>
            </div>
          </div>

          {/* Visual Shield Effect */}
          {isActive && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="w-full h-full border-2 border-green-500/30 rounded-lg animate-pulse"></div>
              <div className="w-full h-full border-2 border-green-500/20 rounded-lg animate-ping" style={{ animationDuration: '2s' }}></div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Panel */}
      {showDetails && (
        <Card className="mt-4 border-primary/30">
          <CardContent className="p-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-pixel text-sm mb-2">Power-Ups</h4>
                <div className="grid gap-2">
                  {powerUps.map((powerUp) => (
                    <div
                      key={powerUp.id}
                      className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-muted"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 ${powerUp.color} rounded-full flex items-center justify-center text-white`}>
                          {powerUp.icon}
                        </div>
                        <div>
                          <p className="font-retro text-sm">{powerUp.name}</p>
                          <p className="font-retro text-xs text-muted-foreground">
                            {powerUp.description} • {Math.round(powerUp.duration / 1000)}s
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleActivateShield(powerUp)}
                        disabled={isActive || isOnCooldown}
                        variant="outline"
                        className="font-retro text-xs"
                      >
                        Activate
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-accent/10 rounded-lg border border-accent/30">
                <h4 className="font-pixel text-sm mb-2 text-accent">Shield Benefits</h4>
                <ul className="space-y-1 font-retro text-xs text-muted-foreground">
                  <li>• Blocks distractions during study sessions</li>
                  <li>• Enhances focus and concentration</li>
                  <li>• Provides XP bonuses when active</li>
                  <li>• Protects against mental fatigue</li>
                </ul>
              </div>

              {gameState.powerUpsActive.length > 0 && (
                <div>
                  <h4 className="font-pixel text-sm mb-2">Active Effects</h4>
                  <div className="flex flex-wrap gap-2">
                    {gameState.powerUpsActive.map((effect, index) => (
                      <Badge key={index} variant="secondary" className="font-retro text-xs">
                        {effect.replace('_', ' ').toUpperCase()}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};