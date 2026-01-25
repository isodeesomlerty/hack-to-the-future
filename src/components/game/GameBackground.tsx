import { ASSETS } from "@/lib/assets";

interface GameBackgroundProps {
  children: React.ReactNode;
  className?: string;
}

export function GameBackground({ children, className = "" }: GameBackgroundProps) {
  const { src, fallbackColor } = ASSETS.background;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Outer arcade cabinet frame */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, #8B4513 0%, #654321 50%, #3d2914 100%)",
          boxShadow: "inset 0 0 20px rgba(0,0,0,0.5)",
        }}
      />

      {/* Wood grain texture overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `repeating-linear-gradient(
            90deg,
            transparent 0px,
            transparent 2px,
            rgba(0,0,0,0.1) 2px,
            rgba(0,0,0,0.1) 4px
          )`,
        }}
      />

      {/* Pixel border frame - outer */}
      <div
        className="absolute inset-2"
        style={{
          border: "4px solid #fbbf24",
          boxShadow: `
            inset 4px 4px 0 #f59e0b,
            inset -4px -4px 0 #b45309,
            4px 4px 0 #78350f
          `,
        }}
      />

      {/* Inner play area */}
      <div
        className="absolute inset-4 overflow-hidden"
        style={{
          backgroundColor: fallbackColor,
          backgroundImage: src ? `url(${src})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          imageRendering: "pixelated",
          boxShadow: "inset 0 0 30px rgba(0,0,0,0.8)",
        }}
      >
        {/* Darkening overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
        />
        {children}
      </div>

      {/* Corner decorations - top left */}
      <div className="absolute top-1 left-1 w-4 h-4 bg-yellow-500" style={{ boxShadow: "2px 2px 0 #b45309" }} />
      {/* Corner decorations - top right */}
      <div className="absolute top-1 right-1 w-4 h-4 bg-yellow-500" style={{ boxShadow: "-2px 2px 0 #b45309" }} />
      {/* Corner decorations - bottom left */}
      <div className="absolute bottom-1 left-1 w-4 h-4 bg-yellow-500" style={{ boxShadow: "2px -2px 0 #b45309" }} />
      {/* Corner decorations - bottom right */}
      <div className="absolute bottom-1 right-1 w-4 h-4 bg-yellow-500" style={{ boxShadow: "-2px -2px 0 #b45309" }} />
    </div>
  );
}
