"use client";

import { useState } from "react";

interface Props {
  colors: string[];
}

const ROLES = [
  "Primary",
  "Secondary",
  "Accent",
  "Background",
  "Surface",
  "Text",
  "Muted",
  "Border",
];

export default function ColorPalette({ colors }: Props) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyColor = async (hex: string, index: number) => {
    await navigator.clipboard.writeText(hex);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
        Color Palette
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {colors.map((hex, i) => (
          <button
            key={i}
            onClick={() => copyColor(hex, i)}
            className="group relative flex flex-col items-center gap-2 transition-transform duration-200 hover:scale-105"
            style={
              {
                animationDelay: `${i * 100}ms`,
                animation: "fadeInUp 0.5s ease-out forwards",
                opacity: 0,
              } as React.CSSProperties
            }
          >
            <div
              className="w-full aspect-square rounded-xl shadow-lg ring-1 ring-white/10"
              style={{ backgroundColor: hex }}
            />
            <div className="text-center">
              <p className="text-xs font-mono text-white/70 group-hover:text-white transition-colors">
                {copiedIndex === i ? "Copied!" : hex.toUpperCase()}
              </p>
              <p className="text-[10px] text-white/30">{ROLES[i] || ""}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
