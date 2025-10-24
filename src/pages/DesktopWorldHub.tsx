import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PhaserGame } from '@/components/PhaserGame';
import { HeroJourneyBoard } from '@/components/HeroJourneyBoard';
import { LevelPreviewModal } from '@/components/LevelPreviewModal';
import { MascotRoomModal } from '@/components/MascotRoomModal';
import { InventoryModal } from '@/components/InventoryModal';
import { DesktopHubProvider, useDesktopHub } from '@/contexts/DesktopHubContext';
import { Backpack, Heart, Map, ArrowLeft, Settings } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';

interface LevelData {
  id: string;
  name: string;
  description: string;
  difficulty: string;
}

const DesktopWorldHubContent: React.FC = () => {
  const navigate = useNavigate();
  const { toggleMascotRoom, toggleInventory, showLevelPreviewModal } = useDesktopHub();
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);
  const [showJourneyBoard, setShowJourneyBoard] = useState(true);

  const handleLevelClick = (levelId: string, levelData: LevelData) => {
    showLevelPreviewModal(levelData);
  };

  const handleLevelHover = (levelId: string, hovered: boolean) => {
    setHoveredLevel(hovered ? levelId : null);
  };

  return (
    <div className="min-h-screen bg-background stars-bg">
      {/* Top Navigation Bar */}
      <div className="border-b border-primary/20 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/dashboard')}
              className="hover:bg-primary/10"
            >
              <ArrowLeft size={20} />
            </Button>
            <div>
              <h1 className="text-xl font-pixel text-primary">Desktop World Hub</h1>
              <p className="text-xs font-retro text-muted-foreground">
                Choose your next adventure
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowJourneyBoard(!showJourneyBoard)}
              className="font-retro"
            >
              <Map size={16} className="mr-2" />
              {showJourneyBoard ? 'Hide' : 'Show'} Journey
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleInventory}
              className="font-retro"
            >
              <Backpack size={16} className="mr-2" />
              Inventory
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleMascotRoom}
              className="font-retro"
            >
              <Heart size={16} className="mr-2" />
              Mascot
            </Button>
            <Button variant="ghost" size="icon">
              <Settings size={16} />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Phaser Game Canvas - Main Area */}
          <div
            className={`${
              showJourneyBoard ? 'lg:col-span-3' : 'lg:col-span-4'
            } transition-all duration-300`}
          >
            <div className="relative bg-background/50 rounded-lg border-2 border-primary/30 overflow-hidden">
              {/* Hover Info Overlay */}
              {hoveredLevel && (
                <div className="absolute top-4 left-4 z-10 bg-background/90 backdrop-blur-sm p-3 rounded-lg border border-primary/50 shadow-lg animate-in fade-in slide-in-from-top-2">
                  <Badge variant="default" className="font-retro">
                    {hoveredLevel}
                  </Badge>
                  <p className="font-retro text-xs text-muted-foreground mt-1">
                    Click to view details
                  </p>
                </div>
              )}

              {/* Phaser Game Container */}
              <div className="min-h-[600px] flex items-center justify-center">
                <PhaserGame
                  width={800}
                  height={600}
                  onLevelClick={handleLevelClick}
                  onLevelHover={handleLevelHover}
                />
              </div>

              {/* Bottom Info Bar */}
              <div className="absolute bottom-0 left-0 right-0 bg-background/90 backdrop-blur-sm border-t border-primary/20 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                      <span className="font-retro text-xs">Online</span>
                    </div>
                    <span className="font-retro text-xs text-muted-foreground">
                      Press ESC for menu
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-retro text-xs">
                      <span className="text-primary font-pixel">4</span> Worlds Available
                    </span>
                    <span className="font-retro text-xs">
                      <span className="text-secondary font-pixel">2</span> Unlocked
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h3 className="font-pixel text-sm mb-2 text-primary">Quick Tips:</h3>
              <ul className="space-y-1 font-retro text-xs text-muted-foreground">
                <li>• Click on world icons to view level details and enter</li>
                <li>• Use the Hero Journey Board to track your progress</li>
                <li>• Visit the Mascot Room to interact with your companion</li>
                <li>• Complete levels to unlock new worlds and earn rewards</li>
              </ul>
            </div>
          </div>

          {/* Hero Journey Board Sidebar */}
          {showJourneyBoard && (
            <div className="lg:col-span-1 animate-in slide-in-from-right duration-300">
              <HeroJourneyBoard />
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <LevelPreviewModal />
      <MascotRoomModal />
      <InventoryModal />
    </div>
  );
};

export const DesktopWorldHub: React.FC = () => {
  return (
    <DesktopHubProvider>
      <DesktopWorldHubContent />
    </DesktopHubProvider>
  );
};
