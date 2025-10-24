import { useState, useEffect, useCallback } from 'react';

export interface GameState {
  // Pixel Sage State
  pixelSageCooldown: boolean;
  pixelSageLastInteraction: Date | null;
  
  // Healing Fountain State
  healingFountainAvailable: boolean;
  lastMoodCheckIn: Date | null;
  currentMood: string;
  moodStreak: number;
  wellbeingQuestProgress: number;
  
  // Spellbook State
  spellbookUnlocked: boolean;
  spellsLearned: string[];
  currentSpellLevel: number;
  flashcardStreak: number;
  
  // Energy Shield State
  energyShieldActive: boolean;
  energyShieldEndTime: Date | null;
  shieldCooldown: boolean;
  powerUpsActive: string[];
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'wellbeing' | 'learning' | 'practice';
  progress: number;
  maxProgress: number;
  completed: boolean;
  rewards: {
    xp: number;
    buffs?: string[];
  };
}

const initialState: GameState = {
  pixelSageCooldown: false,
  pixelSageLastInteraction: null,
  
  healingFountainAvailable: true,
  lastMoodCheckIn: null,
  currentMood: '',
  moodStreak: 0,
  wellbeingQuestProgress: 0,
  
  spellbookUnlocked: false,
  spellsLearned: [],
  currentSpellLevel: 1,
  flashcardStreak: 0,
  
  energyShieldActive: false,
  energyShieldEndTime: null,
  shieldCooldown: false,
  powerUpsActive: [],
};

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>(initialState);
  const [quests, setQuests] = useState<Quest[]>([
    {
      id: 'daily-mood',
      title: 'Daily Wellness Check',
      description: 'Visit the Healing Fountain and check in with your mood',
      type: 'wellbeing',
      progress: 0,
      maxProgress: 1,
      completed: false,
      rewards: { xp: 25, buffs: ['clarity_boost'] }
    },
    {
      id: 'spell-practice',
      title: 'Master the Arcane Arts',
      description: 'Practice 5 spells in the Spellbook',
      type: 'practice',
      progress: 0,
      maxProgress: 5,
      completed: false,
      rewards: { xp: 50, buffs: ['wisdom_boost'] }
    },
    {
      id: 'sage-wisdom',
      title: 'Seek Ancient Knowledge',
      description: 'Consult the Pixel Sage 3 times',
      type: 'learning',
      progress: 0,
      maxProgress: 3,
      completed: false,
      rewards: { xp: 75, buffs: ['insight_boost'] }
    }
  ]);

  // Energy Shield timer effect
  useEffect(() => {
    if (gameState.energyShieldActive && gameState.energyShieldEndTime) {
      const timer = setInterval(() => {
        const now = new Date();
        if (now >= gameState.energyShieldEndTime!) {
          setGameState(prev => ({
            ...prev,
            energyShieldActive: false,
            energyShieldEndTime: null,
            shieldCooldown: true
          }));
          
          // Start cooldown period (5 minutes)
          setTimeout(() => {
            setGameState(prev => ({
              ...prev,
              shieldCooldown: false
            }));
          }, 5 * 60 * 1000);
        }
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [gameState.energyShieldActive, gameState.energyShieldEndTime]);

  const activateEnergyShield = useCallback((duration: number = 60000) => {
    if (!gameState.shieldCooldown && !gameState.energyShieldActive) {
      const endTime = new Date(Date.now() + duration);
      setGameState(prev => ({
        ...prev,
        energyShieldActive: true,
        energyShieldEndTime: endTime,
        powerUpsActive: [...prev.powerUpsActive, 'energy_shield']
      }));
      return true;
    }
    return false;
  }, [gameState.shieldCooldown, gameState.energyShieldActive]);

  const interactWithPixelSage = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      pixelSageLastInteraction: new Date(),
      pixelSageCooldown: true
    }));
    
    // Update quest progress
    setQuests(prev => prev.map(quest => 
      quest.id === 'sage-wisdom' 
        ? { ...quest, progress: Math.min(quest.progress + 1, quest.maxProgress) }
        : quest
    ));
    
    // Start cooldown (2 minutes)
    setTimeout(() => {
      setGameState(prev => ({
        ...prev,
        pixelSageCooldown: false
      }));
    }, 2 * 60 * 1000);
  }, []);

  const checkInMood = useCallback((mood: string) => {
    const now = new Date();
    const lastCheckIn = gameState.lastMoodCheckIn;
    const isConsecutiveDay = lastCheckIn && 
      (now - lastCheckIn) < 24 * 60 * 60 * 1000 && 
      now.getDate() !== lastCheckIn.getDate();
    
    setGameState(prev => ({
      ...prev,
      lastMoodCheckIn: now,
      currentMood: mood,
      moodStreak: isConsecutiveDay ? prev.moodStreak + 1 : 1,
      wellbeingQuestProgress: prev.wellbeingQuestProgress + 1
    }));
    
    // Update quest progress
    setQuests(prev => prev.map(quest => 
      quest.id === 'daily-mood' 
        ? { ...quest, progress: Math.min(quest.progress + 1, quest.maxProgress), completed: true }
        : quest
    ));
  }, [gameState.lastMoodCheckIn]);

  const learnSpell = useCallback((spellId: string) => {
    setGameState(prev => ({
      ...prev,
      spellsLearned: [...new Set([...prev.spellsLearned, spellId])],
      spellbookUnlocked: true,
      flashcardStreak: prev.flashcardStreak + 1
    }));
    
    // Update quest progress
    setQuests(prev => prev.map(quest => 
      quest.id === 'spell-practice' 
        ? { ...quest, progress: Math.min(quest.progress + 1, quest.maxProgress) }
        : quest
    ));
  }, []);

  const getRemainingShieldTime = useCallback(() => {
    if (!gameState.energyShieldActive || !gameState.energyShieldEndTime) {
      return 0;
    }
    return Math.max(0, gameState.energyShieldEndTime.getTime() - Date.now());
  }, [gameState.energyShieldActive, gameState.energyShieldEndTime]);

  return {
    gameState,
    quests,
    activateEnergyShield,
    interactWithPixelSage,
    checkInMood,
    learnSpell,
    getRemainingShieldTime,
    setQuests
  };
};