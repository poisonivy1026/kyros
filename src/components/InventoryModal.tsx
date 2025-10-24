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
import { Backpack, Sword, Shield, Book, Sparkles } from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  category: 'weapon' | 'armor' | 'consumable' | 'quest';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  description: string;
  quantity?: number;
}

const inventoryItems: InventoryItem[] = [
  {
    id: 'pencil-sword',
    name: 'Pencil Sword',
    category: 'weapon',
    rarity: 'common',
    icon: '✏️',
    description: 'A mighty pencil sharpened for battle!',
  },
  {
    id: 'knowledge-shield',
    name: 'Knowledge Shield',
    category: 'armor',
    rarity: 'rare',
    icon: '🛡️',
    description: 'Protects you with the power of wisdom.',
  },
  {
    id: 'xp-potion',
    name: 'XP Potion',
    category: 'consumable',
    rarity: 'common',
    icon: '🧪',
    description: 'Grants bonus XP for your next challenge.',
    quantity: 3,
  },
  {
    id: 'ancient-tome',
    name: 'Ancient Tome',
    category: 'quest',
    rarity: 'legendary',
    icon: '📖',
    description: 'A mysterious book with ancient knowledge.',
  },
  {
    id: 'brain-boost',
    name: 'Brain Boost',
    category: 'consumable',
    rarity: 'rare',
    icon: '🧠',
    description: 'Temporarily increases focus and learning speed.',
    quantity: 5,
  },
];

export const InventoryModal: React.FC = () => {
  const { state, toggleInventory } = useDesktopHub();
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return 'bg-gray-500';
      case 'rare':
        return 'bg-blue-500';
      case 'epic':
        return 'bg-purple-500';
      case 'legendary':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'weapon':
        return <Sword size={14} />;
      case 'armor':
        return <Shield size={14} />;
      case 'consumable':
        return <Sparkles size={14} />;
      case 'quest':
        return <Book size={14} />;
      default:
        return null;
    }
  };

  const filterItemsByCategory = (category: string) => {
    return inventoryItems.filter((item) => item.category === category);
  };

  return (
    <Dialog open={state.showInventory} onOpenChange={toggleInventory}>
      <DialogContent className="sm:max-w-[700px] card-pixel max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="font-pixel text-2xl text-primary flex items-center gap-2">
            <Backpack size={24} />
            Inventory
          </DialogTitle>
          <DialogDescription className="font-retro">
            Manage your learning tools and rewards
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-4">
          {/* Item List */}
          <div className="col-span-2">
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-5 font-retro text-xs">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="weapon">
                  <Sword size={12} />
                </TabsTrigger>
                <TabsTrigger value="armor">
                  <Shield size={12} />
                </TabsTrigger>
                <TabsTrigger value="consumable">
                  <Sparkles size={12} />
                </TabsTrigger>
                <TabsTrigger value="quest">
                  <Book size={12} />
                </TabsTrigger>
              </TabsList>

              <ScrollArea className="h-[400px] mt-4">
                <TabsContent value="all" className="mt-0">
                  <div className="grid grid-cols-3 gap-2">
                    {inventoryItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          selectedItem?.id === item.id
                            ? 'border-primary bg-primary/20'
                            : 'border-primary/30 hover:border-primary hover:bg-primary/10'
                        }`}
                      >
                        <div className="text-3xl mb-1">{item.icon}</div>
                        <p className="font-retro text-xs truncate">{item.name}</p>
                        {item.quantity && (
                          <Badge variant="secondary" className="text-xs mt-1">
                            x{item.quantity}
                          </Badge>
                        )}
                      </button>
                    ))}
                  </div>
                </TabsContent>

                {['weapon', 'armor', 'consumable', 'quest'].map((category) => (
                  <TabsContent key={category} value={category} className="mt-0">
                    <div className="grid grid-cols-3 gap-2">
                      {filterItemsByCategory(category).map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            selectedItem?.id === item.id
                              ? 'border-primary bg-primary/20'
                              : 'border-primary/30 hover:border-primary hover:bg-primary/10'
                          }`}
                        >
                          <div className="text-3xl mb-1">{item.icon}</div>
                          <p className="font-retro text-xs truncate">{item.name}</p>
                          {item.quantity && (
                            <Badge variant="secondary" className="text-xs mt-1">
                              x{item.quantity}
                            </Badge>
                          )}
                        </button>
                      ))}
                    </div>
                  </TabsContent>
                ))}
              </ScrollArea>
            </Tabs>
          </div>

          {/* Item Details Panel */}
          <div className="col-span-1 border-l pl-4">
            {selectedItem ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-5xl mb-2">{selectedItem.icon}</div>
                  <h3 className="font-pixel text-sm mb-1">{selectedItem.name}</h3>
                  <Badge className={`${getRarityColor(selectedItem.rarity)} font-retro text-xs`}>
                    {selectedItem.rarity}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-retro text-xs text-muted-foreground">Category:</span>
                    <Badge variant="outline" className="font-retro text-xs flex items-center gap-1">
                      {getCategoryIcon(selectedItem.category)}
                      {selectedItem.category}
                    </Badge>
                  </div>

                  {selectedItem.quantity && (
                    <div className="flex items-center gap-2">
                      <span className="font-retro text-xs text-muted-foreground">Quantity:</span>
                      <span className="font-pixel text-sm">{selectedItem.quantity}</span>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-background/50 rounded-lg border border-primary/20">
                  <p className="font-retro text-xs text-muted-foreground">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="space-y-2">
                  {selectedItem.category === 'consumable' && (
                    <Button variant="default" className="w-full font-retro text-xs" size="sm">
                      Use Item
                    </Button>
                  )}
                  {selectedItem.category === 'weapon' || selectedItem.category === 'armor' ? (
                    <Button variant="default" className="w-full font-retro text-xs" size="sm">
                      Equip
                    </Button>
                  ) : null}
                  <Button variant="outline" className="w-full font-retro text-xs" size="sm">
                    Drop
                  </Button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <Backpack size={48} className="text-muted-foreground opacity-50 mb-2" />
                <p className="font-retro text-xs text-muted-foreground">
                  Select an item to view details
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="flex items-center gap-4">
            <span className="font-retro text-sm">
              Items: <span className="font-pixel">{inventoryItems.length}</span>
            </span>
            <span className="font-retro text-sm">
              Weight: <span className="font-pixel">12/50</span>
            </span>
          </div>
          <Button onClick={toggleInventory} className="font-retro">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
