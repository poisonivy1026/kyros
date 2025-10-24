# Story Progression Board - Educator & Admin Guide

## Overview

The Story Progression Board is a gamified learning visualization system that allows students to see their learning journey as an epic narrative adventure. Educators and administrators can configure storyline templates to align with curriculum goals while giving students agency over their learning path.

## Key Features

### 1. **Customizable Story Paths**
- Multiple narrative arcs that students can choose from
- Each path has a unique theme, description, and set of learning nodes
- Paths can be switched at any time, allowing flexible learning styles

### 2. **Story Nodes**
Four types of nodes represent different learning milestones:

- **Milestone**: Major progress checkpoints in the learning journey
- **Quest**: Specific learning challenges or assignments
- **Achievement**: Special rewards for mastery or completing multiple nodes
- **Choice**: Branching points where students can choose their direction

### 3. **Progress Tracking**
- Real-time visual progress bars for each node
- Overall path completion percentage
- Automatic status updates (locked → available → in-progress → completed)
- Visual stickers and rewards for completed nodes

### 4. **Personal Goal Setting**
- Students can set custom learning goals for each node
- Goals persist across sessions
- Encourages self-directed learning and reflection

### 5. **Drag & Drop Reordering**
- Students can reorganize unlocked nodes to customize their learning sequence
- Promotes ownership and autonomy
- HTML5 drag-and-drop API for smooth interactions

### 6. **Persistent State**
- All data stored in browser localStorage
- Ready for backend integration (state exposed via hooks)
- Last updated timestamp tracking

## For Educators: Creating Story Templates

### Story Template Structure

Story templates are JSON objects that define pre-configured learning paths. Here's the structure:

```typescript
interface StoryTemplate {
  id: string;                    // Unique identifier
  name: string;                  // Display name
  description: string;           // Brief description
  targetAudience: string;        // "elementary", "middle school", "high school", etc.
  subject?: string;              // Optional subject area
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: string;     // e.g., "4 weeks", "1 semester"
  paths: StoryPath[];            // Array of story paths
}
```

### Example Template: Math Adventure

```json
{
  "id": "math-adventure-101",
  "name": "Mathematical Quest",
  "description": "Master mathematics through an epic adventure",
  "targetAudience": "middle school",
  "subject": "Mathematics",
  "difficulty": "beginner",
  "estimatedDuration": "6 weeks",
  "paths": [
    {
      "id": "algebra-path",
      "name": "Algebra Explorer",
      "description": "Unlock the secrets of algebraic thinking",
      "theme": "text-blue-400",
      "nodes": [
        {
          "id": "intro-variables",
          "title": "Introduction to Variables",
          "description": "Learn what variables are and how to use them",
          "type": "milestone",
          "status": "available",
          "progress": 0,
          "position": { "x": 100, "y": 100 },
          "connections": ["solving-equations"],
          "rewards": { "xp": 50 },
          "questIds": ["math-quest-1"]
        },
        {
          "id": "solving-equations",
          "title": "Solving Linear Equations",
          "description": "Master the art of solving equations",
          "type": "quest",
          "status": "locked",
          "progress": 0,
          "position": { "x": 300, "y": 100 },
          "connections": ["graphing"],
          "requiredNodes": ["intro-variables"],
          "rewards": { "xp": 100 },
          "questIds": ["math-quest-2", "math-quest-3"]
        }
      ]
    }
  ]
}
```

## Integrating Templates into the Application

### Method 1: Hardcoded Templates (Current Implementation)

Templates are defined in `/src/hooks/use-storyboard.ts`. To add a new template:

1. Open `use-storyboard.ts`
2. Create a new `StoryPath` object following the pattern of `defaultStoryPath` and `alternateStoryPath`
3. Add it to the `paths` array in `getInitialState()`

