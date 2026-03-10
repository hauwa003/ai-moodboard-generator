"use client";

import { Typography } from "@/types/moodboard";

interface Props {
  typography: Typography;
}

export default function TypographyCard({ typography }: Props) {
  return (
    <div className="space-y-4 animate-[slideIn_0.5s_ease-out_forwards]" style={{ opacity: 0 }}>
      <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
        Typography
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-white/5 border border-white/10 p-6 space-y-2">
          <p className="text-xs text-white/40 uppercase tracking-wider">
            Heading
          </p>
          <p className="text-2xl text-white font-semibold">
            {typography.heading}
          </p>
          <p className="text-white/30 text-sm font-mono">
            font-family: &apos;{typography.heading}&apos;
          </p>
        </div>
        <div className="rounded-xl bg-white/5 border border-white/10 p-6 space-y-2">
          <p className="text-xs text-white/40 uppercase tracking-wider">
            Body
          </p>
          <p className="text-lg text-white/80">{typography.body}</p>
          <p className="text-white/30 text-sm font-mono">
            font-family: &apos;{typography.body}&apos;
          </p>
        </div>
        {typography.mono && (
          <div className="rounded-xl bg-white/5 border border-white/10 p-6 space-y-2 sm:col-span-2">
            <p className="text-xs text-white/40 uppercase tracking-wider">
              Mono
            </p>
            <p className="text-base text-white/70 font-mono">
              {typography.mono}
            </p>
            <p className="text-white/30 text-sm font-mono">
              font-family: &apos;{typography.mono}&apos;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
