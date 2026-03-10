"use client";

import { useState } from "react";
import ImageUploader from "@/components/ImageUploader";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MoodboardResult from "@/components/MoodboardResult";
import { Moodboard, PaletteColor } from "@/types/moodboard";
import { extractColors } from "@/lib/colors";
import { COLOR_ROLES } from "@/lib/constants";

export default function Home() {
  const [moodboard, setMoodboard] = useState<Moodboard | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    setNotice(null);
    setMoodboard(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        let message = "Generation failed";
        try {
          const data = await response.json();
          if (typeof data?.error === "string") message = data.error;
        } catch {
          // response wasn't JSON
        }
        throw new Error(message);
      }

      const result = await response.json();

      // Extract colors client-side
      const imageUrl = URL.createObjectURL(file);
      const colors = await extractColors(imageUrl, 6);
      URL.revokeObjectURL(imageUrl);

      const palette: PaletteColor[] = colors.map((hex, i) => ({
        hex,
        role: COLOR_ROLES[i] || "Accent",
      }));

      if (result.notice) setNotice(result.notice);
      setMoodboard({ ...result, palette });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : "Something went wrong.";
      setError(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setMoodboard(null);
    setError(null);
    setNotice(null);
  };

  return (
    <main className="min-h-screen bg-[#0F0F10]">
      {isProcessing && <ProcessingOverlay />}

      <div className="max-w-5xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/50 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            AI-Powered
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight">
            Moodboard
            <span className="text-white/30"> Generator</span>
          </h1>
          <p className="text-white/40 text-lg mt-4 max-w-xl mx-auto">
            Upload a visual reference and get an instant moodboard with colors,
            typography, and style direction.
          </p>
        </header>

        {/* Upload or Result */}
        {!moodboard ? (
          <div className="max-w-xl mx-auto space-y-4">
            <ImageUploader
              onUpload={handleUpload}
              isProcessing={isProcessing}
            />
            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-center">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {notice && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 px-4 py-3 text-center">
                <p className="text-amber-400 text-sm">{notice}</p>
              </div>
            )}
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                />
              </svg>
              New moodboard
            </button>
            <MoodboardResult moodboard={moodboard} />
          </div>
        )}
      </div>
    </main>
  );
}
