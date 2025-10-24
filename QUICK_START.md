# Desktop World Hub - Quick Start Guide

## 🚀 How to Access

1. **Start the dev server**:
   ```bash
   npm run dev
   ```

2. **Navigate in browser**:
   - Open `http://localhost:8080/`
   - Go through initial flow (Loading → Video → Avatar → Test)
   - Reach Dashboard
   - Click **"World Hub"** button in top-right corner

3. **Or directly navigate**:
   ```
   http://localhost:8080/world-hub
   ```

## 🎮 User Interactions

### Main Canvas (Phaser Scene)
- **Hover** over level icons → See tooltip and scale animation
- **Click** unlocked level (Math Land, Science Station) → Open preview modal
- **Click** locked level (History Haven, Art Arcade) → Shake animation
- Watch background animate (scrolling pattern, floating icons)

### Hero Journey Board (Right Sidebar)
1. **Rename Location**:
   - Click pencil icon next to location name
   - Type new name
   - Click ✓ to save or ✗ to cancel

2. **Add Stickers**:
   - Click "+ Add Sticker" button
   - Select emoji from picker (10 options)
   - Sticker appears in location's list

3. **Remove Stickers**:
   - Hover over any sticker
   - Click trash icon that appears
   - Sticker is removed

4. **Toggle Visibility**:
   - Click "Hide Journey" / "Show Journey" button in top nav

### Top Navigation
- **World Hub** button → Returns to hub (from Dashboard)
- **Inventory** button → Opens inventory modal
- **Mascot** button → Opens mascot room modal
- **Back arrow** → Returns to Dashboard
- **Settings** icon → (Placeholder)

### Level Preview Modal
- Opens when clicking unlocked level
- Shows: Name, description, difficulty, stats, quests
- **Enter Level** button → Shows toast notification (transition stub)
- **Cancel** button → Closes modal
- Click outside modal → Closes modal

### Mascot Room Modal
- **Items tab** → View and interact with accessories, toys, food
- **Play tab** → Placeholder mini-games
- **Chat tab** → Placeholder conversation
- Click items to interact (changes mascot mood)

### Inventory Modal
- **Category tabs** → Filter items (All, Weapon, Armor, Consumable, Quest)
- **Click item** → View details in right panel
- **Action buttons** → Use/Equip/Drop (placeholders)

## 🎯 Testing Checklist

Quick tests to verify everything works:

### ✅ Basic Flow
1. [ ] Navigate to /world-hub
2. [ ] See Phaser canvas with 4 level icons
3. [ ] Hover over Math Land → tooltip appears
4. [ ] Click Math Land → modal opens
5. [ ] Click "Enter Level" → toast appears
6. [ ] Modal closes

### ✅ Hero Journey Board
1. [ ] See sidebar with locations
2. [ ] Click edit on Math Land
3. [ ] Change name to "Testing 123"
4. [ ] Click save → name updates
5. [ ] Click "+ Add Sticker"
6. [ ] Select ⭐ sticker → appears in list
7. [ ] Hover over sticker → trash icon appears
8. [ ] Click trash → sticker removed

### ✅ Modals
1. [ ] Click "Inventory" → modal opens
2. [ ] Switch between tabs → works
3. [ ] Click item → details show
4. [ ] Close modal
5. [ ] Click "Mascot" → modal opens
6. [ ] Switch tabs → works
7. [ ] Click owned item → mood changes
8. [ ] Close modal

### ✅ Navigation
1. [ ] Click back arrow → returns to Dashboard
2. [ ] Click "World Hub" button → returns to hub
3. [ ] No console errors throughout

## 🐛 Known Issues (By Design)

1. **No Persistence**: Changes reset on page refresh (localStorage not implemented)
2. **Stub Transitions**: "Enter Level" shows toast only (actual level scenes not built)
3. **Placeholder Items**: Inventory and mascot items are static data
4. **Non-Draggable Windows**: Decorative windows don't drag (reserved for future)
5. **Mock Stats**: All numbers are placeholder data

## 📝 Quick Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Production build
npm run preview          # Preview production build

# Quality Checks
npx tsc --noEmit        # Type check
npm run lint            # Run ESLint

# Clean
rm -rf dist/            # Remove build artifacts
rm -rf node_modules/    # Remove dependencies (then npm install)
```

## 🔗 File Locations

**Main entry**: `src/pages/DesktopWorldHub.tsx`
**Phaser scene**: `src/game/scenes/DesktopHubScene.ts`
**State**: `src/contexts/DesktopHubContext.tsx`
**Components**: `src/components/` (PhaserGame, HeroJourneyBoard, 3 modals)

## 💡 Tips

1. **Resize window** to test responsive layout
2. **Use browser DevTools** to inspect Phaser canvas
3. **Check console** for any warnings/errors
4. **Toggle journey board** to see full canvas
5. **Try all interactions** - everything is clickable!

## 🎨 Customization Quick Reference

### Add New Location
Edit `src/contexts/DesktopHubContext.tsx`:
```typescript
const defaultLocations: Location[] = [
  // Add new entry
  {
    id: 'new-world',
    name: 'New World',
    x: 400,
    y: 300,
    unlocked: true,
    completed: false,
    stickers: [],
  },
];
```

### Add Icon to Scene
Edit `src/game/scenes/DesktopHubScene.ts`:
```typescript
const levels = [
  // Add new level
  { 
    id: 'new-world', 
    name: 'New\nWorld', 
    x: 400, 
    y: 300, 
    icon: 'icon-math', // or create new texture
    unlocked: true 
  },
];
```

### Change Colors
Edit Tailwind classes in components:
- `text-primary` → main theme color
- `text-secondary` → accent color
- `bg-primary/10` → background with opacity

## 📚 More Documentation

- `DESKTOP_WORLD_HUB_README.md` - Full feature documentation
- `DESKTOP_WORLD_HUB_TESTING.md` - Detailed testing guide
- `IMPLEMENTATION_SUMMARY.md` - Technical deep dive
- `DELIVERY_CHECKLIST.md` - Completion status

## ❓ Troubleshooting

**Phaser canvas not loading?**
- Check console for errors
- Verify Phaser installed: `npm list phaser`
- Clear cache and rebuild: `rm -rf dist/ && npm run build`

**Navigation not working?**
- Check React Router version: `npm list react-router-dom`
- Verify route in `src/App.tsx`
- Clear browser cache

**Styles look wrong?**
- Tailwind not compiling? Check `tailwind.config.ts`
- Custom classes missing? Check `src/index.css`
- Browser cache? Hard refresh (Ctrl+Shift+R)

**Build failing?**
- TypeScript errors? `npx tsc --noEmit`
- Dependency issues? `rm -rf node_modules && npm install`
- Lint errors? `npm run lint -- --fix`

---

**Ready to explore the Desktop World Hub!** 🚀🎮✨
