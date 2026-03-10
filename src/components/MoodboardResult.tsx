"use client";

import { Moodboard } from "@/types/moodboard";
import ColorPalette from "./ColorPalette";
import TypographyCard from "./TypographyCard";
import StyleDescription from "./StyleDescription";
import InspirationGrid from "./InspirationGrid";
import ExportButton from "./ExportButton";

interface Props {
  moodboard: Moodboard;
}

export default function MoodboardResult({ moodboard }: Props) {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header with export */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Your Moodboard</h2>
          <p className="text-white/40 text-sm mt-1">
            Generated from your reference image
          </p>
        </div>
        <ExportButton targetId="moodboard-export" />
      </div>

      {/* Exportable area */}
      <div id="moodboard-export" className="space-y-8 p-6 rounded-2xl">
        {/* Reference image */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
            Reference
          </h3>
          <div className="rounded-xl overflow-hidden border border-white/10 max-w-md">
            <img
              src={moodboard.imageUrl}
              alt="Reference"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>

        <StyleDescription description={moodboard.styleDescription} />
        <ColorPalette colors={moodboard.palette.map((p) => p.hex)} />
        <TypographyCard typography={moodboard.typography} />
        <InspirationGrid inspirations={moodboard.inspirations} />
      </div>
    </div>
  );
}
