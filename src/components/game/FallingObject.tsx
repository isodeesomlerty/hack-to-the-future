import { Fact, FactColor, FACT_COLOR_VALUES } from "@/types";
import { FactLabel } from "./FactLabel";
import { ASSETS } from "@/lib/assets";

interface FallingObjectProps {
  x: number;
  y: number;
  fact: Fact;
  color: FactColor;
}

export function FallingObject({ x, y, fact, color }: FallingObjectProps) {
  const config = ASSETS.objects.block;
  const backgroundColor = FACT_COLOR_VALUES[color];

  return (
    <div
      className="absolute flex items-center justify-center text-center px-2 rounded border-2 border-white/30"
      style={{
        left: x,
        top: y,
        minWidth: config.width,
        height: config.height,
        backgroundColor,
      }}
    >
      <FactLabel fact={fact} className="text-white text-xs leading-tight drop-shadow-md" />
    </div>
  );
}
