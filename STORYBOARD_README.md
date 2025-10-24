# Story Progression Board Feature

## Overview

The Story Progression Board is a gamified learning visualization system that transforms the educational journey into an interactive narrative experience. Students can visualize their learning path, set personal goals, track progress, and see how their achievements contribute to an epic storyline.

## Features Implemented

### ✅ Core Features

1. **Customizable Story Paths**
   - Multiple narrative arcs (Hero's Journey, Creative Explorer)
   - Each path has unique themes and progression
   - Switch between paths at any time
   - Overall progress tracking per path

2. **Interactive Story Nodes**
   - Four node types: Milestone, Quest, Achievement, Choice
   - Drag-and-drop reordering (HTML5 native)
   - Real-time progress updates
   - Visual status indicators (locked, available, in-progress, completed)
   - Reward system (XP, items, badges)
   - Emoji/sticker rewards for completed nodes

3. **Personal Goal Setting**
   - Set custom goals for each unlocked node
   - Edit goals at any time
   - Goals persist across sessions
   - Encourages self-reflection and ownership

4. **Visual Progress Tracking**
   - Progress bars for each node
   - Overall path completion percentage
   - Stats dashboard (completed, in-progress, available, locked counts)
   - Color-coded status system
   - Glow effects for active nodes

5. **Real-time Quest Integration**
   - Automatic sync with mission progress
   - Achievement unlocks trigger node completion
   - Links between quests/achievements and story nodes
   - Visual updates when progress changes

6. **Subject Hub Highlights**
   - Active story path highlights relevant subjects
   - "Story Focus" badges on highlighted subjects
   - Visual ring indicators
   - Dynamic based on current story nodes

7. **Persistent State**
   - All data stored in browser localStorage
   - State structure ready for backend integration
   - Timestamp tracking for last update
   - Automatic save on every change

### 📚 Documentation

- **STORYBOARD_GUIDE.md**: Comprehensive educator/admin guide
  - Template creation instructions
  - Integration patterns
  - API design suggestions
  - Best practices for pedagogy
  - FAQ section

- **This README**: Developer and user documentation

## File Structure

```
/src
├── types/
│   └── storyboard.ts              # TypeScript interfaces and types
├── hooks/
│   └── use-storyboard.ts          # State management hook
├── components/
│   ├── StoryBoard.tsx             # Main board component
│   └── SubjectHub.tsx             # Enhanced with story highlights
└── pages/
    └── Dashboard.tsx              # Integration point

/STORYBOARD_GUIDE.md               # Educator documentation
/STORYBOARD_README.md              # This file
```

## Technical Architecture

### State Management

The storyboard uses a custom React hook (`useStoryBoard`) that provides:

- `state`: Full storyboard state object
- `activePath`: Currently selected story path
- `setActivePath`: Switch between story paths
- `updateNodeProgress`: Update progress for a specific node
- `updateNodePosition`: Change node position (for drag/drop)
- `setNodeGoal`: Set/update personal goals
- `reorderNodes`: Reorder nodes in the list
- `addCustomPath`: Add new story paths

### Data Persistence

Currently uses browser localStorage with key: `kyros-storyboard-state`

State structure:
```typescript
{
  paths: StoryPath[],           // All available story paths
  activePathId: string | null,  // Currently active path
  customGoals: Array<{          // User-set goals
    nodeId: string,
    goal: string
  }>,
  lastUpdated: string           // ISO timestamp
}
```

### Integration Points

#### Dashboard Integration
The StoryBoard is integrated as a new tab in the Dashboard:
- Added to tab list between "Learning Hub" and "Missions"
- Syncs mission/quest progress automatically
- Syncs achievement unlocks automatically
- Uses same theming and design system

#### Subject Hub Integration
Enhanced SubjectHub component:
- Imports `useStoryBoard` hook
- Highlights subjects related to active story nodes
- Shows "Story Focus" badge on relevant subjects
- Visual ring indicator around highlighted subjects

## User Guide

### Accessing the Story Board

1. Navigate to the Dashboard
2. Click the "Story Board" tab
3. Explore your learning journey!

### Navigating Story Paths

1. Go to "Story Paths" tab
2. View all available paths
3. Click a path to make it active
4. Return to "Progress Board" to see your journey

### Setting Goals

1. Find an unlocked node on the Progress Board
2. Click the edit (pencil) icon
3. Type your personal learning goal
4. Click "Save"
5. Your goal will appear on the node card

### Updating Progress

Each node has manual progress controls:
- **-10% / +10%**: Adjust progress incrementally
- **Complete**: Mark as 100% complete
- Progress also updates automatically when linked missions complete

### Drag & Reorder

- Click and hold on unlocked nodes (those with grip icon)
- Drag to reorder your learning sequence
- Drop in desired position
- Changes save automatically

### Understanding Node Types

- **⭐ Milestone**: Major progress checkpoints
- **🎯 Quest**: Learning challenges to complete
- **🏆 Achievement**: Special mastery rewards
- **📍 Choice**: Branching decision points

### Node Status Colors

- **🟢 Completed**: Green checkmark, 100% progress
- **🟡 In Progress**: Yellow clock, partial progress
- **🔵 Available**: Blue circle, ready to start
- **⚫ Locked**: Gray lock, requirements not met

### Guide Tab

Click the "Guide" tab for:
- Detailed usage instructions
- Tips and best practices
- Feature explanations
- Pro tips for staying motivated

## Developer Guide

### Adding New Story Paths

1. Open `/src/hooks/use-storyboard.ts`
2. Create a new `StoryPath` object:

```typescript
const newPath: StoryPath = {
  id: 'unique-id',
  name: 'Path Name',
  description: 'Description here',
  theme: 'text-color-class',
  isActive: false,
  progress: 0,
  nodes: [
    // ... your nodes
  ],
};
```

3. Add to `getInitialState()`:

```typescript
return {
  paths: [defaultStoryPath, alternateStoryPath, newPath],
  // ...
};
```

### Creating Story Nodes

```typescript
{
  id: 'unique-node-id',
  title: 'Node Title',
  description: 'What students will learn',
  type: 'milestone' | 'quest' | 'achievement' | 'choice',
  status: 'locked' | 'available' | 'in-progress' | 'completed',
  progress: 0,
  position: { x: 100, y: 100 },
  connections: ['other-node-id'],
  requiredNodes: ['prerequisite-node-id'],
  rewards: { xp: 50, items: ['Badge Name'] },
  questIds: ['1', '2'],
  achievementIds: ['1'],
  sticker: '🌟',
  goal: 'Optional default goal',
}
```

### Linking to Missions/Achievements

In Dashboard.tsx, the automatic sync works by matching IDs:

```typescript
// Mission with id: 1
const mission = { id: 1, progress: 80, status: 'active' };

// Node referencing mission
const node = {
  // ...
  questIds: ['1'], // String format of mission.id
};
```

When the mission progress changes, the node automatically updates.

### Customizing Visual Theme

The board uses Tailwind classes and CSS variables:

- Colors: `theme` property uses Tailwind color classes
- Effects: `.shadow-glow` class for highlighting
- Fonts: `.font-pixel` and `.font-retro` classes
- Animations: Tailwind animation utilities

### Adding Custom Node Types

1. Update TypeScript interface in `/src/types/storyboard.ts`:
```typescript
type: 'milestone' | 'quest' | 'achievement' | 'choice' | 'custom-type'
```

2. Add icon in `StoryBoard.tsx`:
```typescript
case 'custom-type':
  return <CustomIcon className="text-custom-color" size={16} />;
```

3. Add styling/behavior as needed

### Backend Integration

Ready for API integration. Suggested endpoints:

```
GET  /api/storyboard/templates     # Fetch available templates
GET  /api/storyboard/progress/:id  # Get user progress
POST /api/storyboard/progress      # Update user progress
POST /api/storyboard/templates     # Admin: create template
PUT  /api/storyboard/templates/:id # Admin: update template
```

Replace localStorage logic in `use-storyboard.ts` with API calls.

## Acceptance Criteria Status

✅ **StoryBoard UI shows at least one customizable storyline with editable nodes and goal fields**
- Two story paths implemented (Hero's Journey, Creative Explorer)
- All nodes have editable goal fields
- Drag-and-drop reordering enabled
- Manual progress controls on each node

✅ **Completing quests updates the board visuals in real time**
- Automatic sync between missions and story nodes
- useEffect hooks monitor mission/achievement changes
- Visual updates include progress bars, status badges, stickers
- Real-time percentage calculations

✅ **Different story paths can be selected, and resulting highlight is reflected in the hub/levels**
- Path selector in "Story Paths" tab
- Active path indicator
- Subject Hub shows "Story Focus" badges
- Visual highlights (rings, badges) on relevant subjects
- Dynamic based on active path nodes

✅ **Data persists between sessions and is exposed via state for potential backend sync**
- localStorage persistence implemented
- State structure documented and typed
- Last updated timestamp tracking
- Hook exposes all necessary functions
- Ready for REST API integration
- State schema in `/src/types/storyboard.ts`

## Future Enhancements

### Potential Features

1. **Visual Canvas View**
   - Graphical story map with connecting lines
   - Drag nodes to position on canvas
   - Zoom and pan controls
   - Path visualization

2. **Advanced Template System**
   - Import/export JSON templates
   - Template marketplace
   - Preview before activating
   - Duplicate and customize

3. **Collaborative Features**
   - Team story paths
   - Shared goals
   - Peer progress visibility
   - Group achievements

4. **Analytics Dashboard**
   - Time spent per node
   - Progress velocity
   - Struggle indicators
   - Completion predictions

5. **Rich Media**
   - Video tutorials per node
   - Interactive quizzes
   - Resource attachments
   - Audio narration

6. **Gamification Enhancements**
   - Animated connecting lines
   - Particle effects on completion
   - Sound effects
   - Confetti celebrations
   - Story cutscenes

7. **Mobile Experience**
   - Responsive design improvements
   - Touch-optimized drag/drop
   - Swipe gestures
   - Native mobile app

8. **AI Integration**
   - Personalized path recommendations
   - Adaptive difficulty
   - Smart goal suggestions
   - Progress insights

## Testing

### Manual Testing Checklist

- [ ] Can switch between story paths
- [ ] Progress persists after page refresh
- [ ] Goals save and display correctly
- [ ] Drag-and-drop reordering works
- [ ] Manual progress controls function
- [ ] Mission completion updates nodes
- [ ] Achievement unlocks update nodes
- [ ] Subject Hub highlights appear
- [ ] All tabs are accessible
- [ ] Visual states (locked/available/etc.) display correctly
- [ ] Stats dashboard shows accurate counts
- [ ] Mobile responsive design works

### Browser Compatibility

Tested with modern browsers supporting:
- ES6+ JavaScript
- HTML5 drag-and-drop API
- LocalStorage API
- CSS Grid and Flexbox

## Troubleshooting

### Progress not saving
- Check browser localStorage is enabled
- Check for quota exceeded errors in console
- Clear localStorage and reload: `localStorage.clear()`

### Drag-and-drop not working
- Ensure node status is not "locked"
- Check for JavaScript errors in console
- Verify browser supports HTML5 drag-and-drop

### Story path not switching
- Verify path ID is correct
- Check console for state update errors
- Ensure at least one path exists

### Nodes not updating from quests
- Check questIds match mission IDs (as strings)
- Verify useEffect dependencies are correct
- Look for sync errors in console

## Credits

- **Design System**: shadcn/ui components
- **Icons**: Lucide React
- **Styling**: Tailwind CSS with custom retro theme
- **State Management**: React hooks
- **Drag & Drop**: HTML5 native API

## Version History

- **v1.0.0** (2024): Initial implementation
  - Core story board functionality
  - Two default story paths
  - Goal setting and progress tracking
  - Quest/achievement integration
  - Subject Hub highlights
  - Comprehensive documentation

## License

Part of the Kyros Learning Companion application.

---

*For educator/admin documentation, see STORYBOARD_GUIDE.md*
*For technical architecture details, see inline code comments*
