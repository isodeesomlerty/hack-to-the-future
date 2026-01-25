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

export type ExplosionVariant = "confetti" | "simple" | "health" | "fire";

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

// Fire colors - red, orange, yellow gradient
const FIRE_COLORS = [
  "#ff0000", // red
  "#ff3300", // red-orange
  "#ff6600", // orange
  "#ff9900", // orange-yellow
  "#ffcc00", // yellow
  "#ffff00", // bright yellow
];

export function Explosion({ x, y, color, variant = "simple", onComplete }: ExplosionProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [screenFlash, setScreenFlash] = useState(false);

  const isConfetti = variant === "confetti";
  const isHealth = variant === "health";
  const isFire = variant === "fire";
  const particleCount = isFire ? 80 : isHealth ? 16 : isConfetti ? 24 : 8;
  const duration = isFire ? 1500 : isHealth ? 150 : isConfetti ? 800 : 400;

  // Initialize particles on mount
  useEffect(() => {
    const initialParticles: Particle[] = [];
    const baseColor = FACT_COLOR_VALUES[color];

    // Trigger screen flash for fire
    if (isFire) {
      setScreenFlash(true);
      setTimeout(() => setScreenFlash(false), 200);
    }

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;

      let speed: number;
      let particleColor: string;
      let size: number;
      let vy: number;

      if (isFire) {
        // Fire particles spread across entire screen
        speed = 8 + Math.random() * 20;
        particleColor = FIRE_COLORS[Math.floor(Math.random() * FIRE_COLORS.length)];
        size = 10 + Math.random() * 30;
        vy = Math.sin(angle) * speed;
      } else if (isHealth) {
        // Health crosses explode outward in a circle (no upward bias)
        speed = 4 + Math.random() * 6;
        particleColor = "#22c55e"; // green-500
        size = 10 + Math.random() * 14;
        vy = Math.sin(angle) * speed; // Pure circular, no upward bias
      } else if (isConfetti) {
        speed = 3 + Math.random() * 5;
        particleColor = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
        size = 6 + Math.random() * 8;
        vy = Math.sin(angle) * speed - 3;
      } else {
        speed = 1.5 + Math.random() * 2;
        particleColor = baseColor;
        size = 3 + Math.random() * 4;
        vy = Math.sin(angle) * speed - 1;
      }

      initialParticles.push({
        id: i,
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy,
        size,
        opacity: 1,
        color: particleColor,
        rotation: Math.random() * 360,
        rotationSpeed: isFire ? (Math.random() - 0.5) * 15 : isHealth ? (Math.random() - 0.5) * 8 : isConfetti ? (Math.random() - 0.5) * 20 : 0,
      });
    }
    setParticles(initialParticles);
  }, [isConfetti, isHealth, isFire, particleCount, color]);

  // Animate particles with delta time
  useEffect(() => {
    if (particles.length === 0) return;

    const startTime = performance.now();
    let lastFrameTime = startTime;
    let animationId: number;

    // Physics constants in pixels per second (scaled for 60fps baseline)
    const gravityPerSecond = {
      fire: 3, // 0.05 * 60
      health: 3, // 0.05 * 60
      confetti: 12, // 0.2 * 60
      simple: 6, // 0.1 * 60
    };

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastFrameTime) / 1000;
      lastFrameTime = currentTime;

      // Cap delta time to prevent huge jumps
      const cappedDelta = Math.min(deltaTime, 0.1);

      const elapsed = currentTime - startTime;
      const progress = elapsed / duration;

      if (progress >= 1) {
        onComplete();
        return;
      }

      setParticles((prev) =>
        prev.map((p) => {
          let gravity: number;
          let airResistance: number;

          if (isFire) {
            gravity = gravityPerSecond.fire;
            airResistance = Math.pow(0.985, cappedDelta * 60); // Frame-rate independent resistance
          } else if (isHealth) {
            gravity = gravityPerSecond.health;
            airResistance = Math.pow(0.96, cappedDelta * 60);
          } else if (isConfetti) {
            gravity = gravityPerSecond.confetti;
            airResistance = Math.pow(0.99, cappedDelta * 60);
          } else {
            gravity = gravityPerSecond.simple;
            airResistance = Math.pow(0.98, cappedDelta * 60);
          }

          // Calculate opacity - health dissolves quickly, fire fades fast, others ease out
          let opacity: number;
          if (isHealth) {
            // Fast dissolve for health crosses
            opacity = Math.max(0, 1 - progress * 2);
          } else if (isFire) {
            opacity = Math.max(0, 1 - progress * 1.5);
          } else {
            opacity = 1 - progress * progress;
          }

          return {
            ...p,
            x: p.x + p.vx * cappedDelta * 60, // Scale velocity by delta time
            y: p.y + p.vy * cappedDelta * 60,
            vy: p.vy + gravity * cappedDelta,
            vx: p.vx * airResistance,
            opacity,
            rotation: p.rotation + p.rotationSpeed * cappedDelta * 60,
            // Shrink health crosses as they dissolve
            size: isHealth ? p.size * (1 - progress * 0.5) : p.size,
          };
        })
      );

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [particles.length, duration, isConfetti, isHealth, isFire, onComplete]);

  // Render a health cross shape
  const renderHealthCross = (p: Particle) => {
    const thickness = Math.max(2, p.size * 0.3);
    return (
      <div
        key={p.id}
        className="absolute pointer-events-none"
        style={{
          left: p.x - p.size / 2,
          top: p.y - p.size / 2,
          width: p.size,
          height: p.size,
          opacity: p.opacity,
          transform: `rotate(${p.rotation}deg)`,
          filter: `drop-shadow(0 0 ${p.size / 2}px ${p.color})`,
        }}
      >
        {/* Horizontal bar */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "50%",
            width: "100%",
            height: thickness,
            marginTop: -thickness / 2,
            backgroundColor: p.color,
            borderRadius: "1px",
          }}
        />
        {/* Vertical bar */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            width: thickness,
            height: "100%",
            marginLeft: -thickness / 2,
            backgroundColor: p.color,
            borderRadius: "1px",
          }}
        />
      </div>
    );
  };

  // Render fire particle
  const renderFireParticle = (p: Particle) => (
    <div
      key={p.id}
      className="absolute"
      style={{
        left: p.x - p.size / 2,
        top: p.y - p.size / 2,
        width: p.size,
        height: p.size,
        backgroundColor: p.color,
        opacity: p.opacity,
        transform: `rotate(${p.rotation}deg)`,
        boxShadow: `0 0 ${p.size}px ${p.color}, 0 0 ${p.size * 2}px ${p.color}`,
        borderRadius: "50%",
        filter: "blur(2px)",
      }}
    />
  );

  return (
    <>
      {/* Screen flash for fire explosion */}
      {isFire && screenFlash && (
        <div
          className="fixed inset-0 pointer-events-none z-50"
          style={{
            backgroundColor: "rgba(255, 100, 0, 0.6)",
          }}
        />
      )}
      <div
        className="absolute pointer-events-none"
        style={{
          left: x,
          top: y,
          zIndex: isFire ? 40 : undefined,
        }}
      >
        {particles.map((p) =>
          isFire ? (
            renderFireParticle(p)
          ) : isHealth ? (
            renderHealthCross(p)
          ) : (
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
          )
        )}
      </div>
    </>
  );
}
