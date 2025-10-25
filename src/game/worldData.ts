import { WorldDefinition, WorldId } from "@/game/types";

const BASE_LAYER_FAR = "assets/game/parallax-layer-far.svg";
const BASE_LAYER_MID = "assets/game/parallax-layer-mid.svg";
const PLATFORM_ASSET = "assets/game/platform.svg";
const ORB_ASSET = "assets/game/orb.svg";
const HAZARD_ASSET = "assets/game/hazard.svg";
const GOAL_ASSET = "assets/game/goal-gate.svg";
const PLAYER_ASSET = "assets/game/player.svg";

const HARMONY_LAYOUT = {
  width: 2000,
  height: 600,
  groundY: 520,
  start: { x: 120, y: 450 },
  parallaxLayers: [
    {
      key: "harmony-bg-far",
      asset: BASE_LAYER_FAR,
      scrollFactor: 0.15,
      depth: -5,
      y: 140,
      scale: 1.2,
      tint: 0x7dd3fc,
    },
    {
      key: "harmony-bg-mid",
      asset: BASE_LAYER_MID,
      scrollFactor: 0.35,
      depth: -4,
      y: 220,
      scale: 1.1,
      tint: 0xf472b6,
    },
  ],
  platforms: [
    { x: 200, y: 470, scaleX: 2.2 },
    { x: 520, y: 400, scaleX: 1.3 },
    { x: 720, y: 350, scaleX: 1 },
    { x: 940, y: 320, scaleX: 1.2 },
    { x: 1150, y: 280, scaleX: 0.9 },
    { x: 1320, y: 340, scaleX: 1.1 },
    { x: 1540, y: 300, scaleX: 1.4 },
    { x: 1780, y: 360, scaleX: 1.2 },
  ],
  hazards: [
    { id: "harm-spike-1", x: 430, y: 500, width: 48, height: 48, damage: 12, patrol: { minX: 380, maxX: 520, speed: 50 } },
    { id: "harm-spike-2", x: 1280, y: 520, width: 48, height: 48, damage: 12, patrol: { minX: 1240, maxX: 1400, speed: 60 } },
  ],
  collectibles: [
    { id: "melody-orb-1", x: 540, y: 330, xp: 45, label: "Melody Fragment", description: "A shimmering note of harmony." },
    { id: "melody-orb-2", x: 960, y: 250, xp: 45, label: "Chord Spark", description: "Energy from resonant chords." },
    { id: "melody-orb-3", x: 1540, y: 240, xp: 60, label: "Harmony Core", description: "The heart of the harmony realm." },
  ],
  goal: {
    x: 1880,
    y: 430,
    width: 80,
    height: 180,
  },
};

const LOGIC_LAYOUT = {
  ...HARMONY_LAYOUT,
  parallaxLayers: [
    {
      key: "logic-bg-far",
      asset: BASE_LAYER_FAR,
      scrollFactor: 0.18,
      depth: -5,
      y: 140,
      scale: 1.2,
      tint: 0x818cf8,
    },
    {
      key: "logic-bg-mid",
      asset: BASE_LAYER_MID,
      scrollFactor: 0.32,
      depth: -4,
      y: 220,
      scale: 1.1,
      tint: 0x22d3ee,
    },
  ],
  collectibles: [
    { id: "logic-orb-1", x: 520, y: 330, xp: 40, label: "Logic Node" },
    { id: "logic-orb-2", x: 1020, y: 260, xp: 50, label: "Proof Glyph" },
    { id: "logic-orb-3", x: 1640, y: 240, xp: 65, label: "Theorem Core" },
  ],
};

