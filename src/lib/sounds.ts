// Sound effects utility for the game
// Uses Web Audio API for low-latency playback

import { SOUNDS, SoundName, MUSIC_PATH, STARTER_MUSIC_PATH, EASTER_EGG_MUSIC_PATH } from "./assets";

// Global audio state interface (stored on window to persist across module instances)
interface GlobalAudioState {
  audioContext: AudioContext | null;
  bufferCache: Map<SoundName, AudioBuffer>;
  failedSounds: Set<SoundName>;
  musicBuffer: AudioBuffer | null;
  musicSource: AudioBufferSourceNode | null;
  musicGain: GainNode | null;
  starterMusicBuffer: AudioBuffer | null;
  starterMusicSource: AudioBufferSourceNode | null;
  starterMusicGain: GainNode | null;
  starterMusicStarting: boolean; // Lock to prevent race conditions
  easterEggMusicBuffer: AudioBuffer | null;
  easterEggMusicSource: AudioBufferSourceNode | null;
  easterEggMusicGain: GainNode | null;
  isMuted: boolean;
  volume: number;
}

// Extend window type
declare global {
  interface Window {
    __audioState?: GlobalAudioState;
  }
}

// Get or create global audio state
function getAudioState(): GlobalAudioState {
  if (typeof window === "undefined") {
    // SSR fallback
    return {
      audioContext: null,
      bufferCache: new Map(),
      failedSounds: new Set(),
      musicBuffer: null,
      musicSource: null,
      musicGain: null,
      starterMusicBuffer: null,
      starterMusicSource: null,
      starterMusicGain: null,
      starterMusicStarting: false,
      easterEggMusicBuffer: null,
      easterEggMusicSource: null,
      easterEggMusicGain: null,
      isMuted: false,
      volume: 0.5,
    };
  }

  if (!window.__audioState) {
    window.__audioState = {
      audioContext: null,
      bufferCache: new Map(),
      failedSounds: new Set(),
      musicBuffer: null,
      musicSource: null,
      musicGain: null,
      starterMusicBuffer: null,
      starterMusicSource: null,
      starterMusicGain: null,
      starterMusicStarting: false,
      easterEggMusicBuffer: null,
      easterEggMusicSource: null,
      easterEggMusicGain: null,
      isMuted: false,
      volume: 0.5,
    };
  }

  return window.__audioState;
}

const musicVolume = 0.3; // Lower than SFX
const easterEggMusicVolume = 0.5;
const starterMusicVolume = 0.05;

/**
 * Get or create the audio context
 * Must be called after user interaction (browser autoplay policy)
 */
function getAudioContext(): AudioContext | null {
  const state = getAudioState();
  if (state.audioContext) return state.audioContext;

  try {
    state.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    return state.audioContext;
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

  const state = getAudioState();
  const ctx = getAudioContext();
  if (!ctx) return;

  const loadPromises = Object.entries(SOUNDS).map(async ([name, path]) => {
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Failed to fetch");

      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      state.bufferCache.set(name as SoundName, audioBuffer);
    } catch {
      state.failedSounds.add(name as SoundName);
    }
  });

  await Promise.all(loadPromises);

  // Load background music
  try {
    const response = await fetch(MUSIC_PATH);
    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      state.musicBuffer = await ctx.decodeAudioData(arrayBuffer);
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

  const state = getAudioState();
  if (state.isMuted) return;
  if (state.failedSounds.has(name)) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  // Resume context if suspended (browser autoplay policy)
  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const buffer = state.bufferCache.get(name);
  if (!buffer) return;

  // Create nodes for this playback
  const source = ctx.createBufferSource();
  const gainNode = ctx.createGain();

  source.buffer = buffer;
  gainNode.gain.value = state.volume;

  source.connect(gainNode);
  gainNode.connect(ctx.destination);

  source.start(0);
}

/**
 * Start background music (loops indefinitely)
 */
export function startMusic(): void {
  if (typeof window === "undefined") return;

  const state = getAudioState();
  if (!state.musicBuffer) return;
  if (state.musicSource) return; // Already playing

  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    ctx.resume();
  }

  state.musicSource = ctx.createBufferSource();
  state.musicGain = ctx.createGain();

  state.musicSource.buffer = state.musicBuffer;
  state.musicSource.loop = true;
  state.musicGain.gain.value = musicVolume;

  state.musicSource.connect(state.musicGain);
  state.musicGain.connect(ctx.destination);

  state.musicSource.start(0);
}

/**
 * Stop background music
 */
export function stopMusic(): void {
  const state = getAudioState();
  if (state.musicSource) {
    state.musicSource.stop();
    state.musicSource.disconnect();
    state.musicSource = null;
  }
  if (state.musicGain) {
    state.musicGain.disconnect();
    state.musicGain = null;
  }
}

