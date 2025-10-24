import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useDesktopHub } from '@/contexts/DesktopHubContext';
import { Heart, Sparkles, Trophy, Gift, MessageCircle } from 'lucide-react';

interface MascotItem {
  id: string;
  name: string;
  type: 'accessory' | 'toy' | 'food';
  icon: string;
  owned: boolean;
}

const mascotItems: MascotItem[] = [
  { id: 'bow', name: 'Cute Bow', type: 'accessory', icon: '🎀', owned: true },
  { id: 'hat', name: 'Wizard Hat', type: 'accessory', icon: '🎩', owned: true },
  { id: 'ball', name: 'Play Ball', type: 'toy', icon: '⚽', owned: true },
  { id: 'book', name: 'Magic Book', type: 'toy', icon: '📚', owned: false },
  { id: 'cookie', name: 'Cookie', type: 'food', icon: '🍪', owned: true },
  { id: 'cake', name: 'Birthday Cake', type: 'food', icon: '🎂', owned: false },
];

export const MascotRoomModal: React.FC = () => {
  const { state, toggleMascotRoom } = useDesktopHub();
  const [mascotMood, setMascotMood] = useState<'happy' | 'excited' | 'hungry'>('happy');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const handleInteract = (itemId: string) => {
    setSelectedItem(itemId);
    setMascotMood('excited');
    setTimeout(() => setMascotMood('happy'), 2000);
  };

  const getMoodEmoji = () => {
    switch (mascotMood) {
      case 'happy':
        return '😊';
      case 'excited':
        return '🤩';
      case 'hungry':
        return '😋';
      default:
        return '😊';
    }
  };

  return (
    <Dialog open={state.showMascotRoom} onOpenChange={toggleMascotRoom}>
      <DialogContent className="sm:max-w-[600px] card-pixel max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="font-pixel text-2xl text-primary flex items-center gap-2">
            <Heart size={24} className="text-red-500" />
            Mascot Room
          </DialogTitle>
          <DialogDescription className="font-retro">
            Spend time with your learning companion!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Mascot Display Area */}
          <div className="relative bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg p-8 border-2 border-primary/30 min-h-[200px] flex flex-col items-center justify-center">
            <div className="text-8xl mb-4 animate-float">{getMoodEmoji()}</div>
            <div className="text-center space-y-2">
              <h3 className="font-pixel text-xl text-primary">Kyros</h3>
              <Badge variant="secondary" className="font-retro">
                Level 5 Companion
              </Badge>
            </div>
            
            {/* Mood/Status Bar */}
            <div className="absolute bottom-4 left-4 right-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-retro">
                <span className="flex items-center gap-1">
                  <Heart size={12} className="text-red-500" />
                  Happiness
                </span>
                <span>85/100</span>
              </div>
              <div className="xp-bar h-2 rounded-full">
                <div className="xp-fill h-full rounded-full" style={{ width: '85%' }} />
              </div>
            </div>
          </div>

          {/* Interaction Tabs */}
          <Tabs defaultValue="items" className="w-full">
            <TabsList className="grid w-full grid-cols-3 font-retro">
              <TabsTrigger value="items">
                <Gift size={14} className="mr-1" />
                Items
              </TabsTrigger>
              <TabsTrigger value="play">
                <Sparkles size={14} className="mr-1" />
                Play
              </TabsTrigger>
              <TabsTrigger value="chat">
                <MessageCircle size={14} className="mr-1" />
                Chat
              </TabsTrigger>
            </TabsList>

            <TabsContent value="items">
              <ScrollArea className="h-[200px] pr-4">
                <div className="space-y-2">
                  {['accessory', 'toy', 'food'].map((type) => (
                    <div key={type}>
                      <h4 className="font-pixel text-sm mb-2 capitalize">{type}s</h4>
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {mascotItems
                          .filter((item) => item.type === type)
                          .map((item) => (
                            <button
                              key={item.id}
                              onClick={() => item.owned && handleInteract(item.id)}
                              disabled={!item.owned}
                              className={`p-3 rounded-lg border-2 transition-all ${
                                item.owned
                                  ? 'border-primary/30 hover:border-primary hover:bg-primary/10 cursor-pointer'
                                  : 'border-muted bg-muted/20 opacity-50 cursor-not-allowed'
                              } ${selectedItem === item.id ? 'bg-primary/20 border-primary' : ''}`}
                            >
                              <div className="text-3xl mb-1">{item.icon}</div>
                              <p className="font-retro text-xs">{item.name}</p>
                              {!item.owned && (
                                <Badge variant="secondary" className="text-xs mt-1">
                                  Locked
                                </Badge>
                              )}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="play">
              <div className="h-[200px] flex flex-col items-center justify-center space-y-4">
                <Sparkles size={48} className="text-primary opacity-50" />
                <p className="font-retro text-sm text-muted-foreground text-center">
                  Play mini-games with your mascot
                </p>
                <div className="space-y-2 w-full max-w-xs">
                  <Button variant="outline" className="w-full font-retro" disabled>
                    🎯 Target Practice
                  </Button>
                  <Button variant="outline" className="w-full font-retro" disabled>
                    🧩 Puzzle Challenge
                  </Button>
                  <Button variant="outline" className="w-full font-retro" disabled>
                    🏃 Quick Race
                  </Button>
                </div>
                <p className="font-retro text-xs text-muted-foreground italic">
                  (Mini-games coming soon!)
                </p>
              </div>
            </TabsContent>

            <TabsContent value="chat">
              <div className="h-[200px] flex flex-col items-center justify-center space-y-4">
                <MessageCircle size={48} className="text-primary opacity-50" />
                <p className="font-retro text-sm text-muted-foreground text-center max-w-xs">
                  Chat with your mascot and get learning tips!
                </p>
                <div className="bg-background/50 p-4 rounded-lg border border-primary/20 max-w-xs">
                  <p className="font-retro text-sm">
                    <span className="font-pixel text-primary">Kyros:</span> "Great job today!
                    Keep up the amazing work! 🌟"
                  </p>
                </div>
                <Button variant="outline" className="font-retro" disabled>
                  Start Conversation
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-accent" />
            <span className="font-retro text-sm">Achievements: 12</span>
          </div>
          <Button onClick={toggleMascotRoom} className="font-retro">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
