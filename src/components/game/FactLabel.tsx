import { Sprite } from "./Sprite";
import { Fact } from "@/types";

interface FactLabelProps {
  fact: Fact;
  className?: string;
  maxWidth?: number;
  style?: React.CSSProperties;
}

export function FactLabel({ fact, className = "", maxWidth, style }: FactLabelProps) {
  // If fact has a custom sprite, use it
  if (fact.sprite) {
    return (
      <Sprite
        src={fact.sprite}
        width={maxWidth || 200}
        height={24}
        alt={fact.text}
        className={className}
      />
    );
  }

  // Otherwise render as text
  return (
    <span
      className={`text-sm font-medium ${className}`}
      style={{ ...(maxWidth ? { maxWidth, display: "inline-block" } : {}), ...style }}
    >
      {fact.text}
    </span>
  );
}
