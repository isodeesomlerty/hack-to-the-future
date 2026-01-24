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
      className="absolute flex flex-col items-center"
      style={{
        left: x,
        top: y,
      }}
    >
      {/* Speech bubble with fact text */}
      <div className="relative mb-1">
        <div
          className="bg-gray-800/90 border border-gray-600 rounded-lg px-3 py-2 max-w-[200px]"
        >
          <span className="text-white text-sm font-bold leading-snug block text-center">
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

      {/* Block sprite - color indicated by the asset itself */}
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
