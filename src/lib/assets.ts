// Central configuration for all game assets
// Update these paths when adding custom pixel art

export const ASSETS = {
  player: {
    idle: "/assets/player/PlayerCone.png", // e.g., "/assets/player/idle.png"
    width: 80,
    height: 80,
    fallbackColor: "#3b82f6", // blue-500
    // Hitbox: wraps around the full sprite
    hitbox: {
      offsetX: 0,
      offsetY: 0,
      width: 80,
      height: 80,
    },
  },

  objects: {
    // Each color has its own sprite
    blocks: {
      red: "/assets/objects/Red.png",
      orange: "/assets/objects/Orange.png",
      yellow: "/assets/objects/Yellow.png",
      green: "/assets/objects/Green.png",
      white: "/assets/objects/White.png",
    },
    width: 72,
    height: 72,
    fallbackColor: "#6366f1", // indigo-500
    // Hitbox: wraps around the full sprite
    hitbox: {
      offsetX: 0,
      offsetY: 0,
      width: 72,
      height: 72,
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

// Sound effects configuration
// Place WAV files in public/sounds/ with these exact names
export const SOUNDS = {
  correct: "/sounds/correct.wav",
  wrong: "/sounds/wrong.wav",
  levelUp: "/sounds/level-up.wav",
  gameOver: "/sounds/game-over.wav",
} as const;

// Background music
export const MUSIC_PATH = "/sounds/background.mp3";

export type SoundName = keyof typeof SOUNDS;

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
