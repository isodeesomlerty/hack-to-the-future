import { Sprite } from "./Sprite";
import { ASSETS } from "@/lib/assets";

interface PlayerProps {
  x: number;
}

export function Player({ x }: PlayerProps) {
  const { idle, width, height, fallbackColor } = ASSETS.player;

  return (
    <div
      className="absolute bottom-4"
      style={{
        left: x,
        width,
        height,
      }}
    >
      <Sprite
        src={idle}
        width={width}
        height={height}
        alt="Player"
        fallbackColor={fallbackColor}
      />
    </div>
  );
}
