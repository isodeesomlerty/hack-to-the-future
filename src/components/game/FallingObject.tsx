import { Fact, FactColor } from "@/types";
import { ASSETS } from "@/lib/assets";
import { Sprite } from "./Sprite";

interface FallingObjectProps {
  x: number;
  y: number;
  fact: Fact;
  color: FactColor;
  isHazard?: boolean;
  isBonus?: boolean;
}

export function FallingObject({ x, y, fact, color, isHazard, isBonus }: FallingObjectProps) {
  // Use hazard assets if this is a hazard object
  if (isHazard) {
    const { src, width, height, fallbackColor } = ASSETS.hazard;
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
        {/* Subtle red glow effect behind the sprite */}
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            background: "radial-gradient(circle, rgba(239, 68, 68, 0.5) 0%, rgba(239, 68, 68, 0.15) 50%, transparent 70%)",
            filter: "blur(4px)",
            transform: "scale(1.3)",
          }}
        />
        {/* Hazard sprite - no speech bubble */}
        <Sprite
          src={src}
          width={width}
          height={height}
          alt="Hazard"
          fallbackColor={fallbackColor}
        />
      </div>
    );
  }

  // Use bonus assets if this is a bonus object
  if (isBonus) {
    const { src, width, height, fallbackColor } = ASSETS.bonus;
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
        {/* Subtle green glow effect behind the sprite */}
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            background: "radial-gradient(circle, rgba(34, 197, 94, 0.4) 0%, rgba(34, 197, 94, 0.1) 50%, transparent 70%)",
            filter: "blur(4px)",
            transform: "scale(1.3)",
          }}
        />
        {/* Bonus sprite - no speech bubble */}
        <Sprite
          src={src}
          width={width}
          height={height}
          alt="Bonus"
          fallbackColor={fallbackColor}
        />
      </div>
    );
  }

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
