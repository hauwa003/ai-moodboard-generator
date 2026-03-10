"use client";

import { useEffect, useState } from "react";

const STEPS = [
  "Analyzing image...",
  "Extracting colors...",
  "Generating style analysis...",
  "Finding typography pairings...",
  "Curating inspirations...",
  "Building moodboard...",
];

export default function ProcessingOverlay() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => (s < STEPS.length - 1 ? s + 1 : s));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6 px-6 max-w-sm w-full">
        {/* Scanning animation */}
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 rounded-2xl border-2 border-white/20" />
          <div className="absolute inset-0 rounded-2xl border-t-2 border-white animate-spin" />
          <div className="absolute inset-2 rounded-xl bg-white/5 animate-pulse" />
        </div>

        <div className="text-center w-full">
          <p className="text-white font-medium text-lg animate-pulse">
            {STEPS[step]}
          </p>

          {/* Progress bar */}
          <div className="mt-4 w-full h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex gap-1.5 justify-center mt-4">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i <= step ? "w-6 bg-white" : "w-2 bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
