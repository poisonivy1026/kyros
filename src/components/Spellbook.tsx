import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Sparkles, Zap, Star, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useGameState } from '@/hooks/use-game-state';

interface Spell {
  id: string;
  name: string;
  type: 'cantrip' | 'spell' | 'incantation';
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  answer: string;
  hint: string;
  subject: string;
  xpReward: number;
}

interface SpellbookProps {
  onClose: () => void;
}

const spells: Spell[] = [
  {
    id: 'math-basics',
    name: 'Numerical Cantrip',
    type: 'cantrip',
    difficulty: 'easy',
    question: 'What is 15% of 200?',
    answer: '30',
    hint: 'Think of 15% as 0.15 multiplied by 200',
    subject: 'Mathematics',
    xpReward: 10
  },
  {
    id: 'science-wisdom',
    name: 'Elemental Insight',
    type: 'spell',
    difficulty: 'medium',
    question: 'Which planet is known as the Red Planet?',
    answer: 'Mars',
    hint: 'This planet gets its color from iron oxide (rust) on its surface',
    subject: 'Science',
    xpReward: 20
  },
  {
    id: 'language-arts',
    name: 'Grammar Charm',
    type: 'cantrip',
    difficulty: 'easy',
    question: 'What is the past tense of "run"?',
    answer: 'ran',
    hint: 'This is an irregular verb - it doesn\'t follow the regular "-ed" pattern',
    subject: 'English',
    xpReward: 10
  },
  {
    id: 'historical-knowledge',
    name: 'Time Warp Spell',
    type: 'spell',
    difficulty: 'medium',
    question: 'In which year did World War II end?',
    answer: '1945',
    hint: 'The war ended with Japan\'s surrender in September of this year',
    subject: 'History',
    xpReward: 20
  },
  {
    id: 'advanced-math',
    name: 'Alchemical Formula',
    type: 'incantation',
    difficulty: 'hard',
    question: 'If f(x) = 2x + 3, what is f(5)?',
    answer: '13',
    hint: 'Substitute 5 for x and calculate: 2(5) + 3',
    subject: 'Mathematics',
    xpReward: 30
  },
  {
    id: 'literary-analysis',
    name: 'Poetic Vision',
    type: 'incantation',
    difficulty: 'hard',
    question: 'What literary device uses "like" or "as" to make comparisons?',
    answer: 'simile',
    hint: 'Remember: "like" or "as" makes it a simile, without them it\'s a metaphor',
    subject: 'English',
    xpReward: 30
  }
];

