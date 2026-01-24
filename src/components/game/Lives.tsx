import { Sprite } from "./Sprite";
import { ASSETS, GAME_CONFIG } from "@/lib/assets";

interface LivesProps {
  current: number;
  max?: number;
}

export function Lives({ current, max = GAME_CONFIG.initialLives }: LivesProps) {
  const { heart, heartEmpty, heartWidth, heartHeight } = ASSETS.ui;
  const hasCustomSprites = heart && heartEmpty;

  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => {
        const isFilled = i < current;

        if (hasCustomSprites) {
          return (
            <Sprite
              key={i}
              src={isFilled ? heart : heartEmpty}
              width={heartWidth}
              height={heartHeight}
              alt={isFilled ? "Life" : "Empty life"}
            />
          );
        }

        // Fallback to emoji
        return (
          <span key={i} className="text-2xl">
            {isFilled ? "\u2764\uFE0F" : "\u{1F5A4}"}
          </span>
        );
      })}
    </div>
  );
}
