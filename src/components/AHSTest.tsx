import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Brain, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Target,
  TrendingUp,
  BookOpen,
  Award
} from 'lucide-react';

interface AHSTestProps {
  onComplete: (results: TestResults) => void;
  avatarConfig: AvatarConfig | null;
}

interface Question {
  id: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface AvatarConfig {
  bodyType: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  eyeStyle: string;
  eyeColor: string;
  outfit: string;
  accessory: string;
  personality: string;
}

interface TestResults {
  totalQuestions: number;
  correctAnswers: number;
  skillGaps: string[];
  strengths: string[];
  recommendedLevel: string;
  subjectScores: { [key: string]: number };
}

export const AHSTest: React.FC<AHSTestProps> = ({ onComplete, avatarConfig }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const questions: Question[] = [
    {
      id: '1',
      subject: 'Mathematics',
      difficulty: 'easy',
      question: 'What is 15% of 200?',
      options: ['20', '25', '30', '35'],
      correctAnswer: 2,
      explanation: '15% of 200 = (15/100) × 200 = 30'
    },
    {
      id: '2',
      subject: 'Science',
      difficulty: 'medium',
      question: 'Which planet is known as the Red Planet?',
      options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
      correctAnswer: 1,
      explanation: 'Mars is called the Red Planet due to iron oxide (rust) on its surface.'
    },
    {
      id: '3',
      subject: 'English',
      difficulty: 'easy',
      question: 'What is the past tense of "run"?',
      options: ['runned', 'ran', 'running', 'runs'],
      correctAnswer: 1,
      explanation: 'The past tense of "run" is "ran" - an irregular verb form.'
    },
    {
      id: '4',
      subject: 'History',
      difficulty: 'medium',
      question: 'In which year did World War II end?',
      options: ['1944', '1945', '1946', '1947'],
      correctAnswer: 1,
      explanation: 'World War II ended in 1945 with the surrender of Japan in September.'
    },
    {
      id: '5',
      subject: 'Mathematics',
      difficulty: 'hard',
      question: 'If f(x) = 2x + 3, what is f(5)?',
      options: ['11', '13', '15', '17'],
      correctAnswer: 1,
      explanation: 'f(5) = 2(5) + 3 = 10 + 3 = 13'
    }
  ];

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0 && !isSubmitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isSubmitted) {
      handleSubmitAnswer();
    }
  }, [timeLeft, isSubmitted, handleSubmitAnswer]);

  const handleAnswerSelect = (answerIndex: number) => {
    if (!isSubmitted) {
      setSelectedAnswer(answerIndex);
    }
  };

  const handleSubmitAnswer = useCallback(() => {
    setIsSubmitted(true);
    setShowExplanation(true);
    
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = selectedAnswer ?? -1;
    setAnswers(newAnswers);
  }, [answers, currentQuestion, selectedAnswer]);

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setIsSubmitted(false);
      setShowExplanation(false);
      setTimeLeft(30);
    } else {
      handleTestComplete();
    }
  };

  const handleTestComplete = () => {
    const correctCount = answers.reduce((count, answer, index) => {
      return count + (answer === questions[index].correctAnswer ? 1 : 0);
    }, 0);
    
    const subjectScores: { [key: string]: number } = {};
    const subjectCounts: { [key: string]: number } = {};
    
    questions.forEach((question, index) => {
      const subject = question.subject;
      const isCorrect = answers[index] === question.correctAnswer;
      
      if (!subjectScores[subject]) {
        subjectScores[subject] = 0;
        subjectCounts[subject] = 0;
      }
      
      if (isCorrect) subjectScores[subject]++;
      subjectCounts[subject]++;
    });

    // Calculate percentages
    Object.keys(subjectScores).forEach(subject => {
      subjectScores[subject] = Math.round((subjectScores[subject] / subjectCounts[subject]) * 100);
    });

    const results: TestResults = {
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      skillGaps: Object.keys(subjectScores).filter(subject => subjectScores[subject] < 60),
      strengths: Object.keys(subjectScores).filter(subject => subjectScores[subject] >= 80),
      recommendedLevel: correctCount >= 4 ? 'Advanced' : correctCount >= 2 ? 'Intermediate' : 'Beginner',
      subjectScores
    };

    onComplete(results);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen gradient-cosmic p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-pixel text-4xl text-primary mb-4 animate-glow-pulse">
            Adaptive Skill Assessment (AHS)
          </h1>
          <p className="font-retro text-muted-foreground text-lg">
            Let's discover your learning strengths and areas for growth!
          </p>
        </div>

        {/* Progress */}
        <Card className="card-pixel mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Brain className="text-primary" size={20} />
                <span className="font-pixel text-sm">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="text-accent" size={20} />
                <span className={`font-pixel text-sm ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : ''}`}>
                  {timeLeft}s
                </span>
              </div>
            </div>
            
            <Progress value={progress} className="h-3 pixel-border" />
            
            <div className="flex justify-between mt-2">
              <Badge variant="outline" className="font-retro">
                {currentQ.subject}
              </Badge>
              <Badge variant="secondary" className="font-retro">
                {currentQ.difficulty}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Question */}
        <Card className="card-pixel mb-6">
          <CardHeader>
            <CardTitle className="font-pixel text-xl flex items-center gap-2">
              <Target className="text-primary" />
              {currentQ.question}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {currentQ.options.map((option, index) => (
              <Button
                key={index}
                variant={
                  isSubmitted
                    ? index === currentQ.correctAnswer
                      ? "default"
                      : selectedAnswer === index
                      ? "destructive"
                      : "outline"
                    : selectedAnswer === index
                    ? "default"
                    : "outline"
                }
                size="lg"
                className={`w-full justify-start text-left font-retro p-4 ${
                  isSubmitted && index === currentQ.correctAnswer
                    ? 'animate-glow-pulse'
                    : ''
                }`}
                onClick={() => handleAnswerSelect(index)}
                disabled={isSubmitted}
              >
                <div className="flex items-center gap-3">
                  <span className="font-pixel text-lg">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                  
                  {isSubmitted && (
                    <>
                      {index === currentQ.correctAnswer && (
                        <CheckCircle className="text-green-500 ml-auto" size={20} />
                      )}
                      {selectedAnswer === index && index !== currentQ.correctAnswer && (
                        <XCircle className="text-red-500 ml-auto" size={20} />
                      )}
                    </>
                  )}
                </div>
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Explanation */}
        {showExplanation && (
          <Card className="card-pixel mb-6 border-accent/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <BookOpen className="text-accent mt-1" size={20} />
                <div>
                  <h4 className="font-pixel text-sm text-accent mb-2">Explanation</h4>
                  <p className="font-retro text-muted-foreground">
                    {currentQ.explanation}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          {!isSubmitted ? (
            <Button
              onClick={handleSubmitAnswer}
              disabled={selectedAnswer === null}
              variant="pixel"
              size="xl"
            >
              Submit Answer
            </Button>
          ) : (
            <Button
              onClick={handleNextQuestion}
              variant="hero"
              size="xl"
              className="gap-2 animate-glow-pulse"
            >
              {currentQuestion < questions.length - 1 ? (
                <>Next Question</>
              ) : (
                <>
                  <Award size={20} />
                  Complete Assessment
                </>
              )}
            </Button>
          )}
        </div>

        {/* Avatar Companion */}
        <div className="fixed bottom-6 left-6 z-50">
          <div className="relative">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center animate-pixel-bounce">
              <div className="w-12 h-12 bg-primary rounded-full"></div>
            </div>
            
            {/* Speech bubble */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-background border-2 border-primary rounded-lg px-3 py-2 min-w-max animate-fade-in">
              <p className="font-retro text-xs text-center">
                {isSubmitted 
                  ? selectedAnswer === currentQ.correctAnswer 
                    ? "Great job! 🎉" 
                    : "Keep going! 💪"
                  : timeLeft <= 10 
                    ? "Time's running out!" 
                    : "Take your time! 🤔"
                }
              </p>
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-primary"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};