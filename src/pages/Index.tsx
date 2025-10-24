import React, { useState, useEffect } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { EducationalVideo } from '@/components/EducationalVideo';
import { AvatarCustomization } from '@/components/AvatarCustomization';
import { AHSTest } from '@/components/AHSTest';
import { Dashboard } from './Dashboard';

type AppStage = 'loading' | 'video' | 'avatar' | 'test' | 'dashboard';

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

const Index = () => {
  const [currentStage, setCurrentStage] = useState<AppStage>('loading');
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig | null>(null);
  const [testResults, setTestResults] = useState<TestResults | null>(null);

  const handleLoadingComplete = () => {
    setCurrentStage('video');
  };

  const handleVideoComplete = () => {
    setCurrentStage('avatar');
  };

  const handleAvatarComplete = (config: AvatarConfig) => {
    setAvatarConfig(config);
    setCurrentStage('test');
  };

  const handleTestComplete = (results: TestResults) => {
    setTestResults(results);
    setCurrentStage('dashboard');
  };

  const handleBackToAvatar = () => {
    setCurrentStage('avatar');
  };

  switch (currentStage) {
    case 'loading':
      return <LoadingScreen onComplete={handleLoadingComplete} />;
    
    case 'video':
      return <EducationalVideo onComplete={handleVideoComplete} />;
    
    case 'avatar':
      return (
        <AvatarCustomization 
          onComplete={handleAvatarComplete}
          onBack={currentStage !== 'avatar' ? handleBackToAvatar : undefined}
        />
      );
    
    case 'test':
      return (
        <AHSTest 
          onComplete={handleTestComplete}
          avatarConfig={avatarConfig}
        />
      );
    
    case 'dashboard':
      return (
        <Dashboard 
          avatarConfig={avatarConfig}
          testResults={testResults}
        />
      );
    
    default:
      return <LoadingScreen onComplete={handleLoadingComplete} />;
  }
};

export default Index;