Example:
```typescript
const sciencePath: StoryPath = {
  id: 'science-explorer',
  name: 'Science Explorer',
  description: 'Discover the wonders of scientific inquiry',
  theme: 'text-green-400',
  isActive: false,
  progress: 0,
  nodes: [
    // ... your nodes here
  ],
};

// In getInitialState():
return {
  paths: [defaultStoryPath, alternateStoryPath, sciencePath],
  activePathId: 'hero-journey',
  customGoals: [],
  lastUpdated: new Date().toISOString(),
};
```

### Method 2: API Integration (For Future Backend)

The storyboard state is designed for easy API integration:

1. **Loading Templates**: Replace `getInitialState()` with an API call
   ```typescript
   const getInitialState = async (): Promise<StoryBoardState> => {
     try {
       const response = await fetch('/api/storyboard/templates');
       const data = await response.json();
       return data;
     } catch (error) {
       // Fallback to default templates
     }
   };
   ```

2. **Saving Progress**: Add API calls in the `useEffect` hook
   ```typescript
   useEffect(() => {
     // Save to localStorage (existing)
     localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
     
     // Also save to backend
     fetch('/api/storyboard/progress', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(state)
     });
   }, [state]);
   ```

3. **Real-time Updates**: Use WebSockets or polling to sync quest completion

### Method 3: Admin Dashboard

Create an admin interface for template management:

```typescript
// Example admin component
const TemplateEditor = () => {
  const [template, setTemplate] = useState<StoryTemplate>(emptyTemplate);
  
  const handleSave = async () => {
    await fetch('/api/admin/templates', {
      method: 'POST',
      body: JSON.stringify(template)
    });
  };
  
  return (
    // Form for editing template properties
    // Node editor with drag-and-drop canvas
    // Connection manager
    // Preview functionality
  );
};
```

## Linking Story Nodes to Learning Activities

### Connecting Quests to Missions

Story nodes can reference existing missions/quests by ID:

```typescript
{
  id: 'math-practice',
  title: 'Math Practice Session',
  // ...
  questIds: ['1', '2'], // References missions with these IDs
}
```

When missions are completed, update the corresponding node:

```typescript
// In your mission completion handler
const handleMissionComplete = (missionId: string) => {
  // Find nodes that reference this mission
  const nodesToUpdate = activePath.nodes.filter(
    node => node.questIds?.includes(missionId)
  );
  
  // Update progress for each node
  nodesToUpdate.forEach(node => {
    updateNodeProgress(activePath.id, node.id, 100);
  });
};
```

### Connecting Achievements

Similar to quests, nodes can link to achievements:

```typescript
{
  id: 'master-achievement',
  title: 'Mathematics Master',
  type: 'achievement',
  achievementIds: ['3'], // References achievement ID
}
```

## Best Practices for Template Design

### 1. **Progressive Difficulty**
- Start with simple, achievable nodes to build confidence
- Gradually increase complexity
- Use prerequisites (`requiredNodes`) to ensure scaffolding

### 2. **Branching Paths**
- Offer choices where appropriate (choice nodes)
- Allow multiple paths to the same goal
- Respect different learning styles and interests

### 3. **Clear Node Descriptions**
- Use action-oriented language
- Be specific about what students will learn
- Keep descriptions concise (2-3 sentences max)

### 4. **Meaningful Rewards**
- XP should reflect effort and importance
- Include special items/badges for major milestones
- Use stickers/emojis to add personality

### 5. **Realistic Scope**
- Don't create paths that are too long (8-12 nodes ideal)
- Consider the time commitment for each node
- Allow for parallel progress on multiple nodes

### 6. **Visual Layout**
- Use `position` coordinates thoughtfully
- Create visual flow from left to right or top to bottom
- Space nodes to avoid overlap (150-200px minimum)
- Group related nodes visually

## Monitoring Student Progress

### Available Metrics

The storyboard state includes:
- Overall path completion percentage
- Per-node progress and status
- Custom goals set by students
- Last updated timestamp

### Example: Generating Progress Reports

