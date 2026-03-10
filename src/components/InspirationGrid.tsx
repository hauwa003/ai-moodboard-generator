"use client";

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

export default function InspirationGrid({ inspirations }: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
        Inspiration
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {inspirations.map((item, i) => (
          <div
            key={i}
            className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 transition-transform duration-300 hover:scale-[1.03]"
            style={{
              animationDelay: `${i * 150}ms`,
              animation: "fadeInUp 0.5s ease-out forwards",
              opacity: 0,
            }}
          >
            <div
              className={`absolute inset-0 bg-gradient-to-br ${PLACEHOLDER_GRADIENTS[i % PLACEHOLDER_GRADIENTS.length]}`}
            />
            <div className="absolute inset-0 flex items-end p-3">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-md bg-white/10 text-[10px] text-white/60 font-medium uppercase tracking-wider">
                  {item.category}
                </span>
                <p className="text-white/80 text-xs mt-1">{item.alt}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
