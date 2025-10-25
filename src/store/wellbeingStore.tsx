import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { MoodEntry } from '@/services/cureAiClient';

interface WellbeingBuff {
  id: string;
  name: string;
  type: 'energy-shield' | 'mental-clarity' | 'focus-boost' | 'calm-aura';
  duration: number;
  expiresAt: Date;
  effect: string;
}

interface CBTSession {
  id: string;
  promptId: string;
  completedAt: Date;
  reflections: Record<string, string>;
  xpGained: number;
}

interface SensorySettings {
  highContrast: boolean;
  reduceMotion: boolean;
  colorFilter: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  soundVolume: number;
  hapticFeedback: boolean;
  fontSize: 'small' | 'medium' | 'large';
}

interface WellbeingState {
  moodEntries: MoodEntry[];
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  cbtSessions: CBTSession[];
  activeBuffs: WellbeingBuff[];
  sensorySettings: SensorySettings;
  moodDragonProgress: number;
  lastCheckIn: Date | null;
}

interface WellbeingContextType {
  state: WellbeingState;
  addMoodEntry: (entry: MoodEntry) => void;
  addCBTSession: (session: CBTSession) => void;
  addBuff: (buff: WellbeingBuff) => void;
  removeBuff: (buffId: string) => void;
  updateSensorySettings: (settings: Partial<SensorySettings>) => void;
  incrementStreak: () => void;
  updateMoodDragonProgress: (progress: number) => void;
  getTodayCheckIn: () => MoodEntry | null;
  canCheckInToday: () => boolean;
}

const defaultSensorySettings: SensorySettings = {
  highContrast: false,
  reduceMotion: false,
  colorFilter: 'none',
  soundVolume: 70,
  hapticFeedback: true,
  fontSize: 'medium'
};

const WellbeingContext = createContext<WellbeingContextType | undefined>(undefined);

const STORAGE_KEY = 'kyros_wellbeing_state';

const loadState = (): WellbeingState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...parsed,
        moodEntries: parsed.moodEntries.map((e: any) => ({
          ...e,
          timestamp: new Date(e.timestamp)
        })),
        cbtSessions: parsed.cbtSessions.map((s: any) => ({
          ...s,
          completedAt: new Date(s.completedAt)
        })),
        activeBuffs: parsed.activeBuffs.map((b: any) => ({
          ...b,
          expiresAt: new Date(b.expiresAt)
        })),
        lastCheckIn: parsed.lastCheckIn ? new Date(parsed.lastCheckIn) : null
      };
    }
  } catch (error) {
    console.error('Failed to load wellbeing state:', error);
  }
  
  return {
    moodEntries: [],
    currentStreak: 0,
    longestStreak: 0,
    totalSessions: 0,
    cbtSessions: [],
    activeBuffs: [],
    sensorySettings: defaultSensorySettings,
    moodDragonProgress: 0,
    lastCheckIn: null
  };
};

const saveState = (state: WellbeingState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save wellbeing state:', error);
  }
};

export const WellbeingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<WellbeingState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        activeBuffs: prev.activeBuffs.filter(buff => new Date() < buff.expiresAt)
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getTodayCheckIn = (): MoodEntry | null => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayEntry = state.moodEntries.find(entry => {
      const entryDate = new Date(entry.timestamp);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === today.getTime();
    });
    
    return todayEntry || null;
  };

  const canCheckInToday = (): boolean => {
    return getTodayCheckIn() === null;
  };

  const addMoodEntry = (entry: MoodEntry) => {
    setState(prev => ({
      ...prev,
      moodEntries: [...prev.moodEntries, entry],
      lastCheckIn: entry.timestamp
    }));
  };

  const addCBTSession = (session: CBTSession) => {
    setState(prev => ({
      ...prev,
      cbtSessions: [...prev.cbtSessions, session],
      totalSessions: prev.totalSessions + 1
    }));
  };

  const addBuff = (buff: WellbeingBuff) => {
    setState(prev => ({
      ...prev,
      activeBuffs: [...prev.activeBuffs, buff]
    }));
  };

  const removeBuff = (buffId: string) => {
    setState(prev => ({
      ...prev,
      activeBuffs: prev.activeBuffs.filter(b => b.id !== buffId)
    }));
  };

  const updateSensorySettings = (settings: Partial<SensorySettings>) => {
    setState(prev => ({
      ...prev,
      sensorySettings: { ...prev.sensorySettings, ...settings }
    }));
  };

  const incrementStreak = () => {
    setState(prev => {
      const newStreak = prev.currentStreak + 1;
      return {
        ...prev,
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, prev.longestStreak)
      };
    });
  };

  const updateMoodDragonProgress = (progress: number) => {
    setState(prev => ({
      ...prev,
      moodDragonProgress: Math.min(100, Math.max(0, progress))
    }));
  };

  const value: WellbeingContextType = {
    state,
    addMoodEntry,
    addCBTSession,
    addBuff,
    removeBuff,
    updateSensorySettings,
    incrementStreak,
    updateMoodDragonProgress,
    getTodayCheckIn,
    canCheckInToday
  };

  return (
    <WellbeingContext.Provider value={value}>
      {children}
    </WellbeingContext.Provider>
  );
};

export const useWellbeing = (): WellbeingContextType => {
  const context = useContext(WellbeingContext);
  if (!context) {
    throw new Error('useWellbeing must be used within a WellbeingProvider');
  }
  return context;
};
