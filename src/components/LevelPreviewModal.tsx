import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDesktopHub } from '@/contexts/DesktopHubContext';
import { Gamepad2, Trophy, Clock, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const LevelPreviewModal: React.FC = () => {
  const { state, hideLevelPreviewModal, selectLevel } = useDesktopHub();
  const { toast } = useToast();

  const handleEnterLevel = () => {
    if (state.levelPreviewData) {
      selectLevel(state.levelPreviewData.id);
      toast({
        title: 'Entering Level',
        description: `Transitioning to ${state.levelPreviewData.name}...`,
      });
      // In a real implementation, this would trigger a scene transition
      hideLevelPreviewModal();
      
      // Simulate level entry (placeholder)
      setTimeout(() => {
        toast({
          title: 'Level Ready!',
          description: 'Start your adventure now!',
        });
      }, 1000);
    }
  };

  if (!state.showLevelPreview || !state.levelPreviewData) {
    return null;
  }

  const { name, description, difficulty } = state.levelPreviewData;

  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'easy':
        return 'bg-green-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'hard':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <Dialog open={state.showLevelPreview} onOpenChange={hideLevelPreviewModal}>
      <DialogContent className="sm:max-w-[500px] card-pixel">
        <DialogHeader>
          <DialogTitle className="font-pixel text-2xl text-primary flex items-center gap-2">
            <Gamepad2 size={24} />
            {name}
          </DialogTitle>
          <DialogDescription className="font-retro text-base mt-2">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-4">
          {/* Difficulty Badge */}
          <div className="flex items-center gap-2">
            <span className="font-retro text-sm text-muted-foreground">Difficulty:</span>
            <Badge className={`${getDifficultyColor(difficulty)} font-retro`}>
              {difficulty}
            </Badge>
          </div>

          {/* Level Stats (Placeholder) */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-background/50 rounded-lg border border-primary/20">
            <div className="text-center">
              <Trophy className="mx-auto mb-1 text-accent" size={20} />
              <p className="font-pixel text-xs">3 Quests</p>
            </div>
            <div className="text-center">
              <Clock className="mx-auto mb-1 text-secondary" size={20} />
              <p className="font-pixel text-xs">~30 min</p>
            </div>
            <div className="text-center">
              <Target className="mx-auto mb-1 text-primary" size={20} />
              <p className="font-pixel text-xs">150 XP</p>
            </div>
          </div>

          {/* Preview Image Placeholder */}
          <div className="w-full h-40 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg flex items-center justify-center border-2 border-primary/30">
            <div className="text-center">
              <Gamepad2 size={48} className="mx-auto mb-2 text-primary opacity-50" />
              <p className="font-retro text-sm text-muted-foreground">Level Preview</p>
            </div>
          </div>

          {/* Quest List Preview */}
          <div className="space-y-2">
            <p className="font-retro text-sm font-semibold">Quests in this level:</p>
            <ul className="space-y-1 text-sm font-retro text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="text-primary">▸</span> Complete the tutorial
              </li>
              <li className="flex items-center gap-2">
                <span className="text-primary">▸</span> Solve 5 challenges
              </li>
              <li className="flex items-center gap-2">
                <span className="text-primary">▸</span> Defeat the boss quiz
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={hideLevelPreviewModal}
            className="font-retro"
          >
            Cancel
          </Button>
          <Button
            onClick={handleEnterLevel}
            className="font-pixel bg-primary hover:bg-primary/90"
          >
            Enter Level
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
