import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Briefcase, 
  GraduationCap, 
  TrendingUp, 
  MapPin,
  Clock,
  DollarSign,
  ExternalLink
} from 'lucide-react';
import type { AssessmentResults, AvatarAppearance } from '@/types/game';

interface CareerPath {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  averageSalary: string;
  growthRate: string;
  education: string;
  location: string;
  matchPercentage: number;
}

const careerPaths: CareerPath[] = [
  {
    id: '1',
    title: 'Software Developer',
    description: 'Build applications and systems using programming languages',
    requiredSkills: ['Programming', 'Problem Solving', 'Logic', 'Mathematics'],
    averageSalary: '$70,000 - $120,000',
    growthRate: '+22%',
    education: 'Bachelor\'s in Computer Science',
    location: 'Remote/Tech Hubs',
    matchPercentage: 95,
  },
  {
    id: '2',
    title: 'Data Scientist',
    description: 'Analyze complex data to help companies make decisions',
    requiredSkills: ['Mathematics', 'Statistics', 'Programming', 'Critical Thinking'],
    averageSalary: '$80,000 - $140,000',
    growthRate: '+31%',
    education: 'Bachelor\'s in Data Science/Statistics',
    location: 'Major Cities',
    matchPercentage: 88,
  },
  {
    id: '3',
    title: 'UX Designer',
    description: 'Design user-friendly interfaces and experiences',
    requiredSkills: ['Design', 'Psychology', 'Research', 'Creativity'],
    averageSalary: '$60,000 - $110,000',
    growthRate: '+13%',
    education: 'Bachelor\'s in Design/HCI',
    location: 'Creative Cities',
    matchPercentage: 82,
  },
  {
    id: '4',
    title: 'Environmental Scientist',
    description: 'Study environmental problems and develop solutions',
    requiredSkills: ['Science', 'Research', 'Critical Thinking', 'Mathematics'],
    averageSalary: '$55,000 - $95,000',
    growthRate: '+15%',
    education: 'Bachelor\'s in Environmental Science',
    location: 'Field/Lab Work',
    matchPercentage: 76,
  },
];

const colleges = [
  { name: 'MIT', program: 'Computer Science', seats: '50 available', location: 'Cambridge, MA' },
  { name: 'Stanford', program: 'Data Science', seats: '25 available', location: 'Stanford, CA' },
  { name: 'Carnegie Mellon', program: 'HCI Design', seats: '30 available', location: 'Pittsburgh, PA' },
  { name: 'UC Berkeley', program: 'Environmental Science', seats: '40 available', location: 'Berkeley, CA' },
];

const internships = [
  { company: 'Google', role: 'Software Engineering Intern', type: 'Remote', duration: '12 weeks' },
  { company: 'Microsoft', role: 'Data Science Intern', type: 'Hybrid', duration: '10 weeks' },
  { company: 'Apple', role: 'UX Design Intern', type: 'On-site', duration: '12 weeks' },
  { company: 'Tesla', role: 'Environmental Research Intern', type: 'On-site', duration: '8 weeks' },
];

interface CareerGuidanceProps {
  avatarAppearance?: AvatarAppearance;
  assessment?: AssessmentResults;
}

