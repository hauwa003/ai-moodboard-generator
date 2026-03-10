"use client";

import { useState } from "react";
import { Inspiration } from "@/types/moodboard";

interface Props {
  inspirations: Inspiration[];
}

const PLACEHOLDER_GRADIENTS = [
  "from-purple-500/20 to-blue-500/20",
  "from-rose-500/20 to-orange-500/20",
  "from-emerald-500/20 to-teal-500/20",
  "from-amber-500/20 to-yellow-500/20",
];

// Unsplash source was deprecated — use picsum with seed for consistent images
function inspirationImageUrl(category: string, index: number): string {
  // Use category + index as a seed so each card gets a unique but stable image
  const seed = `${category}-${index}`.replace(/\s+/g, "-").toLowerCase();
  return `https://picsum.photos/seed/${seed}/600/450`;
}

function InspirationCard({
  item,
  index,
}: {
  item: Inspiration;
  index: number;
}) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imageUrl = item.url || inspirationImageUrl(item.category, index);

  return (
    <div
      className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 transition-transform duration-300 hover:scale-[1.03] animate-[fadeInUp_0.5s_ease-out_forwards]"
      style={{ animationDelay: `${index * 150}ms`, opacity: 0 }}
    >
      {/* Fallback gradient always present */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${PLACEHOLDER_GRADIENTS[index % PLACEHOLDER_GRADIENTS.length]}`}
      />

      {/* Real image */}
      {!imgError && (
        <img
          src={imageUrl}
          alt={item.alt}
          crossOrigin="anonymous"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Loading shimmer */}
      {!imgLoaded && !imgError && (
        <div className="absolute inset-0 bg-white/5 animate-pulse" />
      )}

      {/* Label overlay */}
      <div className="absolute inset-0 flex items-end p-3 bg-gradient-to-t from-black/50 to-transparent">
        <div>
          <span className="inline-block px-2 py-0.5 rounded-md bg-white/10 text-[10px] text-white/60 font-medium uppercase tracking-wider backdrop-blur-sm">
            {item.category}
          </span>
          <p className="text-white/80 text-xs mt-1">{item.alt}</p>
        </div>
      </div>
    </div>
  );
}

export default function InspirationGrid({ inspirations }: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
        Inspiration
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {inspirations.map((item, i) => (
          <InspirationCard key={i} item={item} index={i} />
        ))}
      </div>
    </div>
  );
}
