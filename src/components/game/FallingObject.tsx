import { Fact, FactColor, FACT_COLOR_VALUES } from "@/types";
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

// Generate glow filter for a given color
function getGlowFilter(hexColor: string, intensity: number = 0.6): string {
  return `drop-shadow(0 0 8px ${hexColor}${Math.round(intensity * 255).toString(16).padStart(2, '0')}) drop-shadow(0 0 16px ${hexColor}${Math.round(intensity * 0.5 * 255).toString(16).padStart(2, '0')})`;
}

export function FallingObject({ x, y, fact, color, isHazard, isBonus }: FallingObjectProps) {
  // Use hazard assets if this is a hazard object
  if (isHazard) {
    const { src, width, height, fallbackColor } = ASSETS.hazard;
    const glowFilter = getGlowFilter("#ef4444", 0.7); // Red glow
    return (
      <div
        className="absolute"
        style={{
          left: x,
          top: y,
          width,
          height,
          filter: glowFilter,
        }}
      >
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
    const glowFilter = getGlowFilter("#22c55e", 0.7); // Green glow
    return (
      <div
        className="absolute"
        style={{
          left: x,
          top: y,
          width,
          height,
          filter: glowFilter,
        }}
      >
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
  // Get matching glow color
  const glowColor = FACT_COLOR_VALUES[color];
  const glowFilter = getGlowFilter(glowColor, 0.6);

  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        width,
        height,
        filter: glowFilter,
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
