import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, SkipForward, Volume2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface EducationalVideoProps {
  onComplete: () => void;
}

export const EducationalVideo: React.FC<EducationalVideoProps> = ({ onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentScene, setCurrentScene] = useState(0);

  const scenes = [
    {
      title: "The Journey Begins",
      description: "Meet Alex, a student just like you, about to discover the power of learning...",
      duration: 3000,
    },
    {
      title: "Knowledge Unlocks Doors", 
      description: "Watch as education opens endless possibilities and career paths...",
      duration: 3000,
    },
    {
      title: "Every Expert Was Once a Beginner",
      description: "See how small steps in learning lead to big achievements...",
      duration: 3000,
    },
    {
      title: "Your Companion Awaits",
      description: "Kyros is here to guide you on your educational adventure!",
      duration: 2000,
    }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + (100 / (scenes[currentScene].duration / 100));
          
          if (newProgress >= 100) {
            if (currentScene < scenes.length - 1) {
              setCurrentScene(curr => curr + 1);
              return 0;
            } else {
              setIsPlaying(false);
              return 100;
            }
          }
          
          return newProgress;
        });
      }, 100);
    }

    return () => clearInterval(interval);
  }, [isPlaying, currentScene]);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleSkip = () => {
    if (currentScene < scenes.length - 1) {
      setCurrentScene(curr => curr + 1);
      setProgress(0);
    } else {
      onComplete();
    }
  };

  const handleComplete = () => {
    onComplete();
  };

  return (
    <div className="min-h-screen gradient-cosmic flex items-center justify-center p-4">
      <Card className="card-pixel max-w-2xl w-full">
        <CardContent className="p-8">
          {/* Video Display Area */}
          <div className="aspect-video bg-gradient-to-br from-purple-900/20 to-blue-900/20 rounded-lg border-2 border-primary/30 mb-6 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10 animate-gradient-shift"></div>
            
            {/* Scene Content */}
            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-6">
              <div className="mb-4">
                <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mb-4 animate-pixel-bounce">
                  <div className="w-16 h-16 bg-primary rounded-full animate-glow-pulse"></div>
                </div>
              </div>
              
              <h3 className="font-pixel text-xl text-primary mb-3 animate-fade-in">
                {scenes[currentScene].title}
              </h3>
              
              <p className="font-retro text-muted-foreground text-center max-w-md animate-fade-in">
                {scenes[currentScene].description}
              </p>
              
              {/* Floating Elements */}
              <div className="absolute top-4 left-4 w-3 h-3 bg-accent rounded-full animate-float"></div>
              <div className="absolute top-8 right-8 w-2 h-2 bg-primary rounded-full animate-sparkle"></div>
              <div className="absolute bottom-6 left-8 w-4 h-4 bg-pink-400 rounded-full animate-float" style={{ animationDelay: '1s' }}></div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <Progress value={progress} className="h-2 pixel-border" />
            <div className="flex justify-between mt-2">
              <span className="font-retro text-sm text-muted-foreground">
                Scene {currentScene + 1} of {scenes.length}
              </span>
              <span className="font-retro text-sm text-muted-foreground">
                {Math.round(progress)}%
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mb-6">
            {!isPlaying ? (
              <Button onClick={handlePlay} variant="pixel" size="lg" className="gap-2">
                <Play size={20} />
                Play
              </Button>
            ) : (
              <Button onClick={handlePause} variant="outline" size="lg" className="gap-2">
                <Pause size={20} />
                Pause
              </Button>
            )}
            
            <Button onClick={handleSkip} variant="ghost" size="lg" className="gap-2">
              <SkipForward size={20} />
              Skip
            </Button>
            
            <Button variant="ghost" size="lg">
              <Volume2 size={20} />
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center">
            {currentScene === scenes.length - 1 && progress >= 90 && (
              <Button onClick={handleComplete} variant="hero" size="xl" className="animate-glow-pulse">
                Start Your Journey with Kyros!
              </Button>
            )}
            
            <Button onClick={onComplete} variant="ghost" className="font-retro">
              Skip Video
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};