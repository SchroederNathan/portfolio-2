import { cn } from "@/lib/utils";
import React from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  blurStrength?: number;
  rotation?: number;
  yOffset?: number;
  duration?: number;
  delay?: number;
}

export const Reveal = ({
  children,
  className,
  blurStrength = 4,
  rotation = 3,
  yOffset = 40,
  duration = 0.8,
  delay = 0,
}: RevealProps) => {
  const style = {
    "--reveal-y": `${yOffset}px`,
    "--reveal-rotate": `${rotation}deg`,
    "--reveal-duration": `${duration}s`,
    "--reveal-delay": `${delay}s`,
    ...(blurStrength > 0 ? { "--reveal-blur": `${blurStrength}px` } : {}),
  } as React.CSSProperties;

  return (
    <div
      className={cn(
        blurStrength > 0 ? "reveal" : "reveal-composited",
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
};

export default Reveal;
