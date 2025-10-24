import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { DesktopHubScene } from '@/game/scenes/DesktopHubScene';

interface LevelData {
  id: string;
  name: string;
  description: string;
  difficulty: string;
}

interface PhaserGameProps {
  width?: number;
  height?: number;
  onLevelClick?: (levelId: string, levelData: LevelData) => void;
  onLevelHover?: (levelId: string, hovered: boolean) => void;
}

export const PhaserGame: React.FC<PhaserGameProps> = ({
  width = 800,
  height = 600,
  onLevelClick,
  onLevelHover,
}) => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<DesktopHubScene | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) {
      return;
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width,
      height,
      parent: containerRef.current,
      backgroundColor: '#0f0f1e',
      scene: [DesktopHubScene],
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        pixelArt: true,
        antialias: false,
      },
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Wait for scene to be created
    game.events.once('ready', () => {
      const scene = game.scene.getScene('DesktopHubScene') as DesktopHubScene;
      sceneRef.current = scene;

      // Set up callbacks
      if (scene) {
        scene.setCallbacks({
          onLevelClick: (levelId, levelData) => {
            onLevelClick?.(levelId, levelData);
          },
          onLevelHover: (levelId, hovered) => {
            onLevelHover?.(levelId, hovered);
          },
        });
      }
    });

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [width, height, onLevelClick, onLevelHover]);

  // Public methods to control the scene from React
  useEffect(() => {
    if (sceneRef.current) {
      // Any scene updates from React can be made here
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="phaser-game-container"
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    />
  );
};
