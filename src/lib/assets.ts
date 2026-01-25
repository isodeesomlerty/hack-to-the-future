// Central configuration for all game assets
// Update these paths when adding custom pixel art

export const ASSETS = {
  player: {
    idle: "/assets/player/PlayerCone.png", // e.g., "/assets/player/idle.png"
    width: 85,
    height: 85,
    fallbackColor: "#3b82f6", // blue-500
    // Hitbox: wraps around the full sprite
    hitbox: {
      offsetX: 0,
      offsetY: 0,
      width: 85,
      height: 85,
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

  // Special hazard object that always causes life loss
  hazard: {
    src: "/assets/objects/Pepper.png", // 64x64 custom sprite
    width: 64,
    height: 64,
    fallbackColor: "#dc2626", // red-600
    hitbox: {
      offsetX: 0,
      offsetY: 0,
      width: 64,
      height: 64,
    },
  },

  // Special bonus object that gives +1 HP
  bonus: {
    src: "/assets/objects/Cherry.png", // 64x64 custom sprite
    width: 64,
    height: 64,
    fallbackColor: "#ec4899", // pink-500
    hitbox: {
      offsetX: 0,
      offsetY: 0,
      width: 64,
      height: 64,
    },
  },

  background: {
    src: "/assets/backgrounds/ArenaRotated.png",
    fallbackColor: "#1f2937", // gray-800
  },

  // Landing page assets
  landing: {
    background: "/assets/landing/FrontPage.jpeg", // Full-screen background image
    playButton: "/assets/landing/PlayButton.png", // Custom play button sprite
    fallbackColor: "#0f172a", // slate-900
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
  cherries: "/sounds/cherries.wav",
  peppers: "/sounds/peppers.wav",
} as const;

// Background music
export const MUSIC_PATH = "/sounds/background.mp3";
export const STARTER_MUSIC_PATH = "/sounds/starter-page.mp3";
export const EASTER_EGG_MUSIC_PATH = "/sounds/easter-egg.mp3";

export type SoundName = keyof typeof SOUNDS;

// Game constants - adjust based on sprite sizes
// Speeds are in pixels per second (delta time based movement)
export const GAME_CONFIG: {
  playerSpeed: number;
  objectFallSpeed: number;
  spawnInterval: number;
  correctFactChance: number; // Chance that a spawned block has a correct fact
  hazardSpawnChance: number; // Chance that a spawn is a hazard instead (less frequent)
  bonusSpawnChance: number; // Chance that a spawn is a bonus (+1 HP) instead (less frequent)
  initialLives: number;
  maxLives: number; // Maximum lives cap
  pointsPerCatch: number;
  factsPerPerson: number;
} = {
  playerSpeed: 1094, // 608 * 1.8 = 1094 pixels/second
  objectFallSpeed: 731, // 406 * 1.8 = 731 pixels/second
  spawnInterval: 1200, // Slower spawn for reading facts
  correctFactChance: 0.6, // 60% correct facts, 40% decoys
  hazardSpawnChance: 0.05, // very low chance to spawn a hazard instead of regular block
  bonusSpawnChance: 0.10, // lower chance to spawn a bonus (slightly rarer than hazard)
  initialLives: 3,
  maxLives: 3, // Cap lives at 3
  pointsPerCatch: 10,
  factsPerPerson: 3,
};
