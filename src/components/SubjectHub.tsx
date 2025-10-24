import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuest } from '@/context/QuestProvider';
import { 
  Calculator, 
  Atom, 
  BookOpen, 
  Globe, 
  Palette, 
  Music,
  Code,
  TrendingUp
} from 'lucide-react';

interface Subject {
  id: string;
  name: string;
  icon: React.ReactNode;
  progress: number;
  level: number;
  color: string;
}

const subjects: Subject[] = [
  { id: 'math', name: 'Mathematics', icon: <Calculator />, progress: 75, level: 3, color: 'text-blue-400' },
  { id: 'science', name: 'Science', icon: <Atom />, progress: 60, level: 2, color: 'text-green-400' },
  { id: 'literature', name: 'Literature', icon: <BookOpen />, progress: 85, level: 4, color: 'text-purple-400' },
  { id: 'history', name: 'History', icon: <Globe />, progress: 40, level: 1, color: 'text-yellow-400' },
  { id: 'art', name: 'Art', icon: <Palette />, progress: 90, level: 5, color: 'text-pink-400' },
  { id: 'music', name: 'Music', icon: <Music />, progress: 55, level: 2, color: 'text-indigo-400' },
  { id: 'coding', name: 'Programming', icon: <Code />, progress: 70, level: 3, color: 'text-cyan-400' },
  { id: 'business', name: 'Business', icon: <TrendingUp />, progress: 30, level: 1, color: 'text-orange-400' },
];

interface SubjectHubProps {
  onSubjectSelect: (subject: Subject) => void;
}

export const SubjectHub: React.FC<SubjectHubProps> = ({ onSubjectSelect }) => {
  const { recordEvent } = useQuest();

  const handleSelect = (subject: Subject) => {
    recordEvent('subject_session_started');
    onSubjectSelect(subject);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-pixel text-primary mb-2">Learning Hub</h2>
        <p className="text-muted-foreground font-retro">Choose your subject to start learning!</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {subjects.map((subject) => (
          <Card 
            key={subject.id} 
            className="card-pixel hover:shadow-glow transition-all duration-300 cursor-pointer group"
            onClick={() => handleSelect(subject)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-center mb-2">
                <div className={`${subject.color} group-hover:animate-pixel-bounce text-3xl`}>
                  {subject.icon}
                </div>
              </div>
              <CardTitle className="text-center font-pixel text-sm">{subject.name}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {/* Level */}
                <div className="text-center">
                  <span className="text-xs font-retro text-accent">Level {subject.level}</span>
                </div>
                
                {/* Progress Bar */}
                <div className="xp-bar h-2 rounded-full">
                  <div 
                    className="xp-fill h-full rounded-full"
                    style={{ width: `${subject.progress}%` }}
                  />
                </div>
                
                {/* Progress Text */}
                <div className="text-center">
                  <span className="text-xs font-retro text-muted-foreground">{subject.progress}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center">
        <Button variant="gaming" size="lg">
          <span className="animate-sparkle">✨</span>
          Unlock New Subject
          <span className="animate-sparkle">✨</span>
        </Button>
      </div>
    </div>
  );
};