export const WORLDS: Record<WorldId, WorldDefinition> = {
  harmony: {
    id: "harmony",
    name: "Harmony Soundscape",
    description: "A musical realm filled with rhythm-infused platforms and resonant collectibles.",
    sceneKey: "HarmonyScene",
    palette: {
      background: "#0f172a",
      primary: "#38bdf8",
      secondary: "#f472b6",
      accent: "#c084fc",
      hud: "#f9a8d4",
    },
    assets: {
      player: { key: "cadet-player", asset: PLAYER_ASSET, scale: 0.8 },
      platform: { key: "harmony-platform", asset: PLATFORM_ASSET },
      collectible: { key: "harmony-orb", asset: ORB_ASSET },
      hazard: { key: "harmony-hazard", asset: HAZARD_ASSET },
      goal: { key: "harmony-gate", asset: GOAL_ASSET },
    },
    audio: {
      music: { key: "harmony-music", asset: "assets/game/harmony-theme.wav", loop: true, volume: 0.35 },
      sfx: {
        collect: { key: "harmony-collect", asset: "assets/game/collect-chime.wav", volume: 0.6 },
        damage: { key: "harmony-damage", asset: "assets/game/damage-hit.wav", volume: 0.5 },
        jump: { key: "harmony-jump", asset: "assets/game/jump-tone.wav", volume: 0.4 },
      },
    },
    layout: HARMONY_LAYOUT,
    quest: {
      id: "collect-harmony-orbs",
      label: "Collect harmony orbs",
      target: HARMONY_LAYOUT.collectibles.length,
      rewardXp: 120,
    },
  },
  logic: {
    id: "logic",
    name: "Logic Mountains",
    description: "Precision platforms and analytical hazards across crystalline peaks.",
    sceneKey: "LogicScene",
    palette: {
      background: "#111827",
      primary: "#6366f1",
      secondary: "#22d3ee",
      accent: "#a855f7",
      hud: "#c4b5fd",
    },
    assets: {
      player: { key: "cadet-player", asset: PLAYER_ASSET, scale: 0.8 },
      platform: { key: "logic-platform", asset: PLATFORM_ASSET },
      collectible: { key: "logic-orb", asset: ORB_ASSET },
      hazard: { key: "logic-hazard", asset: HAZARD_ASSET },
      goal: { key: "logic-gate", asset: GOAL_ASSET },
    },
    audio: {
      music: { key: "logic-music", asset: "assets/game/harmony-theme.wav", loop: true, volume: 0.3 },
      sfx: {
        collect: { key: "logic-collect", asset: "assets/game/collect-chime.wav", volume: 0.55 },
        damage: { key: "logic-damage", asset: "assets/game/damage-hit.wav", volume: 0.5 },
        jump: { key: "logic-jump", asset: "assets/game/jump-tone.wav", volume: 0.4 },
      },
    },
    layout: LOGIC_LAYOUT as typeof HARMONY_LAYOUT,
    quest: {
      id: "collect-logic-glimmers",
      label: "Gather logic glyphs",
      target: 3,
      rewardXp: 140,
    },
  },
  innovation: {
    id: "innovation",
    name: "Innovation District",
    description: "A neon playground of prototypes in progress.",
    sceneKey: "HarmonyScene",
    palette: {
      background: "#0b1120",
      primary: "#22d3ee",
      secondary: "#f97316",
      accent: "#14b8a6",
      hud: "#facc15",
    },
    assets: {
      player: { key: "cadet-player", asset: PLAYER_ASSET, scale: 0.8 },
      platform: { key: "innovation-platform", asset: PLATFORM_ASSET },
      collectible: { key: "innovation-orb", asset: ORB_ASSET },
      hazard: { key: "innovation-hazard", asset: HAZARD_ASSET },
      goal: { key: "innovation-gate", asset: GOAL_ASSET },
    },
    audio: {
      music: { key: "innovation-music", asset: "assets/game/harmony-theme.wav", loop: true, volume: 0.33 },
      sfx: {
        collect: { key: "innovation-collect", asset: "assets/game/collect-chime.wav", volume: 0.56 },
        damage: { key: "innovation-damage", asset: "assets/game/damage-hit.wav", volume: 0.5 },
        jump: { key: "innovation-jump", asset: "assets/game/jump-tone.wav", volume: 0.4 },
      },
    },
    layout: HARMONY_LAYOUT,
    quest: {
      id: "collect-prototype-cores",
      label: "Capture prototype sparks",
      target: HARMONY_LAYOUT.collectibles.length,
      rewardXp: 110,
    },
  },
  empathy: {
    id: "empathy",
    name: "Empathy Grove",
    description: "Gentle glades powered by emotional resonance.",
    sceneKey: "HarmonyScene",
    palette: {
      background: "#0f172a",
      primary: "#34d399",
      secondary: "#fbbf24",
      accent: "#f472b6",
      hud: "#fef08a",
    },
    assets: {
      player: { key: "cadet-player", asset: PLAYER_ASSET, scale: 0.8 },
      platform: { key: "empathy-platform", asset: PLATFORM_ASSET },
      collectible: { key: "empathy-orb", asset: ORB_ASSET },
      hazard: { key: "empathy-hazard", asset: HAZARD_ASSET },
      goal: { key: "empathy-gate", asset: GOAL_ASSET },
    },
    audio: {
      music: { key: "empathy-music", asset: "assets/game/harmony-theme.wav", loop: true, volume: 0.28 },
      sfx: {
        collect: { key: "empathy-collect", asset: "assets/game/collect-chime.wav", volume: 0.5 },
        damage: { key: "empathy-damage", asset: "assets/game/damage-hit.wav", volume: 0.45 },
        jump: { key: "empathy-jump", asset: "assets/game/jump-tone.wav", volume: 0.35 },
      },
    },
    layout: HARMONY_LAYOUT,
    quest: {
      id: "collect-empathy-blooms",
      label: "Gather empathy blooms",
      target: HARMONY_LAYOUT.collectibles.length,
      rewardXp: 100,
    },
  },
};

export const CAREER_TO_WORLD: Record<string, WorldId> = {
  music: "harmony",
  math: "logic",
  science: "logic",
  art: "innovation",
  history: "empathy",
  default: "harmony",
};

export const DEFAULT_WORLD_ID: WorldId = "harmony";

export const AVAILABLE_WORLD_IDS = Object.keys(WORLDS) as WorldId[];

export const getWorldDefinition = (worldId: string): WorldDefinition => {
  if (worldId in WORLDS) {
    return WORLDS[worldId as WorldId];
  }

  return WORLDS[DEFAULT_WORLD_ID];
};
