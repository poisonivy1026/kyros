import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useStoryBoard } from '@/hooks/use-storyboard';
import { StoryNode, StoryPath } from '@/types/storyboard';
import { 
  MapPin, 
  Target, 
  Trophy, 
  Lock, 
  CheckCircle2,
  Circle,
  Clock,
  Star,
  Plus,
  GripVertical,
  Edit2,
  Info
} from 'lucide-react';

interface StoryNodeCardProps {
  node: StoryNode;
  pathId: string;
  isActive: boolean;
  onProgressUpdate: (progress: number) => void;
  onGoalSet: (goal: string) => void;
  onPositionChange: (position: { x: number; y: number }) => void;
  customGoal?: string;
}

const StoryNodeCard: React.FC<StoryNodeCardProps> = ({
  node,
  pathId,
  isActive,
  onProgressUpdate,
  onGoalSet,
  customGoal,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [goalText, setGoalText] = useState(customGoal || node.goal || '');
  const [isDragging, setIsDragging] = useState(false);

  const getStatusIcon = () => {
    switch (node.status) {
      case 'completed':
        return <CheckCircle2 className="text-green-400" size={20} />;
      case 'in-progress':
        return <Clock className="text-yellow-400" size={20} />;
      case 'available':
        return <Circle className="text-blue-400" size={20} />;
      case 'locked':
        return <Lock className="text-gray-400" size={20} />;
    }
  };

  const getTypeIcon = () => {
    switch (node.type) {
      case 'milestone':
        return <Star className="text-yellow-400" size={16} />;
      case 'quest':
        return <Target className="text-blue-400" size={16} />;
      case 'achievement':
        return <Trophy className="text-purple-400" size={16} />;
      case 'choice':
        return <MapPin className="text-pink-400" size={16} />;
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('nodeId', node.id);
    e.dataTransfer.setData('pathId', pathId);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleGoalSave = () => {
    onGoalSet(goalText);
    setIsEditing(false);
  };

  return (
    <Card 
      className={`card-pixel relative transition-all duration-300 ${
        isDragging ? 'opacity-50' : ''
      } ${
        isActive && node.status === 'in-progress' ? 'shadow-glow' : ''
      } ${
        node.status === 'locked' ? 'opacity-60' : ''
      }`}
      draggable={node.status !== 'locked'}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1">
            {node.status !== 'locked' && (
              <GripVertical size={16} className="text-muted-foreground cursor-grab" />
            )}
            {getStatusIcon()}
            <div className="flex-1">
              <CardTitle className="text-sm font-pixel flex items-center gap-2">
                {node.title}
                {node.sticker && <span className="text-lg">{node.sticker}</span>}
              </CardTitle>
            </div>
          </div>
          <Badge variant="outline" className="flex items-center gap-1 font-retro text-xs">
            {getTypeIcon()}
            {node.type}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <p className="text-xs font-retro text-muted-foreground">{node.description}</p>
        
        {/* Progress Bar */}
        {node.status !== 'locked' && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-retro">
              <span>Progress</span>
              <span className="text-accent">{node.progress}%</span>
            </div>
            <div className="xp-bar h-2 rounded-full">
              <div 
                className="xp-fill h-full rounded-full transition-all duration-300"
                style={{ width: `${node.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Rewards */}
        {node.rewards && (
          <div className="flex items-center gap-2 text-xs font-retro text-accent">
            <Star size={14} />
            <span>{node.rewards.xp} XP</span>
            {node.rewards.items && node.rewards.items.length > 0 && (
              <span className="text-muted-foreground">+ {node.rewards.items.join(', ')}</span>
            )}
          </div>
        )}

        {/* Custom Goal */}
        <div className="space-y-2">
          {isEditing ? (
            <div className="space-y-2">
              <Input
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                placeholder="Set a personal goal..."
                className="text-xs font-retro"
              />
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={handleGoalSave}
                  className="font-retro text-xs"
                >
                  Save
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => {
                    setIsEditing(false);
                    setGoalText(customGoal || node.goal || '');
                  }}
                  className="font-retro text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              {(customGoal || node.goal) ? (
                <p className="text-xs font-retro text-primary italic flex-1">
                  🎯 {customGoal || node.goal}
                </p>
              ) : (
                <p className="text-xs font-retro text-muted-foreground flex-1">
                  No goal set
                </p>
              )}
              {node.status !== 'locked' && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditing(true)}
                  className="h-6 w-6 p-0"
                >
                  <Edit2 size={12} />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Progress Controls */}
        {node.status !== 'locked' && node.status !== 'completed' && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onProgressUpdate(Math.max(0, node.progress - 10))}
              className="font-retro text-xs"
            >
              -10%
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onProgressUpdate(Math.min(100, node.progress + 10))}
              className="font-retro text-xs"
            >
              +10%
            </Button>
            <Button
              size="sm"
              variant="gaming"
              onClick={() => onProgressUpdate(100)}
              className="font-retro text-xs flex-1"
            >
              Complete
            </Button>
          </div>
        )}

        {/* Required Nodes */}
        {node.requiredNodes && node.requiredNodes.length > 0 && (
          <p className="text-xs font-retro text-muted-foreground">
            Requires: {node.requiredNodes.length} node(s)
          </p>
        )}
      </CardContent>
    </Card>
  );
};

interface StoryPathSelectorProps {
  paths: StoryPath[];
  activePathId: string | null;
  onPathSelect: (pathId: string) => void;
}

const StoryPathSelector: React.FC<StoryPathSelectorProps> = ({
  paths,
  activePathId,
  onPathSelect,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {paths.map((path) => (
        <Card 
          key={path.id}
          className={`card-pixel cursor-pointer transition-all duration-300 ${
            path.isActive ? 'shadow-glow border-primary' : ''
          }`}
          onClick={() => onPathSelect(path.id)}
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className={`font-pixel text-lg ${path.theme}`}>
                {path.name}
              </CardTitle>
              {path.isActive && (
                <Badge variant="default" className="font-retro text-xs">
                  Active
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm font-retro text-muted-foreground">
              {path.description}
            </p>
            
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-retro">
                <span>Overall Progress</span>
                <span className="text-accent">{path.progress}%</span>
              </div>
              <div className="xp-bar h-2 rounded-full">
                <div 
                  className="xp-fill h-full rounded-full"
                  style={{ width: `${path.progress}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-xs font-retro text-muted-foreground">
              <span>{path.nodes.length} nodes</span>
              <span>
                {path.nodes.filter(n => n.status === 'completed').length} completed
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export const StoryBoard: React.FC = () => {
  const {
    state,
    activePath,
    setActivePath,
    updateNodeProgress,
    setNodeGoal,
  } = useStoryBoard();

  const [draggedOver, setDraggedOver] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent, nodeId: string) => {
    e.preventDefault();
    setDraggedOver(nodeId);
  };

  const handleDragLeave = () => {
    setDraggedOver(null);
  };

  const handleDrop = (e: React.DragEvent, targetNodeId: string) => {
    e.preventDefault();
    setDraggedOver(null);
    // In a full implementation, this would reorder nodes
    // For now, we just acknowledge the drop
  };

  const customGoals = state.customGoals.reduce((acc, goal) => {
    acc[goal.nodeId] = goal.goal;
    return acc;
  }, {} as Record<string, string>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-pixel text-primary">Story Progression Board</h2>
        <p className="text-muted-foreground font-retro">
          Chart your learning journey through epic storylines
        </p>
      </div>

      <Tabs defaultValue="board" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 font-retro">
          <TabsTrigger value="board">Progress Board</TabsTrigger>
          <TabsTrigger value="paths">Story Paths</TabsTrigger>
          <TabsTrigger value="info">Guide</TabsTrigger>
        </TabsList>

        <TabsContent value="board" className="space-y-4">
          {/* Active Path Header */}
          <Card className="card-pixel">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className={`font-pixel text-xl ${activePath.theme}`}>
                    {activePath.name}
                  </CardTitle>
                  <p className="text-sm font-retro text-muted-foreground mt-1">
                    {activePath.description}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-pixel text-primary">
                    {activePath.progress}%
                  </div>
                  <div className="text-xs font-retro text-muted-foreground">
                    Complete
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Story Nodes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activePath.nodes.map((node) => (
              <div
                key={node.id}
                onDragOver={(e) => handleDragOver(e, node.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, node.id)}
                className={`transition-all duration-200 ${
                  draggedOver === node.id ? 'scale-95 opacity-50' : ''
                }`}
              >
                <StoryNodeCard
                  node={node}
                  pathId={activePath.id}
                  isActive={activePath.isActive}
                  onProgressUpdate={(progress) =>
                    updateNodeProgress(activePath.id, node.id, progress)
                  }
                  onGoalSet={(goal) => setNodeGoal(node.id, goal)}
                  onPositionChange={(position) => {}}
                  customGoal={customGoals[node.id]}
                />
              </div>
            ))}
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="card-pixel">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-pixel text-primary">
                  {activePath.nodes.filter(n => n.status === 'completed').length}
                </div>
                <div className="text-xs font-retro text-muted-foreground">
                  Completed
                </div>
              </CardContent>
            </Card>
            
            <Card className="card-pixel">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-pixel text-yellow-400">
                  {activePath.nodes.filter(n => n.status === 'in-progress').length}
                </div>
                <div className="text-xs font-retro text-muted-foreground">
                  In Progress
                </div>
              </CardContent>
            </Card>

            <Card className="card-pixel">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-pixel text-blue-400">
                  {activePath.nodes.filter(n => n.status === 'available').length}
                </div>
                <div className="text-xs font-retro text-muted-foreground">
                  Available
                </div>
              </CardContent>
            </Card>

            <Card className="card-pixel">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-pixel text-gray-400">
                  {activePath.nodes.filter(n => n.status === 'locked').length}
                </div>
                <div className="text-xs font-retro text-muted-foreground">
                  Locked
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="paths" className="space-y-4">
          <div className="text-center mb-6">
            <h3 className="text-xl font-pixel text-primary mb-2">
              Choose Your Path
            </h3>
            <p className="text-sm font-retro text-muted-foreground">
              Select a storyline that matches your learning style
            </p>
          </div>

          <StoryPathSelector
            paths={state.paths}
            activePathId={state.activePathId}
            onPathSelect={setActivePath}
          />

          <div className="text-center">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="gaming" size="lg" className="font-retro">
                  <Plus size={16} className="mr-2" />
                  Create Custom Path
                </Button>
              </DialogTrigger>
              <DialogContent className="card-pixel max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="font-pixel text-xl text-primary">
                    Create Custom Story Path
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label className="font-retro">Path Name</Label>
                    <Input placeholder="Enter path name..." className="font-retro" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-retro">Description</Label>
                    <Textarea 
                      placeholder="Describe your learning journey..." 
                      className="font-retro"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-retro text-muted-foreground">
                      Custom path creation coming soon! For now, select from existing paths.
                    </p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </TabsContent>

        <TabsContent value="info" className="space-y-4">
          <Card className="card-pixel">
            <CardHeader>
              <CardTitle className="font-pixel text-lg text-primary flex items-center gap-2">
                <Info size={20} />
                How to Use the Story Board
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 font-retro text-sm">
              <div className="space-y-2">
                <h4 className="font-pixel text-accent">📖 Story Paths</h4>
                <p className="text-muted-foreground">
                  Choose from multiple learning storylines, each with unique themes and goals. 
                  Switch between paths at any time to explore different learning adventures.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-pixel text-accent">🎯 Setting Goals</h4>
                <p className="text-muted-foreground">
                  Click the edit button on any unlocked node to set personal learning goals. 
                  These goals help you stay focused and motivated on your journey.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-pixel text-accent">🔄 Progress Tracking</h4>
                <p className="text-muted-foreground">
                  Update node progress manually or let it sync automatically with your completed 
                  missions and achievements. Watch your story unfold as you learn!
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-pixel text-accent">🎨 Drag & Reorder</h4>
                <p className="text-muted-foreground">
                  Drag unlocked nodes to reorder your learning sequence. Customize the flow to 
                  match your preferences and learning style.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-pixel text-accent">🏆 Node Types</h4>
                <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                  <li><strong>Milestone:</strong> Major progress points in your journey</li>
                  <li><strong>Quest:</strong> Learning challenges and missions to complete</li>
                  <li><strong>Achievement:</strong> Special rewards for mastery</li>
                  <li><strong>Choice:</strong> Branching paths with multiple options</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-pixel text-accent">🔐 Unlocking Nodes</h4>
                <p className="text-muted-foreground">
                  Some nodes require completing previous ones first. Complete required nodes 
                  to unlock new areas of your story and discover exciting rewards.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="card-pixel bg-primary/5">
            <CardHeader>
              <CardTitle className="font-pixel text-lg text-primary">
                💡 Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 font-retro text-sm text-muted-foreground">
              <p>• Review your progress regularly to stay motivated</p>
              <p>• Set specific, achievable goals for each node</p>
              <p>• Try different story paths to discover new learning styles</p>
              <p>• Celebrate each completed node with its special sticker!</p>
              <p>• Connect with your learning companion for guidance</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
