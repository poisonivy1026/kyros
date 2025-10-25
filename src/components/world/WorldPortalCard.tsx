import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { ArrowRight, Lock } from 'lucide-react';
import type { WorldPortalDefinition } from '@/store/worldStore';
import React from 'react';

interface WorldPortalCardProps {
  portal: WorldPortalDefinition;
  unlocked: boolean;
  onLaunch: () => void;
}

export const WorldPortalCard: React.FC<WorldPortalCardProps> = ({ portal, unlocked, onLaunch }) => {
  const Icon = portal.icon;

  return (
    <Card
      className={cn(
        'relative h-full overflow-hidden border-2 border-dashed transition-all duration-300 card-pixel',
        unlocked ? 'hover:shadow-glow hover:border-primary/60' : 'opacity-80 border-muted/60'
      )}
    >
      <div
        className={cn(
          'absolute inset-0 pointer-events-none bg-gradient-to-br opacity-60',
          portal.backgroundGradient
        )}
      />
      <CardHeader className="relative z-10 pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className={cn('p-2 rounded-lg bg-muted text-primary', portal.accentColor)}>
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <CardTitle className="font-pixel text-sm text-primary drop-shadow-[0_0_6px_rgba(59,130,246,0.45)]">
                {portal.title}
              </CardTitle>
              <p className="text-xs font-retro text-muted-foreground mt-1">{portal.description}</p>
            </div>
          </div>
          <Badge variant={unlocked ? 'secondary' : 'outline'} className="font-retro text-[10px]">
            {unlocked ? 'Unlocked' : 'Locked'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="relative z-10 space-y-3">
        <div className="flex flex-wrap gap-2 text-[11px] font-retro text-muted-foreground">
          {portal.requirements.map((requirement) => (
            <Badge key={requirement} variant="outline" className="font-retro text-[10px]">
              {requirement}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="relative z-10 pt-0">
        {unlocked ? (
          <Button variant="gaming" className="w-full font-pixel text-xs" onClick={onLaunch}>
            {portal.callToAction}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" className="w-full font-retro text-xs" disabled>
                <Lock className="mr-2 h-4 w-4" />
                {portal.callToAction}
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs font-retro text-xs">
              {portal.requirements.length > 0 ? portal.requirements.join(' • ') : 'Complete required quests to unlock.'}
            </TooltipContent>
          </Tooltip>
        )}
      </CardFooter>
    </Card>
  );
};
