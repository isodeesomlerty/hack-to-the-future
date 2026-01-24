"use client";

import { useEffect, useState } from "react";
import { FactColor, FACT_COLOR_VALUES } from "@/types";

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
}

export type ExplosionVariant = "confetti" | "simple";

interface ExplosionProps {
  x: number;
  y: number;
  color: FactColor;
  variant?: ExplosionVariant;
  onComplete: () => void;
}

// Confetti colors - festive multi-color
const CONFETTI_COLORS = [
  "#ff6b6b", // red
  "#ffd93d", // yellow
  "#6bcb77", // green
  "#4d96ff", // blue
  "#ff6fff", // pink
  "#fff", // white
];

export function Explosion({ x, y, color, variant = "simple", onComplete }: ExplosionProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  const isConfetti = variant === "confetti";
  const particleCount = isConfetti ? 24 : 8;
  const duration = isConfetti ? 800 : 400;

  // Initialize particles on mount
  useEffect(() => {
    const initialParticles: Particle[] = [];
    const baseColor = FACT_COLOR_VALUES[color];

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const speed = isConfetti
        ? 3 + Math.random() * 5
        : 1.5 + Math.random() * 2;

      const particleColor = isConfetti
        ? CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]
        : baseColor;

      initialParticles.push({
        id: i,
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isConfetti ? 3 : 1), // Initial upward boost
        size: isConfetti ? 6 + Math.random() * 8 : 3 + Math.random() * 4,
        opacity: 1,
        color: particleColor,
        rotation: Math.random() * 360,
        rotationSpeed: isConfetti ? (Math.random() - 0.5) * 20 : 0,
      });
    }
    setParticles(initialParticles);
  }, [isConfetti, particleCount, color]);

  // Animate particles
  useEffect(() => {
    if (particles.length === 0) return;

    const startTime = Date.now();
    let animationId: number;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;

      if (progress >= 1) {
        onComplete();
        return;
      }

      setParticles((prev) =>
        prev.map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + (isConfetti ? 0.2 : 0.1), // gravity
          vx: p.vx * (isConfetti ? 0.99 : 0.98), // air resistance
          opacity: 1 - progress * progress, // ease out
          rotation: p.rotation + p.rotationSpeed,
        }))
      );

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [particles.length, duration, isConfetti, onComplete]);

  return (
    <div
      className="absolute pointer-events-none"
      style={{ left: x, top: y }}
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute pixelated"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: isConfetti ? p.size * 0.6 : p.size, // Confetti is rectangular
            backgroundColor: p.color,
            opacity: p.opacity,
            transform: `rotate(${p.rotation}deg)`,
            boxShadow: isConfetti
              ? `0 0 ${p.size / 2}px ${p.color}`
              : `0 0 ${p.size}px ${p.color}`,
            borderRadius: isConfetti ? "1px" : "0",
          }}
        />
      ))}
    </div>
  );
}
