import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import heroBanner from '@/assets/hero-banner.png';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing Kyros...');

  const loadingSteps = [
    'Initializing Kyros...',
    'Loading your companion...',
    'Preparing learning modules...',
    'Setting up AI tutors...',
    'Calibrating pixel magic...',
    'Ready to start learning!',
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + 2;
        
        // Update loading text based on progress
        const stepIndex = Math.floor((newProgress / 100) * loadingSteps.length);
        if (stepIndex < loadingSteps.length) {
          setLoadingText(loadingSteps[stepIndex]);
        }

        if (newProgress >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return newProgress;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background stars-bg">
      <div className="text-center space-y-8 max-w-md mx-auto p-8">
        {/* Logo/Hero Image */}
        <div className="mb-8">
          <img 
            src={heroBanner} 
            alt="Kyros Loading" 
            className="w-full max-w-sm mx-auto animate-float"
          />
        </div>

        {/* Game Title */}
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-pixel text-primary animate-glow-pulse">
            KYROS
          </h1>
          <p className="text-lg font-retro text-secondary animate-pixel-bounce">
            Your Learning Companion
          </p>
        </div>

        {/* Loading Bar */}
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm font-retro text-muted-foreground mb-2">
              {loadingText}
            </p>
          </div>
          
          <div className="xp-bar h-4 rounded-lg overflow-hidden">
            <div 
              className="xp-fill h-full rounded-lg transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          <div className="text-center">
            <span className="text-lg font-pixel text-accent">{progress}%</span>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="flex justify-center space-x-4 mt-8">
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-3 h-3 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
};