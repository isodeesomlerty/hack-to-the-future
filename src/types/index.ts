// Game types

// Available fact colors
export type FactColor = "red" | "blue" | "yellow";

export const FACT_COLORS: FactColor[] = ["red", "blue", "yellow"];

// Color values for rendering
export const FACT_COLOR_VALUES: Record<FactColor, string> = {
  red: "#ef4444",    // red-500
  blue: "#3b82f6",   // blue-500
  yellow: "#eab308", // yellow-500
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

export interface Person {
  id: string;
  name: string;
  nameSprite?: string; // Optional custom sprite for the name
  portrait?: string; // Optional portrait image
  facts: Fact[];
}

export interface FallingBlockData {
  id: number;
  x: number;
  y: number;
  fact: Fact;
  color: FactColor; // The color of this block
}
