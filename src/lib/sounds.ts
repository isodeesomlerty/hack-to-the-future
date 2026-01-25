// Sound effects utility for the game
// Uses Web Audio API for low-latency playback

import { SOUNDS, SoundName, MUSIC_PATH, STARTER_MUSIC_PATH } from "./assets";

// Audio context (created on first user interaction)
let audioContext: AudioContext | null = null;

// Cache for decoded audio buffers (much faster than HTMLAudioElement)
const bufferCache: Map<SoundName, AudioBuffer> = new Map();

// Track which sounds failed to load
const failedSounds: Set<SoundName> = new Set();

// Background music
let musicBuffer: AudioBuffer | null = null;
let musicSource: AudioBufferSourceNode | null = null;
let musicGain: GainNode | null = null;
const musicVolume = 0.3; // Lower than SFX

// Starter page music
let starterMusicBuffer: AudioBuffer | null = null;
let starterMusicSource: AudioBufferSourceNode | null = null;
let starterMusicGain: GainNode | null = null;
const starterMusicVolume = 0.4;

// Mute state
let isMuted = false;

// Volume level (0.0 to 1.0)
let volume = 0.5;

/**
 * Get or create the audio context
 * Must be called after user interaction (browser autoplay policy)
 */
function getAudioContext(): AudioContext | null {
  if (audioContext) return audioContext;

  try {
    audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    return audioContext;
  } catch {
    return null;
  }
}

/**
 * Preload all sound effects into audio buffers
 * Call this once when the game initializes
 */
export async function preloadSounds(): Promise<void> {
  if (typeof window === "undefined") return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const loadPromises = Object.entries(SOUNDS).map(async ([name, path]) => {
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Failed to fetch");

      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      bufferCache.set(name as SoundName, audioBuffer);
    } catch {
      failedSounds.add(name as SoundName);
    }
  });

  await Promise.all(loadPromises);

  // Load background music
  try {
    const response = await fetch(MUSIC_PATH);
    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      musicBuffer = await ctx.decodeAudioData(arrayBuffer);
    }
  } catch {
    // Silently ignore - game works without music
  }
}

/**
 * Play a sound effect by name
 * Uses pre-decoded buffers for instant playback
 */
export function playSound(name: SoundName): void {
  if (typeof window === "undefined") return;
  if (isMuted) return;
  if (failedSounds.has(name)) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  // Resume context if suspended (browser autoplay policy)
  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const buffer = bufferCache.get(name);
  if (!buffer) return;

  // Create nodes for this playback
  const source = ctx.createBufferSource();
  const gainNode = ctx.createGain();

  source.buffer = buffer;
  gainNode.gain.value = volume;

  source.connect(gainNode);
  gainNode.connect(ctx.destination);

  source.start(0);
}

/**
 * Start background music (loops indefinitely)
 */
export function startMusic(): void {
  if (typeof window === "undefined") return;
  if (!musicBuffer) return;
  if (musicSource) return; // Already playing

  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    ctx.resume();
  }

  musicSource = ctx.createBufferSource();
  musicGain = ctx.createGain();

  musicSource.buffer = musicBuffer;
  musicSource.loop = true;
  musicGain.gain.value = musicVolume;

  musicSource.connect(musicGain);
  musicGain.connect(ctx.destination);

  musicSource.start(0);
}

/**
 * Stop background music
 */
export function stopMusic(): void {
  if (musicSource) {
    musicSource.stop();
    musicSource.disconnect();
    musicSource = null;
  }
  if (musicGain) {
    musicGain.disconnect();
    musicGain = null;
  }
}

/**
 * Load and start starter page music (loops indefinitely)
 * Returns a promise that resolves to true if music started, false otherwise
 */
export async function startStarterMusic(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (starterMusicSource) return true; // Already playing

  const ctx = getAudioContext();
  if (!ctx) return false;

  // Load the starter music if not already loaded
  if (!starterMusicBuffer) {
    try {
      const response = await fetch(STARTER_MUSIC_PATH);
      if (!response.ok) return false;
      const arrayBuffer = await response.arrayBuffer();
      starterMusicBuffer = await ctx.decodeAudioData(arrayBuffer);
    } catch {
      return false;
    }
  }

  if (ctx.state === "suspended") {
    await ctx.resume();
  }

  starterMusicSource = ctx.createBufferSource();
  starterMusicGain = ctx.createGain();

  starterMusicSource.buffer = starterMusicBuffer;
  starterMusicSource.loop = true;
  starterMusicGain.gain.value = starterMusicVolume;

  starterMusicSource.connect(starterMusicGain);
  starterMusicGain.connect(ctx.destination);

  starterMusicSource.start(0);
  return true;
}

/**
 * Stop starter page music
 */
export function stopStarterMusic(): void {
  if (starterMusicSource) {
    starterMusicSource.stop();
    starterMusicSource.disconnect();
    starterMusicSource = null;
  }
  if (starterMusicGain) {
    starterMusicGain.disconnect();
    starterMusicGain = null;
  }
}

/**
 * Set mute state
 */
export function setMuted(muted: boolean): void {
  isMuted = muted;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem("game-sound-muted", muted ? "true" : "false");
  }
}

/**
 * Get current mute state
 */
export function getMuted(): boolean {
  return isMuted;
}

/**
 * Toggle mute state
 */
export function toggleMute(): boolean {
  setMuted(!isMuted);
  return isMuted;
}

/**
 * Set volume level (0.0 to 1.0)
 */
export function setVolume(level: number): void {
  volume = Math.max(0, Math.min(1, level));
}

/**
 * Initialize sound system - call once on game load
 */
export function initSounds(): void {
  if (typeof localStorage !== "undefined") {
    const savedMuted = localStorage.getItem("game-sound-muted");
    if (savedMuted === "true") {
      isMuted = true;
    }
  }
  preloadSounds();
}
