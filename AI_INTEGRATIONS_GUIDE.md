# AI Integrations Documentation

## Overview

The Kyros learning platform has been enhanced with in-world AI entities that provide an immersive, gamified learning experience. These entities replace traditional UI elements with magical companions that guide students through their educational journey.

## In-World Entities

### 1. Pixel Sage NPC

**Description**: An ancient AI tutor that provides learning guidance and quest hints.

**Features**:
- Contextual AI responses based on student queries
- Quest integration with progress tracking
- Cooldown system to prevent spam
- Subject-specific expertise
- Quick action buttons for common topics

**API Integration**:
```typescript
// Replace the placeholder in PixelSage.tsx
const generateSageResponse = async (userInput: string, subject?: string) => {
  // Integration with ChatGPT API
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are the Pixel Sage, a wise AI tutor in a fantasy learning realm. Provide encouraging, educational responses with quest hints. Current subject: ${subject || 'general'}`
        },
        {
          role: 'user',
          content: userInput
        }
      ],
      max_tokens: 150,
      temperature: 0.7
    })
  });
  
  const data = await response.json();
  return data.choices[0].message.content;
};
```

**Environment Variables**:
```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Healing Fountain

**Description**: A magical fountain for mood check-ins and wellbeing tracking.

**Features**:
- Daily mood tracking with streak system
- Mood-based buffs and rewards
- Animated fountain effects
- Quest progress integration
- Cooldown system (18 hours)

**Mood Types & Buffs**:
- **Energetic**: +20% XP bonus
- **Focused**: Enhanced concentration
- **Creative**: Innovative problem-solving
- **Calm**: Stress-free study sessions
- **Challenged**: Resilience boost
- **Happy**: Learning superpower

### 3. Spellbook (Flashcard System)

**Description**: A magical tome containing knowledge spells for practice.

**Features**:
- Flashcard system with gamified elements
- Difficulty levels (Cantrip, Spell, Incantation)
- XP rewards and streak tracking
- Hint system with XP penalty
- Subject categorization
- Progress tracking

**Spell Types**:
- **Cantrips**: Basic concepts (Easy)
- **Spells**: Intermediate knowledge (Medium)
- **Incantations**: Advanced topics (Hard)

### 4. Energy Shield

**Description**: A protective barrier that enhances focus and learning.

**Features**:
- Timed protection sessions
- Power-up system with different benefits
- Visual feedback and animations
- Cooldown management
- Quest integration

**Power-Ups**:
- **Focus Amplifier**: +50% concentration (30s)
- **Learning Aura**: +25% XP gain (45s)
- **Stress Barrier**: Distraction immunity (60s)

## State Management

The `useGameState` hook manages all entity states and interactions:

```typescript
interface GameState {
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
```

## Quest System

The integrated quest system tracks progress across all entities:

### Active Quests

1. **Daily Wellness Check**
   - Type: Wellbeing
   - Goal: Visit Healing Fountain daily
   - Reward: 25 XP + Clarity Boost

2. **Master the Arcane Arts**
   - Type: Practice
   - Goal: Practice 5 spells in Spellbook
   - Reward: 50 XP + Wisdom Boost

3. **Seek Ancient Knowledge**
   - Type: Learning
   - Goal: Consult Pixel Sage 3 times
   - Reward: 75 XP + Insight Boost

## Customization

### Adding New Spells

To add new flashcard content, update the `spells` array in `Spellbook.tsx`:

```typescript
const newSpell: Spell = {
  id: 'custom-spell',
  name: 'Custom Spell Name',
  type: 'spell', // 'cantrip', 'spell', or 'incantation'
  difficulty: 'medium', // 'easy', 'medium', or 'hard'
  question: 'Your question here',
  answer: 'Answer here',
  hint: 'Optional hint',
  subject: 'Subject Name',
  xpReward: 25
};
```

### Adding New Moods

To add new mood options in `HealingFountain.tsx`:

```typescript
const newMood: MoodOption = {
  id: 'new-mood',
  label: 'New Mood',
  icon: <YourIcon size={20} />,
  color: 'bg-purple-500',
  message: 'Your mood message here',
  buff: 'new_buff_name'
};
```

### Customizing Power-Ups

To add new power-ups in `EnergyShield.tsx`:

```typescript
const newPowerUp: PowerUp = {
  id: 'custom_powerup',
  name: 'Custom Power-Up',
  icon: <YourIcon size={16} />,
  description: 'Custom description',
  duration: 45000,
  color: 'bg-purple-500'
};
```

## AI Configuration

### OpenAI Setup

1. Create an OpenAI account at https://platform.openai.com
2. Generate an API key
3. Add the key to your environment variables
4. Update the `PixelSage.tsx` component to use the API

### Alternative AI Providers

You can integrate other AI providers by modifying the `generateSageResponse` function:

```typescript
// Example with Anthropic Claude
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'x-api-key': process.env.ANTHROPIC_API_KEY,
    'Content-Type': 'application/json',
    'anthropic-version': '2023-06-01'
  },
  body: JSON.stringify({
    model: 'claude-3-sonnet-20240229',
    max_tokens: 150,
    messages: [
      {
        role: 'user',
        content: `You are the Pixel Sage... ${userInput}`
      }
    ]
  })
});
```

## Styling and Animations

The system includes custom CSS animations for each entity:

- **Fountain**: Water ripple effects and glowing animations
- **Sage**: Wisdom glow and floating effects
- **Spellbook**: Magical sparkles and page-turning animations
- **Shield**: Protection barrier and power-up effects

All animations are defined in `src/index.css` and can be customized by modifying the keyframes.

## Integration with Existing Components

The new entities integrate seamlessly with existing components:

- **Dashboard**: Shows NPC companions in the sidebar
- **Quest System**: Tracks progress across all entities
- **XP System**: Awards experience for interactions
- **Avatar Companion**: Can trigger Pixel Sage interactions

## Best Practices

1. **API Rate Limiting**: Implement proper rate limiting for AI API calls
2. **Error Handling**: Graceful degradation when AI services are unavailable
3. **Data Persistence**: Consider saving game state to localStorage or backend
4. **Accessibility**: Ensure all interactions are keyboard accessible
5. **Performance**: Optimize animations for smooth gameplay

## Troubleshooting

### Common Issues

1. **AI API Errors**: Check API keys and rate limits
2. **State Management**: Ensure proper cleanup of timers and intervals
3. **Animation Performance**: Reduce animation complexity on lower-end devices
4. **Quest Progress**: Verify quest update logic is working correctly

### Debug Mode

Enable debug logging by adding to `useGameState.ts`:

```typescript
const DEBUG = true;

const logDebug = (message: string, data?: any) => {
  if (DEBUG) {
    console.log('[GameState]', message, data);
  }
};
```

## Future Enhancements

Potential improvements to consider:

1. **Multiplayer Features**: Share progress with classmates
2. **Voice Integration**: Voice commands for AI interactions
3. **AR/VR Support**: Immersive 3D environments
4. **Adaptive Difficulty**: AI adjusts content difficulty based on performance
5. **Parent Dashboard**: Progress tracking for parents/teachers

## Support

For questions or issues with the AI integrations, refer to the component documentation or create an issue in the project repository.