import { ASSETS } from "@/lib/assets";

interface GameBackgroundProps {
  children: React.ReactNode;
  className?: string;
}

export function GameBackground({ children, className = "" }: GameBackgroundProps) {
  const { src, fallbackColor } = ASSETS.background;

  // If we have a background image, use it
  if (src) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{
          backgroundImage: `url(${src})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          imageRendering: "pixelated",
        }}
      >
        {children}
      </div>
    );
  }

  // Fallback to solid color
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: fallbackColor }}
    >
      {children}
    </div>
  );
}
