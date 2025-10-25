interface MoodEntry {
  timestamp: Date;
  mood: 'happy' | 'sad' | 'anxious' | 'calm' | 'stressed' | 'energetic';
  intensity: number;
  note?: string;
}

interface CBTPrompt {
  id: string;
  title: string;
  prompt: string;
  technique: 'cognitive-reframing' | 'grounding' | 'gratitude' | 'thought-challenge';
  reflection: string[];
}

interface BreathingExercise {
  id: string;
  name: string;
  duration: number;
  instruction: string;
  pattern: { inhale: number; hold: number; exhale: number; rest: number };
}

interface MoodResponse {
  success: boolean;
  message: string;
  supportiveText: string;
  suggestedActivity?: string;
  xpGained: number;
}

const MOCK_MODE = !import.meta.env.VITE_CUREAI_API_KEY || import.meta.env.VITE_CUREAI_API_KEY === 'mock';

const mockCBTPrompts: CBTPrompt[] = [
  {
    id: '1',
    title: 'Thought Reframing',
    prompt: 'Think of a recent challenge you faced. What automatic negative thought came to mind? Now, let\'s reframe it with evidence.',
    technique: 'cognitive-reframing',
    reflection: [
      'What was the situation?',
      'What was my first thought?',
      'What evidence supports this thought?',
      'What evidence contradicts it?',
      'What\'s a more balanced perspective?'
    ]
  },
  {
    id: '2',
    title: 'Grounding Exercise',
    prompt: 'When you feel overwhelmed, use your senses to ground yourself in the present moment.',
    technique: 'grounding',
    reflection: [
      'Name 5 things you can see',
      'Name 4 things you can touch',
      'Name 3 things you can hear',
      'Name 2 things you can smell',
      'Name 1 thing you can taste'
    ]
  },
  {
    id: '3',
    title: 'Gratitude Practice',
    prompt: 'Taking a moment to appreciate what we have can shift our perspective and improve our mood.',
    technique: 'gratitude',
    reflection: [
      'What made you smile today?',
      'Who are you grateful for and why?',
      'What skill or ability are you thankful to have?',
      'What\'s something beautiful you noticed today?'
    ]
  },
  {
    id: '4',
    title: 'Thought Challenge',
    prompt: 'Let\'s examine a worry or negative thought with curiosity rather than judgment.',
    technique: 'thought-challenge',
    reflection: [
      'What\'s the worry or negative thought?',
      'Is this thought based on fact or feeling?',
      'What\'s the worst that could happen?',
      'What\'s the best that could happen?',
      'What\'s most likely to happen?',
      'What would you tell a friend with this thought?'
    ]
  }
];

const mockBreathingExercises: BreathingExercise[] = [
  {
    id: '1',
    name: 'Box Breathing',
    duration: 240,
    instruction: 'Breathe in a square pattern to calm your nervous system',
    pattern: { inhale: 4, hold: 4, exhale: 4, rest: 4 }
  },
  {
    id: '2',
    name: '4-7-8 Technique',
    duration: 180,
    instruction: 'A natural tranquilizer for the nervous system',
    pattern: { inhale: 4, hold: 7, exhale: 8, rest: 0 }
  },
  {
    id: '3',
    name: 'Energizing Breath',
    duration: 120,
    instruction: 'Quick breathing to increase alertness',
    pattern: { inhale: 2, hold: 0, exhale: 2, rest: 0 }
  }
];

const mockSupportiveMessages: Record<string, string[]> = {
  happy: [
    "That's wonderful! Your positive energy is contagious. Keep shining! ✨",
    "So glad you're feeling great! This positive momentum will carry you far.",
    "Your happiness adds light to the world. Keep spreading those good vibes!"
  ],
  calm: [
    "Peace is a superpower. You're cultivating something valuable.",
    "Your calm energy is grounding. This balance serves you well.",
    "Finding calm is a skill. You're doing great work."
  ],
  energetic: [
    "Love this energy! Channel it into something you're passionate about.",
    "Your vitality is amazing! Use this energy wisely.",
    "Great to see you so energized! What will you create today?"
  ],
  sad: [
    "It's okay to feel sad. These feelings are valid and temporary.",
    "Sadness is part of being human. Be gentle with yourself right now.",
    "You're not alone in this feeling. Would a grounding exercise help?"
  ],
  anxious: [
    "Anxiety is tough, but you're tougher. Let's take it one breath at a time.",
    "Your feelings are real, but remember: this moment will pass.",
    "Would a breathing exercise help? Sometimes slowing down helps us speed up."
  ],
  stressed: [
    "Stress is your body asking for care. Let's find a moment of relief together.",
    "You're dealing with a lot. Small steps count - let's take one now.",
    "Stress shows you care. Now let's help you cope better."
  ]
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const cureAiClient = {
  async logMood(entry: MoodEntry): Promise<MoodResponse> {
    if (MOCK_MODE) {
      await delay(500);
      const messages = mockSupportiveMessages[entry.mood];
      const message = messages[Math.floor(Math.random() * messages.length)];
      
      return {
        success: true,
        message,
        supportiveText: message,
        suggestedActivity: entry.mood === 'anxious' || entry.mood === 'stressed' 
          ? 'Try a breathing exercise' 
          : entry.mood === 'sad'
          ? 'How about a gratitude practice?'
          : 'Keep up the great energy!',
        xpGained: 10
      };
    }

    const response = await fetch('https://api.cure.ai/v1/mood/log', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_CUREAI_API_KEY}`
      },
      body: JSON.stringify({
        mood: entry.mood,
        intensity: entry.intensity,
        note: entry.note,
        timestamp: entry.timestamp.toISOString()
      })
    });

    if (!response.ok) {
      throw new Error('Failed to log mood');
    }

    return response.json();
  },

  async fetchCBTPrompt(technique?: string): Promise<CBTPrompt> {
    if (MOCK_MODE) {
      await delay(300);
      const prompts = technique 
        ? mockCBTPrompts.filter(p => p.technique === technique)
        : mockCBTPrompts;
      return prompts[Math.floor(Math.random() * prompts.length)];
    }

    const response = await fetch(`https://api.cure.ai/v1/cbt/prompt${technique ? `?technique=${technique}` : ''}`, {
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_CUREAI_API_KEY}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch CBT prompt');
    }

    return response.json();
  },

  async getBreathingExercise(type?: string): Promise<BreathingExercise> {
    if (MOCK_MODE) {
      await delay(200);
      if (type === 'calm') {
        return mockBreathingExercises[1];
      } else if (type === 'energy') {
        return mockBreathingExercises[2];
      }
      return mockBreathingExercises[0];
    }

    const response = await fetch(`https://api.cure.ai/v1/breathing${type ? `?type=${type}` : ''}`, {
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_CUREAI_API_KEY}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch breathing exercise');
    }

    return response.json();
  },

  async completeCBTSession(promptId: string, reflections: Record<string, string>): Promise<{ xpGained: number; buffGranted?: string }> {
    if (MOCK_MODE) {
      await delay(400);
      return {
        xpGained: 25,
        buffGranted: 'mental-clarity'
      };
    }

    const response = await fetch('https://api.cure.ai/v1/cbt/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_CUREAI_API_KEY}`
      },
      body: JSON.stringify({
        promptId,
        reflections,
        completedAt: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error('Failed to complete CBT session');
    }

    return response.json();
  }
};

export type { MoodEntry, CBTPrompt, BreathingExercise, MoodResponse };
