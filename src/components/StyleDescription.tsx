"use client";

interface Props {
  description: string;
}

export default function StyleDescription({ description }: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
        Style Analysis
      </h3>
      <div className="rounded-xl bg-white/5 border border-white/10 p-6">
        <p className="text-white/80 text-lg leading-relaxed italic">
          &ldquo;{description}&rdquo;
        </p>
      </div>
    </div>
  );
}
