// Central configuration for all game assets
// Update these paths when adding custom pixel art

export const ASSETS = {
  player: {
    idle: "", // e.g., "/assets/player/idle.png"
    width: 50,
    height: 50,
    fallbackColor: "#3b82f6", // blue-500
  },

  objects: {
    block: {
      src: "", // e.g., "/assets/objects/block.png"
      width: 150, // Wider to fit text
      height: 40,
      fallbackColor: "#6366f1", // indigo-500
    },
  },

  background: {
    src: "", // e.g., "/assets/background.png"
    fallbackColor: "#1f2937", // gray-800
  },

  ui: {
    heart: "", // e.g., "/assets/ui/heart.png"
    heartEmpty: "", // e.g., "/assets/ui/heart-empty.png"
    heartWidth: 24,
    heartHeight: 24,
    avatar: {
      placeholder: "", // e.g., "/assets/ui/avatar-placeholder.png"
      width: 64,
      height: 64,
      fallbackColor: "#4b5563", // gray-600
    },
  },
} as const;

// Game constants - adjust based on sprite sizes
export const GAME_CONFIG: {
  playerSpeed: number;
  objectFallSpeed: number;
  spawnInterval: number;
  correctFactChance: number; // Chance that a spawned block has a correct fact
  initialLives: number;
  pointsPerCatch: number;
  factsPerPerson: number;
} = {
  playerSpeed: 12,
  objectFallSpeed: 4,
  spawnInterval: 1200, // Slower spawn for reading facts
  correctFactChance: 0.6, // 60% correct facts, 40% decoys
  initialLives: 3,
  pointsPerCatch: 10,
  factsPerPerson: 3,
};
