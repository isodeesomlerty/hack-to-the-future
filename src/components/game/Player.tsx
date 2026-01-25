"use client";

import { useEffect, useState } from "react";
import { Sprite } from "./Sprite";
import { ASSETS } from "@/lib/assets";

interface PlayerProps {
  x: number;
  y?: number; // Optional y position for easter egg mode
  isHit?: boolean;
}

const FLASH_DURATION = 600;
const FLASH_INTERVAL = 80;

export function Player({ x, y, isHit = false }: PlayerProps) {
  const { idle, width, height, fallbackColor } = ASSETS.player;
  const [visible, setVisible] = useState(true);
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (!isHit) return;

    setIsFlashing(true);
    const startTime = Date.now();
    let intervalId: NodeJS.Timeout;

    intervalId = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= FLASH_DURATION) {
        setVisible(true);
        setIsFlashing(false);
        clearInterval(intervalId);
        return;
      }
      setVisible((v) => !v);
    }, FLASH_INTERVAL);

    return () => {
      clearInterval(intervalId);
      setVisible(true);
      setIsFlashing(false);
    };
  }, [isHit]);

  // Subtle golden-white glow effect
  const glowFilter = "drop-shadow(0 0 8px rgba(255, 223, 150, 0.6)) drop-shadow(0 0 16px rgba(255, 200, 100, 0.3))";
  const flashFilter = "brightness(1.5) saturate(0.5)";

  return (
    <div
      className={y === undefined ? "absolute bottom-4" : "absolute"}
      style={{
        left: x,
        top: y,
        width,
        height,
        opacity: visible ? 1 : 0.2,
        filter: isFlashing ? flashFilter : glowFilter,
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
