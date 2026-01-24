import Image from "next/image";

interface SpriteProps {
  src: string;
  width: number;
  height: number;
  alt?: string;
  className?: string;
  fallbackColor?: string; // Color to show if image not found
}

export function Sprite({
  src,
  width,
  height,
  alt = "",
  className = "",
  fallbackColor,
}: SpriteProps) {
  // If no src provided, show fallback color block
  if (!src || src === "") {
    return (
      <div
        className={className}
        style={{
          width,
          height,
          backgroundColor: fallbackColor || "#888",
        }}
      />
    );
  }

  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      className={`pixelated ${className}`}
      draggable={false}
      priority
    />
  );
}