/**
 * Load and start starter page music (loops indefinitely)
 * Returns a promise that resolves to true if music started, false otherwise
 */
export async function startStarterMusic(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const state = getAudioState();

  // Check if already playing or starting (prevent race condition)
  if (state.starterMusicSource || state.starterMusicStarting) {
    return true;
  }

  // Set lock
  state.starterMusicStarting = true;

  const ctx = getAudioContext();
  if (!ctx) {
    state.starterMusicStarting = false;
    return false;
  }

  // Load the starter music if not already loaded
  if (!state.starterMusicBuffer) {
    try {
      const response = await fetch(STARTER_MUSIC_PATH);
      if (!response.ok) {
        state.starterMusicStarting = false;
        return false;
      }
      const arrayBuffer = await response.arrayBuffer();
      state.starterMusicBuffer = await ctx.decodeAudioData(arrayBuffer);
    } catch {
      state.starterMusicStarting = false;
      return false;
    }
  }

  if (ctx.state === "suspended") {
    await ctx.resume();
  }

  state.starterMusicSource = ctx.createBufferSource();
  state.starterMusicGain = ctx.createGain();

  state.starterMusicSource.buffer = state.starterMusicBuffer;
  state.starterMusicSource.loop = true;
  state.starterMusicGain.gain.value = starterMusicVolume;

  state.starterMusicSource.connect(state.starterMusicGain);
  state.starterMusicGain.connect(ctx.destination);

  state.starterMusicSource.start(0);
  state.starterMusicStarting = false; // Release lock
  return true;
}

/**
 * Stop starter page music
 */
export function stopStarterMusic(): void {
  const state = getAudioState();
  if (state.starterMusicSource) {
    state.starterMusicSource.stop();
    state.starterMusicSource.disconnect();
    state.starterMusicSource = null;
  }
  if (state.starterMusicGain) {
    state.starterMusicGain.disconnect();
    state.starterMusicGain = null;
  }
}

/**
 * Start easter egg music (loops indefinitely)
 */
export async function startEasterEggMusic(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const state = getAudioState();
  if (state.easterEggMusicSource) return true; // Already playing

  const ctx = getAudioContext();
  if (!ctx) return false;

  // Load the easter egg music if not already loaded
  if (!state.easterEggMusicBuffer) {
    try {
      const response = await fetch(EASTER_EGG_MUSIC_PATH);
      if (!response.ok) return false;
      const arrayBuffer = await response.arrayBuffer();
      state.easterEggMusicBuffer = await ctx.decodeAudioData(arrayBuffer);
    } catch {
      return false;
    }
  }

  if (ctx.state === "suspended") {
    await ctx.resume();
  }

  state.easterEggMusicSource = ctx.createBufferSource();
  state.easterEggMusicGain = ctx.createGain();

  state.easterEggMusicSource.buffer = state.easterEggMusicBuffer;
  state.easterEggMusicSource.loop = true;
  state.easterEggMusicGain.gain.value = easterEggMusicVolume;

  state.easterEggMusicSource.connect(state.easterEggMusicGain);
  state.easterEggMusicGain.connect(ctx.destination);

  state.easterEggMusicSource.start(0);
  return true;
}

/**
 * Stop easter egg music
 */
export function stopEasterEggMusic(): void {
  const state = getAudioState();
  if (state.easterEggMusicSource) {
    state.easterEggMusicSource.stop();
    state.easterEggMusicSource.disconnect();
    state.easterEggMusicSource = null;
  }
  if (state.easterEggMusicGain) {
    state.easterEggMusicGain.disconnect();
    state.easterEggMusicGain = null;
  }
}

/**
 * Set mute state
 */
export function setMuted(muted: boolean): void {
  const state = getAudioState();
  state.isMuted = muted;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem("game-sound-muted", muted ? "true" : "false");
  }
}

/**
 * Get current mute state
 */
export function getMuted(): boolean {
  const state = getAudioState();
  return state.isMuted;
}

/**
 * Toggle mute state
 */
export function toggleMute(): boolean {
  const state = getAudioState();
  setMuted(!state.isMuted);
  return state.isMuted;
}

/**
 * Set volume level (0.0 to 1.0)
 */
export function setVolume(level: number): void {
  const state = getAudioState();
  state.volume = Math.max(0, Math.min(1, level));
}

/**
 * Initialize sound system - call once on game load
 */
export function initSounds(): void {
  const state = getAudioState();
  if (typeof localStorage !== "undefined") {
    const savedMuted = localStorage.getItem("game-sound-muted");
    if (savedMuted === "true") {
      state.isMuted = true;
    }
  }
  preloadSounds();
}
