// Game types

// Available fact colors (matches asset filenames)
export type FactColor = "red" | "orange" | "yellow" | "green" | "white";

export const FACT_COLORS: FactColor[] = ["red", "orange", "yellow", "green", "white"];

// Color values for rendering (used for effects, borders, etc.)
export const FACT_COLOR_VALUES: Record<FactColor, string> = {
  red: "#ef4444",    // red-500
  orange: "#f97316", // orange-500
  yellow: "#eab308", // yellow-500
  green: "#22c55e",  // green-500
  white: "#f8fafc",  // slate-50
};

export interface Fact {
  id: string;
  text: string;
  sprite?: string; // Optional custom sprite path for this fact
}

// A fact with an assigned color (used during gameplay)
export interface ColoredFact extends Fact {
  color: FactColor;
}

// --- NEW TYPES FOR SHOOTING MECHANIC ---
export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number; // Velocity x (should be 0 for vertical shot)
  vy: number; // Velocity y (constant upward speed)
  width: number;
  height: number;
}

export interface PlayerState {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
// ---------------------------------------

export interface Person {
  id: string;
  name: string;
  nameSprite?: string; // Optional custom sprite for the name
  facts: Fact[];
}

export interface FallingBlockData {
  id: number;
  x: number;
  y: number;
  fact: Fact;
  color: FactColor; // The color of this block
}