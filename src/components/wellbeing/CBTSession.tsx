import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useWellbeing } from '@/store/wellbeingStore';
import { cureAiClient, CBTPrompt } from '@/services/cureAiClient';
import { useToast } from '@/hooks/use-toast';
import { Brain, ChevronRight, CheckCircle } from 'lucide-react';

export const CBTSession: React.FC = () => {
  const { addCBTSession, updateMoodDragonProgress, state } = useWellbeing();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState<CBTPrompt | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [reflections, setReflections] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const loadNewPrompt = async () => {
    setIsLoading(true);
    try {
      const newPrompt = await cureAiClient.fetchCBTPrompt();
      setPrompt(newPrompt);
      setCurrentStep(0);
      setReflections({});
    } catch (error) {
      toast({
        title: 'Failed to load prompt',
        description: 'Please try again later',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNewPrompt();
  }, []);

  const handleNext = () => {
    if (prompt && currentStep < prompt.reflection.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (!prompt) return;

    const hasAllAnswers = prompt.reflection.every(
      (_, index) => reflections[index]?.trim()
    );

    if (!hasAllAnswers) {
      toast({
        title: 'Incomplete Reflection',
        description: 'Please answer all reflection questions',
        variant: 'destructive'
      });
      return;
    }

    setIsCompleting(true);
    try {
      const result = await cureAiClient.completeCBTSession(prompt.id, reflections);

      const session = {
        id: `cbt-${Date.now()}`,
        promptId: prompt.id,
        completedAt: new Date(),
        reflections,
        xpGained: result.xpGained
      };

      addCBTSession(session);

      const newProgress = Math.min(100, state.moodDragonProgress + 5);
      updateMoodDragonProgress(newProgress);

      if (result.buffGranted) {
        toast({
          title: '✨ Session Complete!',
          description: `+${result.xpGained} XP! Mental Clarity buff granted.`,
        });
      }

      loadNewPrompt();
    } catch (error) {
      toast({
        title: 'Failed to complete session',
        description: 'Please try again',
        variant: 'destructive'
      });
    } finally {
      setIsCompleting(false);
    }
  };

  const updateReflection = (value: string) => {
    setReflections({
      ...reflections,
      [currentStep]: value
    });
  };

  if (isLoading) {
    return (
      <Card className="card-pixel">
        <CardContent className="p-6 text-center">
          <Brain className="mx-auto animate-pulse text-primary mb-2" size={32} />
          <p className="font-retro text-sm">Loading mindfulness exercise...</p>
        </CardContent>
      </Card>
    );
  }

  if (!prompt) {
    return (
      <Card className="card-pixel">
        <CardContent className="p-6 text-center">
          <p className="font-retro text-sm">Failed to load exercise</p>
          <Button onClick={loadNewPrompt} className="mt-4 font-retro">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = prompt.reflection[currentStep];
  const isLastStep = currentStep === prompt.reflection.length - 1;
  const progress = ((currentStep + 1) / prompt.reflection.length) * 100;

  return (
    <Card className="card-pixel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-pixel flex items-center gap-2">
              <Brain className="text-primary" size={20} />
              {prompt.title}
            </CardTitle>
            <CardDescription className="font-retro">
              {prompt.prompt}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={loadNewPrompt}
            className="font-retro text-xs"
          >
            New Exercise
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-retro text-muted-foreground">
            <span>Step {currentStep + 1} of {prompt.reflection.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-accent/10 border border-accent rounded-lg p-4">
            <p className="font-retro text-sm">{currentQuestion}</p>
          </div>

          <Textarea
            value={reflections[currentStep] || ''}
            onChange={(e) => updateReflection(e.target.value)}
            placeholder="Take your time to reflect..."
            className="font-retro resize-none min-h-32"
            rows={6}
          />
        </div>

        <div className="flex gap-2">
          {currentStep > 0 && (
            <Button
              onClick={handleBack}
              variant="outline"
              className="font-retro"
            >
              Back
            </Button>
          )}

          {!isLastStep ? (
            <Button
              onClick={handleNext}
              className="flex-1 font-retro"
              disabled={!reflections[currentStep]?.trim()}
            >
              Next
              <ChevronRight size={16} className="ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              className="flex-1 font-retro"
              disabled={isCompleting || !reflections[currentStep]?.trim()}
            >
              {isCompleting ? 'Completing...' : 'Complete Session'}
              <CheckCircle size={16} className="ml-2" />
            </Button>
          )}
        </div>

        <div className="text-center text-xs font-retro text-muted-foreground">
          Complete this session to earn +25 XP and a Mental Clarity buff
        </div>
      </CardContent>
    </Card>
  );
};