export const CareerGuidance: React.FC<CareerGuidanceProps> = ({ avatarAppearance, assessment }) => {
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(null);
  const personaLabel = avatarAppearance?.personality?.replace('-', ' ') ?? 'mentor';
  const summaryText = assessment
    ? `Your recent ${assessment.recommendedLevel.toLowerCase()} level assessment opens these potential paths. Choose one to keep leveling up!`
    : 'Discover your perfect career path based on your skills!';

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-pixel text-primary mb-2">Career Compass</h2>
        <p className="text-muted-foreground font-retro">{summaryText}</p>
      </div>

      {/* Career Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {careerPaths.map((career) => (
          <Card 
            key={career.id} 
            className={`card-pixel cursor-pointer transition-all duration-300 hover:shadow-glow ${
              selectedCareer?.id === career.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedCareer(career)}
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="font-pixel text-sm">{career.title}</CardTitle>
                <Badge variant="secondary" className="font-retro text-xs">
                  {career.matchPercentage}% match
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="font-retro text-sm text-muted-foreground">{career.description}</p>
              
              <div className="flex items-center gap-4 text-xs font-retro">
                <div className="flex items-center gap-1">
                  <DollarSign size={12} className="text-accent" />
                  <span>{career.averageSalary}</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp size={12} className="text-secondary" />
                  <span>{career.growthRate}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {career.requiredSkills.slice(0, 3).map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs font-retro">
                    {skill}
                  </Badge>
                ))}
                {career.requiredSkills.length > 3 && (
                  <Badge variant="outline" className="text-xs font-retro">
                    +{career.requiredSkills.length - 3} more
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Career Info */}
      {selectedCareer && (
        <Card className="card-pixel">
          <CardHeader>
            <CardTitle className="font-pixel text-lg flex items-center gap-2">
              <Briefcase className="text-primary" />
              {selectedCareer.title} - Career Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <GraduationCap size={16} className="text-accent" />
                  <span className="font-retro text-sm">{selectedCareer.education}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-secondary" />
                  <span className="font-retro text-sm">{selectedCareer.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp size={16} className="text-primary" />
                  <span className="font-retro text-sm">Growth: {selectedCareer.growthRate}</span>
                </div>
              </div>
              
              <div>
                <h4 className="font-pixel text-sm mb-2">Required Skills:</h4>
                <div className="flex flex-wrap gap-1">
                  {selectedCareer.requiredSkills.map((skill) => (
                    <Badge key={skill} variant="default" className="text-xs font-retro">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {assessment && (
              <div className="space-y-1">
                <h4 className="font-pixel text-xs text-secondary uppercase tracking-widest">Assessment Insights</h4>
                <p className="font-retro text-xs text-muted-foreground">
                  Strengths boost: {assessment.strengths.length ? assessment.strengths.join(', ') : 'Keep exploring to unlock more strengths.'}
                </p>
                <p className="font-retro text-xs text-muted-foreground">
                  Focus areas: {assessment.skillGaps.length ? assessment.skillGaps.join(', ') : 'No major gaps detected — time to chase your next quest!'}
                </p>
              </div>
            )}

            <p className="font-retro text-xs text-muted-foreground">
              Guided by your {personaLabel} companion, this path unlocks new quests, mentors, and world events tailored to your journey.
            </p>
          </CardContent>
        </Card>
      )}

      {/* College Recommendations */}
      <Card className="card-pixel">
        <CardHeader>
          <CardTitle className="font-pixel text-lg flex items-center gap-2">
            <GraduationCap className="text-accent" />
            Recommended Colleges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {colleges.map((college, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <div>
                  <h4 className="font-pixel text-sm">{college.name}</h4>
                  <p className="font-retro text-xs text-muted-foreground">{college.program}</p>
                  <p className="font-retro text-xs text-secondary">{college.seats}</p>
                </div>
                <Button variant="pixel" size="sm">
                  <ExternalLink size={12} />
                  Apply
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Internship Opportunities */}
      <Card className="card-pixel">
        <CardHeader>
          <CardTitle className="font-pixel text-lg flex items-center gap-2">
            <Briefcase className="text-secondary" />
            Internship Opportunities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {internships.map((internship, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <div>
                  <h4 className="font-pixel text-sm">{internship.company}</h4>
                  <p className="font-retro text-xs text-muted-foreground">{internship.role}</p>
                  <div className="flex items-center gap-2 text-xs font-retro text-accent">
                    <Clock size={10} />
                    <span>{internship.duration}</span>
                    <span>•</span>
                    <span>{internship.type}</span>
                  </div>
                </div>
                <Button variant="gaming" size="sm">
                  Apply Now
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};