```typescript
const generateReport = (state: StoryBoardState) => {
  const activePath = state.paths.find(p => p.isActive);
  
  return {
    studentId: '...', // From auth system
    pathName: activePath.name,
    overallProgress: activePath.progress,
    completedNodes: activePath.nodes.filter(n => n.status === 'completed').length,
    activeNodes: activePath.nodes.filter(n => n.status === 'in-progress').length,
    customGoals: state.customGoals.length,
    lastActive: state.lastUpdated,
    struggles: activePath.nodes.filter(n => 
      n.status === 'in-progress' && n.progress < 30
    )
  };
};
```

## Technical Architecture

### State Management
- React hooks (`useState`, `useEffect`, `useCallback`)
- Custom hook: `useStoryBoard` in `/src/hooks/use-storyboard.ts`
- Memoization for performance optimization

### Persistence Layer
- **Current**: localStorage (browser-based)
- **Future**: RESTful API + database
- State schema defined in `/src/types/storyboard.ts`

### UI Components
- **Main Component**: `StoryBoard.tsx`
- Uses shadcn/ui components (Card, Button, Dialog, Tabs, etc.)
- Tailwind CSS with custom retro/pixel theme
- HTML5 drag-and-drop API

### Data Flow
```
User Action → Hook Function → State Update → localStorage Save → UI Re-render
     ↓
Quest Completion → updateNodeProgress → State Update → Visual Update
```

## Customization Options

### Theme Colors
Each path has a `theme` property that uses Tailwind color classes:
- `text-purple-400` (default hero's journey)
- `text-pink-400` (creative path)
- `text-blue-400` (academic path)
- `text-green-400` (science path)
- etc.

### Node Icons/Stickers
Customize the visual appearance with:
- Emoji stickers (e.g., '🌟', '🏆', '🎨')
- Lucide React icons (see `/src/components/StoryBoard.tsx`)
- Custom SVG icons

### Progress Visualization
Current implementation uses:
- Progress bars with percentage
- Status badges (locked, available, in-progress, completed)
- Color-coded states
- Animated hover effects

Can be extended with:
- Animated connecting lines between nodes
- Particle effects for completions
- Sound effects
- Confetti celebrations

## Frequently Asked Questions

### Q: Can students create their own story paths?
**A:** The UI includes a "Create Custom Path" button with a dialog placeholder. Implementation requires:
1. Form for path details
2. Node creator interface
3. Connection management
4. Validation logic
5. Save functionality

### Q: How do I reset a student's progress?
**A:** Currently, progress is stored in localStorage. To reset:
- Clear browser localStorage for the key `kyros-storyboard-state`
- With backend: provide an admin endpoint to reset user progress

### Q: Can multiple students share the same template?
**A:** Yes! Templates are separate from student progress. Each student gets their own state instance with progress tracking.

### Q: How do I export/import templates?
**A:** Templates are JSON objects. You can:
1. Copy the JSON from the code
2. Save as a `.json` file
3. Share with other educators
4. Import by adding to the code or via API

### Q: Is there a limit to the number of nodes?
**A:** No hard limit, but for UX reasons:
- Keep individual paths to 8-15 nodes
- Consider loading/performance for very large paths
- Use pagination or expandable sections for extensive journeys

## Support and Contributing

### Reporting Issues
- Check browser console for errors
- Note the specific path and node causing issues
- Include browser and version information

### Requesting Features
Consider:
- Visual story map/canvas view
- Animated connections between nodes
- Collaborative paths (team learning)
- Integration with LMS platforms
- Mobile app version
- Analytics dashboard
- Printable progress certificates

### Code Locations
- Types: `/src/types/storyboard.ts`
- Hook: `/src/hooks/use-storyboard.ts`
- Component: `/src/components/StoryBoard.tsx`
- Integration: `/src/pages/Dashboard.tsx`

---

*Last updated: 2024*
*Version: 1.0*
