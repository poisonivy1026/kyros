import { useState, useEffect, useCallback } from 'react';
import { StoryBoardState, StoryPath, StoryNode } from '@/types/storyboard';

const STORAGE_KEY = 'kyros-storyboard-state';

const defaultStoryPath: StoryPath = {
  id: 'hero-journey',
  name: "Hero's Journey",
  description: 'Embark on an epic quest to master your learning adventure',
  theme: 'text-purple-400',
  isActive: true,
  progress: 0,
  nodes: [
    {
      id: 'node-1',
      title: 'The Call to Adventure',
      description: 'Begin your learning journey',
      type: 'milestone',
      status: 'completed',
      progress: 100,
      position: { x: 100, y: 100 },
      connections: ['node-2'],
      rewards: { xp: 50 },
      sticker: '🌟',
    },
    {
      id: 'node-2',
      title: 'First Quest',
      description: 'Complete your first set of lessons',
      type: 'quest',
      status: 'in-progress',
      progress: 60,
      position: { x: 300, y: 100 },
      connections: ['node-3', 'node-4'],
      requiredNodes: ['node-1'],
      rewards: { xp: 100 },
      questIds: ['1'],
    },
    {
      id: 'node-3',
      title: 'Math Mastery',
      description: 'Excel in mathematics',
      type: 'quest',
      status: 'available',
      progress: 0,
      position: { x: 500, y: 50 },
      connections: ['node-5'],
      requiredNodes: ['node-2'],
      rewards: { xp: 150 },
      questIds: ['1'],
    },
    {
      id: 'node-4',
      title: 'Science Explorer',
      description: 'Discover the wonders of science',
      type: 'quest',
      status: 'available',
      progress: 0,
      position: { x: 500, y: 150 },
      connections: ['node-5'],
      requiredNodes: ['node-2'],
      rewards: { xp: 150 },
      questIds: ['2'],
    },
    {
      id: 'node-5',
      title: 'Knowledge Champion',
      description: 'Unlock the champion achievement',
      type: 'achievement',
      status: 'locked',
      progress: 0,
      position: { x: 700, y: 100 },
      connections: ['node-6'],
      requiredNodes: ['node-3', 'node-4'],
      rewards: { xp: 200, items: ['Champion Badge'] },
      achievementIds: ['1'],
      sticker: '🏆',
    },
    {
      id: 'node-6',
      title: 'The Mentor',
      description: 'Help others on their journey',
      type: 'choice',
      status: 'locked',
      progress: 0,
      position: { x: 900, y: 100 },
      connections: [],
      requiredNodes: ['node-5'],
      rewards: { xp: 300 },
    },
  ],
};

const alternateStoryPath: StoryPath = {
  id: 'creative-path',
  name: 'Creative Explorer',
  description: 'Follow your creative passions and artistic talents',
  theme: 'text-pink-400',
  isActive: false,
  progress: 0,
  nodes: [
    {
      id: 'creative-1',
      title: 'Artistic Awakening',
      description: 'Discover your creative side',
      type: 'milestone',
      status: 'available',
      progress: 0,
      position: { x: 100, y: 200 },
      connections: ['creative-2'],
      rewards: { xp: 50 },
    },
    {
      id: 'creative-2',
      title: 'Art & Design',
      description: 'Master artistic techniques',
      type: 'quest',
      status: 'locked',
      progress: 0,
      position: { x: 300, y: 200 },
      connections: ['creative-3'],
      requiredNodes: ['creative-1'],
      rewards: { xp: 150 },
    },
    {
      id: 'creative-3',
      title: 'Creative Master',
      description: 'Become a creative virtuoso',
      type: 'achievement',
      status: 'locked',
      progress: 0,
      position: { x: 500, y: 200 },
      connections: [],
      requiredNodes: ['creative-2'],
      rewards: { xp: 250, items: ['Artist Badge'] },
      sticker: '🎨',
    },
  ],
};

const getInitialState = (): StoryBoardState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading storyboard state:', error);
  }
  
  return {
    paths: [defaultStoryPath, alternateStoryPath],
    activePathId: 'hero-journey',
    customGoals: [],
    lastUpdated: new Date().toISOString(),
  };
};

export const useStoryBoard = () => {
  const [state, setState] = useState<StoryBoardState>(getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving storyboard state:', error);
    }
  }, [state]);

  const setActivePath = useCallback((pathId: string) => {
    setState((prev) => ({
      ...prev,
      paths: prev.paths.map((path) => ({
        ...path,
        isActive: path.id === pathId,
      })),
      activePathId: pathId,
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const updateNodeProgress = useCallback((pathId: string, nodeId: string, progress: number) => {
    setState((prev) => ({
      ...prev,
      paths: prev.paths.map((path) => {
        if (path.id !== pathId) return path;
        
        const nodes = path.nodes.map((node) => {
          if (node.id !== nodeId) return node;
          
          const newProgress = Math.min(100, Math.max(0, progress));
          let newStatus = node.status;
          
          if (newProgress === 100) {
            newStatus = 'completed';
          } else if (newProgress > 0) {
            newStatus = 'in-progress';
          }
          
          return { ...node, progress: newProgress, status: newStatus };
        });
        
        // Calculate overall path progress
        const totalProgress = nodes.reduce((sum, node) => sum + node.progress, 0);
        const pathProgress = Math.round(totalProgress / nodes.length);
        
        return { ...path, nodes, progress: pathProgress };
      }),
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const updateNodePosition = useCallback((pathId: string, nodeId: string, position: { x: number; y: number }) => {
    setState((prev) => ({
      ...prev,
      paths: prev.paths.map((path) => {
        if (path.id !== pathId) return path;
        
        return {
          ...path,
          nodes: path.nodes.map((node) =>
            node.id === nodeId ? { ...node, position } : node
          ),
        };
      }),
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const setNodeGoal = useCallback((nodeId: string, goal: string) => {
    setState((prev) => {
      const existingGoalIndex = prev.customGoals.findIndex((g) => g.nodeId === nodeId);
      let newGoals;
      
      if (goal.trim() === '') {
        newGoals = prev.customGoals.filter((g) => g.nodeId !== nodeId);
      } else if (existingGoalIndex >= 0) {
        newGoals = [...prev.customGoals];
        newGoals[existingGoalIndex] = { nodeId, goal };
      } else {
        newGoals = [...prev.customGoals, { nodeId, goal }];
      }
      
      return {
        ...prev,
        customGoals: newGoals,
        lastUpdated: new Date().toISOString(),
      };
    });
  }, []);

  const reorderNodes = useCallback((pathId: string, sourceIndex: number, destinationIndex: number) => {
    setState((prev) => ({
      ...prev,
      paths: prev.paths.map((path) => {
        if (path.id !== pathId) return path;
        
        const nodes = Array.from(path.nodes);
        const [removed] = nodes.splice(sourceIndex, 1);
        nodes.splice(destinationIndex, 0, removed);
        
        return { ...path, nodes };
      }),
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const addCustomPath = useCallback((path: StoryPath) => {
    setState((prev) => ({
      ...prev,
      paths: [...prev.paths, path],
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const activePath = state.paths.find((p) => p.id === state.activePathId) || state.paths[0];

  return {
    state,
    activePath,
    setActivePath,
    updateNodeProgress,
    updateNodePosition,
    setNodeGoal,
    reorderNodes,
    addCustomPath,
  };
};
