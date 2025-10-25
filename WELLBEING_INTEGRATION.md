# Wellbeing Hub Integration Guide

## Overview

The Wellbeing Hub is a comprehensive mental health and accessibility feature powered by Cure.ai that provides mood tracking, CBT exercises, focus timers, and neurodiversity support.

## Features

### 1. Healing Fountain (Mood Check-in)
- Daily mood tracking with 6 mood options
- Intensity slider (1-10)
- Optional journaling notes
- AI-powered supportive responses from Cure.ai
- Streak tracking and rewards
- +10 XP per check-in
- +10% progress toward Mood Dragon boss

### 2. CBT & Mindfulness Sessions
- Guided cognitive behavioral therapy exercises
- Multiple techniques: cognitive reframing, grounding, gratitude, thought challenge
- Step-by-step reflection prompts
- Session completion tracking
- +25 XP per session
- Mental Clarity buff (30 minutes)
- +5% progress toward Mood Dragon boss

### 3. Energy Shield Timer (Focus Timer)
- Pomodoro-style focus sessions
- Multiple duration options: 5, 15, 25, 45 minutes
- Start/pause/reset controls
- Progress tracking
- Rewards: XP based on duration (10-100 XP)
- Energy Shield buff (30 minutes): Reduced hazard damage, +1 extra life
- +5% progress toward Mood Dragon boss

### 4. Sensory Settings (Neurodiversity Support)
- **High Contrast Mode**: Enhanced visibility
- **Reduce Motion**: Minimizes animations
- **Color Filters**: Support for protanopia, deuteranopia, tritanopia
- **Font Size**: Small, medium, large options
- **Sound Volume**: Adjustable audio levels
- **Haptic Feedback**: Toggle vibration
- All settings persist across sessions

### 5. Mood Dragon Progress
- Tracks wellbeing engagement
- 5 milestones from 0% to 100%
- Unlocks boss battle at 100%
- Progress methods:
  - Daily check-ins: +10%
  - CBT sessions: +5%
  - Focus timers: +5%
  - Streak bonus: +2% per day

### 6. Active Buffs System
- Real-time buff tracking
- Countdown timers
- Visual indicators (floating badges)
- Buff types:
  - Energy Shield: Reduces damage, extra life
  - Mental Clarity: Enhanced focus
  - Focus Boost: Increased XP gains
  - Calm Aura: Stress reduction

## Technical Architecture

### Services

**`src/services/cureAiClient.ts`**
- API client for Cure.ai integration
- Mock mode for local development
- Endpoints:
  - `logMood()`: Log mood entries
  - `fetchCBTPrompt()`: Get CBT exercises
  - `getBreathingExercise()`: Get breathing patterns
  - `completeCBTSession()`: Submit completed sessions

### Store

**`src/store/wellbeingStore.tsx`**
- React Context-based state management
- Persistent storage via localStorage
- State includes:
  - Mood entries
  - CBT sessions
  - Active buffs
  - Streaks
  - Sensory settings
  - Mood Dragon progress

### Components

**Wellbeing Components** (`src/components/wellbeing/`)
- `HealingFountain.tsx`: Mood check-in interface
- `EnergyShieldTimer.tsx`: Focus timer
- `SensorySettings.tsx`: Accessibility controls
- `MoodDragonProgress.tsx`: Progress tracker
- `CBTSession.tsx`: Mindfulness exercises

**Global Components**
- `BuffIndicator.tsx`: Floating buff display (appears on all pages)

### Pages

**`src/pages/WellbeingHub.tsx`**
- Main wellbeing interface
- Tabbed layout for different features
- Quick stats sidebar
- Active buffs display
- Accessible via `/wellbeing` route

## Integration Points

### Dashboard Integration
- Wellbeing tab in main navigation
- Quick access card in sidebar with:
  - Current streak display
  - Check-in status
  - Active buff count
- Clickable card navigates to full hub

### App-wide Integration
- `WellbeingProvider` wraps entire app in `App.tsx`
- `BuffIndicator` component displays on Dashboard and WellbeingHub
- Accessibility settings apply globally via CSS classes

## Environment Setup

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Configure the Cure.ai API key:
```
VITE_CUREAI_API_KEY=your_api_key_here
```

Or use mock mode:
```
VITE_CUREAI_API_KEY=mock
```

## Mock Data

The system includes comprehensive mock data for local development:
- 4 CBT prompt templates
- 3 breathing exercise patterns
- Supportive messages for all mood types
- Simulated API delays (200-500ms)

## Accessibility Features

### CSS Classes
- `.high-contrast`: Enhanced color contrast
- `.reduce-motion`: Minimal animations
- `[data-color-filter]`: Color blindness filters
- `[data-font-size]`: Adjustable text size

### Implementation
Settings are applied via:
1. Root element class/attribute changes
2. CSS custom properties
3. Persistent localStorage
4. Immediate visual feedback

## Game Mechanics

### XP Rewards
- Mood check-in: +10 XP
- CBT session: +25 XP
- Focus timer (5 min): +10 XP
- Focus timer (15 min): +25 XP
- Focus timer (25 min): +50 XP
- Focus timer (45 min): +100 XP

### Buffs
All buffs last 30 minutes and provide gameplay advantages:
- Visual indicator in top-right corner
- Countdown timer
- Automatic expiration
- Can stack multiple buffs

### Streaks
- Daily check-in maintains streak
- Longest streak tracked
- Bonus progress toward Mood Dragon
- Visual celebration on milestone days

## Future Enhancements

Potential additions:
1. Boss battle encounter with Mood Dragon
2. Real-time breathing exercise animations
3. Community sharing of reflections
4. Achievement system for wellbeing milestones
5. Integration with real Cure.ai API
6. Push notifications for check-in reminders
7. Data visualization for mood trends
8. Guided meditation audio
9. Crisis resource links
10. Therapist connection features

## API Integration

To connect to real Cure.ai API:

1. Update `VITE_CUREAI_API_KEY` in `.env`
2. Verify API endpoints in `cureAiClient.ts`
3. Update response types if needed
4. Test authentication
5. Handle rate limiting
6. Implement error recovery

Mock mode automatically activates when:
- No API key is set
- API key equals "mock"
- Network errors occur (falls back gracefully)

## Testing

Manual test checklist:
- [ ] Daily mood check-in works
- [ ] Streak increments correctly
- [ ] CBT session saves reflections
- [ ] Focus timer counts down
- [ ] Buffs appear and expire
- [ ] Settings persist on refresh
- [ ] High contrast mode applies
- [ ] Reduced motion works
- [ ] Color filters apply
- [ ] Font size changes
- [ ] Mobile responsive
- [ ] Mood Dragon progress updates
- [ ] Quick access from Dashboard

## Support

For issues or questions:
1. Check console for errors
2. Verify localStorage isn't full
3. Ensure localStorage permissions
4. Check API key configuration
5. Review network tab for failed requests
