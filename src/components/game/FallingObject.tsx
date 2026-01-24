import { Fact, FactColor } from "@/types";
import { ASSETS } from "@/lib/assets";
import { Sprite } from "./Sprite";

interface FallingObjectProps {
  x: number;
  y: number;
  fact: Fact;
  color: FactColor;
}

export function FallingObject({ x, y, fact, color }: FallingObjectProps) {
  const { blocks, width, height, fallbackColor } = ASSETS.objects;
  // Get the sprite for this color
  const spriteSrc = blocks[color];

  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        width,
        height,
      }}
    >
      {/* Speech bubble floating above the sprite */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2">
        <div
          className="bg-gray-800/90 border border-gray-400 rounded-lg px-3 py-2 max-w-[200px] shadow-[0_0_8px_rgba(255,255,255,0.3)]"
        >
          <span className="text-white text-sm font-bold leading-snug block text-center text-balance">
            {fact.text}
          </span>
        </div>
        {/* Speech bubble tail */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-0 h-0"
          style={{
            borderLeft: "6px solid transparent",
            borderRight: "6px solid transparent",
            borderTop: "6px solid rgb(31 41 55 / 0.9)",
          }}
        />
      </div>

      {/* Sprite at the actual y position (matches collision hitbox) */}
      <Sprite
        src={spriteSrc}
        width={width}
        height={height}
        alt={`${color} ice cream`}
        fallbackColor={fallbackColor}
      />
    </div>
  );
}