export const Spellbook: React.FC<SpellbookProps> = ({ onClose }) => {
  const [currentSpellIndex, setCurrentSpellIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [completedSpells, setCompletedSpells] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const { toast } = useToast();
  const { gameState, learnSpell } = useGameState();

  const currentSpell = spells[currentSpellIndex];
  const progress = ((currentSpellIndex + 1) / spells.length) * 100;

  useEffect(() => {
    // Reset state when spell changes
    setUserAnswer('');
    setShowAnswer(false);
    setIsCorrect(null);
    setShowHint(false);
  }, [currentSpellIndex]);

  const handleSubmitAnswer = () => {
    if (!userAnswer.trim()) return;

    const correct = userAnswer.toLowerCase().trim() === currentSpell.answer.toLowerCase();
    setIsCorrect(correct);
    setShowAnswer(true);

    if (correct) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setTotalXp(prev => prev + currentSpell.xpReward);
      setCompletedSpells(prev => [...prev, currentSpell.id]);
      
      // Track spell learning for quest progress
      learnSpell(currentSpell.id);
      
      toast({
        title: "Spell Mastered! ✨",
        description: `You earned ${currentSpell.xpReward} XP! Streak: ${newStreak}`,
      });
    } else {
      setStreak(0);
      toast({
        title: "Spell Fizzled 💨",
        description: "Keep practicing! Every attempt strengthens your magical abilities.",
        variant: "destructive",
      });
    }
  };

  const handleNextSpell = () => {
    if (currentSpellIndex < spells.length - 1) {
      setCurrentSpellIndex(prev => prev + 1);
    } else {
      // Practice session complete
      handleSessionComplete();
    }
  };

  const handleSessionComplete = () => {
    toast({
      title: "Practice Session Complete! 🎉",
      description: `You mastered ${completedSpells.length} spells and earned ${totalXp} XP!`,
    });
    onClose();
  };

  const handleRetry = () => {
    setUserAnswer('');
    setShowAnswer(false);
    setIsCorrect(null);
    setShowHint(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'hard': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cantrip': return '✨';
      case 'spell': return '🔮';
      case 'incantation': return '⚡';
      default: return '📖';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl border-purple-500/50 shadow-glow">
        <CardHeader className="pb-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center animate-glow-pulse">
                  <BookOpen className="text-white" size={24} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-purple-300 rounded-full animate-pulse"></div>
              </div>
              <div>
                <CardTitle className="font-pixel text-lg text-purple-400">Arcane Spellbook</CardTitle>
                <p className="font-retro text-sm text-muted-foreground mt-1">
                  Master the magical arts of learning
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-retro">
                🔥 {streak} streak
              </Badge>
              <Badge variant="outline" className="font-retro">
                ⭐ {totalXp} XP
              </Badge>
              <Button variant="ghost" size="sm" onClick={onClose} className="text-muted-foreground hover:text-foreground">
                ✕
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-6">
          {/* Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="font-retro text-sm text-muted-foreground">
                Spell {currentSpellIndex + 1} of {spells.length}
              </span>
              <span className="font-pixel text-sm text-purple-400">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Spell Card */}
          <Card className="mb-6 border-purple-500/30 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getTypeIcon(currentSpell.type)}</span>
                  <div>
                    <CardTitle className="font-pixel text-lg text-purple-400">
                      {currentSpell.name}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="font-retro text-xs">
                        {currentSpell.subject}
                      </Badge>
                      <Badge variant="secondary" className={`font-retro text-xs ${getDifficultyColor(currentSpell.difficulty)}`}>
                        {currentSpell.difficulty}
                      </Badge>
                      <Badge variant="outline" className="font-retro text-xs">
                        {currentSpell.xpReward} XP
                      </Badge>
                    </div>
                  </div>
                </div>
                {completedSpells.includes(currentSpell.id) && (
                  <CheckCircle className="text-green-500" size={24} />
                )}
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="p-4 bg-background/50 rounded-lg border border-purple-500/20">
                <p className="font-pixel text-sm text-primary mb-2">The Spell Reveals:</p>
                <p className="font-retro text-lg">{currentSpell.question}</p>
              </div>

              {/* Hint Section */}
              {showHint && (
                <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                  <div className="flex items-start gap-2">
                    <Sparkles className="text-purple-400 mt-1" size={16} />
                    <p className="font-retro text-sm text-purple-400">
                      {currentSpell.hint}
                    </p>
                  </div>
                </div>
              )}

              {/* Answer Input */}
              {!showAnswer && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="Cast your answer here..."
                      className="flex-1 px-3 py-2 bg-background border border-purple-500/30 rounded-lg font-retro focus:outline-none focus:border-purple-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleSubmitAnswer()}
                    />
                    <Button
                      onClick={handleSubmitAnswer}
                      disabled={!userAnswer.trim()}
                      variant="pixel"
                    >
                      Cast Spell
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowHint(true)}
                    className="font-retro text-xs text-purple-400 hover:text-purple-300"
                  >
                    <Sparkles size={12} className="mr-1" />
                    Reveal Hint (-5 XP)
                  </Button>
                </div>
              )}

              {/* Result Display */}
              {showAnswer && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg border-2 ${
                    isCorrect 
                      ? 'bg-green-500/10 border-green-500/50' 
                      : 'bg-red-500/10 border-red-500/50'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? (
                        <>
                          <CheckCircle className="text-green-500" size={20} />
                          <span className="font-pixel text-green-400">Spell Cast Successfully!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="text-red-500" size={20} />
                          <span className="font-pixel text-red-400">Spell Fizzled</span>
                        </>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="font-retro text-sm text-muted-foreground">Your answer:</p>
                        <p className="font-retro text-lg">{userAnswer}</p>
                      </div>
                      <div>
                        <p className="font-retro text-sm text-muted-foreground">Correct incantation:</p>
                        <p className="font-retro text-lg text-primary">{currentSpell.answer}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {!isCorrect && (
                      <Button
                        onClick={handleRetry}
                        variant="outline"
                        className="flex items-center gap-2"
                      >
                        <RotateCcw size={16} />
                        Try Again
                      </Button>
                    )}
                    <Button
                      onClick={handleNextSpell}
                      variant="pixel"
                      className="flex items-center gap-2"
                    >
                      {currentSpellIndex < spells.length - 1 ? (
                        <>
                          Next Spell
                          <Zap size={16} />
                        </>
                      ) : (
                        <>
                          Complete Session
                          <Star size={16} />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Session Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
              <p className="font-pixel text-lg text-purple-400">{completedSpells.length}</p>
              <p className="font-retro text-xs text-muted-foreground">Spells Mastered</p>
            </div>
            <div className="text-center p-3 bg-pink-500/10 rounded-lg border border-pink-500/30">
              <p className="font-pixel text-lg text-pink-400">{streak}</p>
              <p className="font-retro text-xs text-muted-foreground">Current Streak</p>
            </div>
            <div className="text-center p-3 bg-accent/10 rounded-lg border border-accent/30">
              <p className="font-pixel text-lg text-accent">{totalXp}</p>
              <p className="font-retro text-xs text-muted-foreground">Total XP Earned</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};