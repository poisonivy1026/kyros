# Story Progression Board - Quick Start Guide

## For Users

### Accessing the Story Board
1. Open the Kyros app
2. Complete onboarding (or navigate to Dashboard)
3. Click the **"Story Board"** tab in the main navigation
4. Explore your learning journey!

### Basic Actions

**View Your Progress**
- The "Progress Board" tab shows all nodes in your active path
- Each card displays progress, status, and rewards
- See overall completion at the top

**Set a Goal**
- Click the pencil/edit icon on any unlocked node
- Type your personal learning goal
- Click "Save"

**Update Progress**
- Use the +10% / -10% buttons to adjust progress
- Click "Complete" to mark as done
- Progress syncs automatically with completed missions

**Switch Story Paths**
- Go to "Story Paths" tab
- Click on a different path card
- Return to "Progress Board" to see the new journey

**Read the Guide**
- Click the "Guide" tab for detailed instructions
- Learn about node types, status meanings, and tips

---

## For Developers

### Quick Integration

**Import the hook**:
```typescript
import { useStoryBoard } from '@/hooks/use-storyboard';

const { activePath, updateNodeProgress, setNodeGoal } = useStoryBoard();
```

**Update a node**:
```typescript
updateNodeProgress('hero-journey', 'node-2', 100);
```

**Set a goal**:
```typescript
setNodeGoal('node-2', 'Complete 5 math problems daily');
```

**Switch paths**:
```typescript
setActivePath('creative-path');
```

### File Locations
- **Component**: `/src/components/StoryBoard.tsx`
- **Hook**: `/src/hooks/use-storyboard.ts`
- **Types**: `/src/types/storyboard.ts`
- **Integration**: `/src/pages/Dashboard.tsx`

### State Structure
```typescript
{
  paths: StoryPath[],
  activePathId: string,
  customGoals: Array<{nodeId: string, goal: string}>,
  lastUpdated: string
}
```

---

## For Educators

### Pre-Configured Templates
Two paths are included:
1. **Hero's Journey** - General learning progression
2. **Creative Explorer** - Arts and creativity focus

### Adding a New Path

1. Open `/src/hooks/use-storyboard.ts`
2. Copy one of the existing path objects
3. Modify the properties:
   ```typescript
   const myPath: StoryPath = {
     id: 'my-custom-path',
     name: 'My Learning Path',
     description: 'Description here',
     theme: 'text-blue-400',
     isActive: false,
     progress: 0,
     nodes: [/* your nodes */]
   };
   ```
4. Add to the paths array in `getInitialState()`
5. Rebuild and deploy

### Detailed Instructions
See **STORYBOARD_GUIDE.md** for:
- Template creation
- Node configuration
- Quest linking
- Best practices
- API integration

---

## Troubleshooting

**Story Board tab not visible**
- Make sure you're on the Dashboard page
- Look for 6 tabs (including "Story Board")
- Clear browser cache and reload

**Progress not saving**
- Check browser console for errors
- Ensure localStorage is enabled
- Try clearing localStorage: `localStorage.clear()`

**Drag-and-drop not working**
- Ensure the node status is not "locked"
- Look for the grip icon (unlocked nodes only)
- Try a different browser

**Goals not appearing**
- Make sure you clicked "Save" after entering
- Refresh the page
- Check localStorage in DevTools

---

## Documentation Index

- **STORYBOARD_README.md** - Full user and developer documentation
- **STORYBOARD_GUIDE.md** - Educator and admin comprehensive guide
- **IMPLEMENTATION_SUMMARY.md** - Technical implementation details
- **CHECKLIST.md** - Requirements verification and testing
- **QUICK_START.md** - This file

---

## Support

For issues, feature requests, or questions:
1. Check the documentation files listed above
2. Review inline code comments
3. Check browser console for errors
4. Verify localStorage is functioning

---

## Version
**v1.0.0** - October 2024

**Features**:
- ✅ Multiple story paths
- ✅ Drag-and-drop nodes
- ✅ Personal goals
- ✅ Progress tracking
- ✅ Quest integration
- ✅ Subject highlights
- ✅ Persistent state
- ✅ Full documentation

**Coming Soon**:
- Visual canvas view
- Custom path creator UI
- Template marketplace
- Advanced analytics
- Collaborative features
