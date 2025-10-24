import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useDesktopHub } from '@/contexts/DesktopHubContext';
import { MapPin, Edit2, Check, X, Plus, Trash2, Star, Lock } from 'lucide-react';

const availableStickers = ['⭐', '🎯', '🏆', '🔥', '💎', '🎨', '🎵', '📚', '🚀', '✨'];

export const HeroJourneyBoard: React.FC = () => {
  const { state, updateLocationName, addSticker, removeSticker } = useDesktopHub();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [showStickerPicker, setShowStickerPicker] = useState<string | null>(null);

  const handleStartEdit = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const handleSaveEdit = () => {
    if (editingId && editingName.trim()) {
      updateLocationName(editingId, editingName.trim());
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleAddSticker = (locationId: string, sticker: string) => {
    addSticker(locationId, sticker);
    setShowStickerPicker(null);
  };

  return (
    <Card className="card-pixel h-full">
      <CardHeader className="pb-3">
        <CardTitle className="font-pixel text-lg flex items-center gap-2">
          <MapPin size={20} className="text-primary" />
          Hero Journey Board
        </CardTitle>
        <p className="text-xs font-retro text-muted-foreground mt-1">
          Track your adventure across learning worlds
        </p>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] pr-4">
          <div className="space-y-4">
            {state.locations.map((location) => (
              <div
                key={location.id}
                className={`p-4 rounded-lg border-2 transition-all ${
                  location.unlocked
                    ? 'border-primary bg-primary/5 hover:bg-primary/10'
                    : 'border-muted bg-muted/20 opacity-60'
                }`}
              >
                {/* Location Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    {editingId === location.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="h-8 font-pixel text-sm"
                          placeholder="Location name"
                          autoFocus
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={handleSaveEdit}
                        >
                          <Check size={16} className="text-green-500" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={handleCancelEdit}
                        >
                          <X size={16} className="text-red-500" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="font-pixel text-sm">{location.name}</h3>
                        {location.unlocked && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6"
                            onClick={() => handleStartEdit(location.id, location.name)}
                          >
                            <Edit2 size={12} />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {location.completed && (
                      <Badge variant="default" className="font-retro text-xs">
                        <Star size={10} className="mr-1" />
                        Complete
                      </Badge>
                    )}
                    {!location.unlocked && (
                      <Badge variant="secondary" className="font-retro text-xs">
                        <Lock size={10} className="mr-1" />
                        Locked
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Progress Visualization */}
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-retro text-muted-foreground">
                      Position: ({location.x}, {location.y})
                    </span>
                  </div>
                </div>

                {/* Stickers Section */}
                {location.unlocked && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-retro text-muted-foreground">
                        Stickers ({location.stickers.length})
                      </span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-6 w-6"
                        onClick={() =>
                          setShowStickerPicker(
                            showStickerPicker === location.id ? null : location.id
                          )
                        }
                      >
                        <Plus size={12} />
                      </Button>
                    </div>

                    {/* Sticker Picker */}
                    {showStickerPicker === location.id && (
                      <div className="mb-2 p-2 bg-background/50 rounded-lg border border-primary/20">
                        <div className="grid grid-cols-5 gap-1">
                          {availableStickers.map((sticker) => (
                            <button
                              key={sticker}
                              onClick={() => handleAddSticker(location.id, sticker)}
                              className="text-xl hover:scale-125 transition-transform p-1 rounded hover:bg-primary/20"
                            >
                              {sticker}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Current Stickers */}
                    <div className="flex flex-wrap gap-2">
                      {location.stickers.map((sticker, index) => (
                        <div
                          key={index}
                          className="relative group bg-background/50 rounded px-2 py-1 border border-primary/20"
                        >
                          <span className="text-lg">{sticker}</span>
                          <button
                            onClick={() => removeSticker(location.id, index)}
                            className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <div className="bg-red-500 rounded-full p-0.5">
                              <Trash2 size={10} className="text-white" />
                            </div>
                          </button>
                        </div>
                      ))}
                      {location.stickers.length === 0 && (
                        <span className="text-xs font-retro text-muted-foreground italic">
                          No stickers yet
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
