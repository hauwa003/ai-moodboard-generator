"use client";

import { useState } from "react";

interface Props {
  targetId: string;
}

export default function ExportButton({ targetId }: Props) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportAs = async (format: "png" | "pdf") => {
    setExporting(true);
    setError(null);
    try {
      const element = document.getElementById(targetId);
      if (!element) {
        setError("Export target not found.");
        return;
      }

      // Force animated elements to be visible for capture
      const styled = element.querySelectorAll<HTMLElement>("[style]");
      const saved = new Map<HTMLElement, string>();
      styled.forEach((el) => {
        const s = el.style;
        if (s.opacity === "0" || s.animation) {
          saved.set(el, el.getAttribute("style") || "");
          s.opacity = "1";
          s.animation = "none";
        }
      });

      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(element, {
        backgroundColor: "#0F0F10",
        pixelRatio: 2,
      });

      // Restore styles
      saved.forEach((original, el) => {
        el.setAttribute("style", original);
      });

      if (format === "png") {
        const link = document.createElement("a");
        link.download = "moodboard.png";
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Decode the PNG to get dimensions for PDF
        const img = new Image();
        img.src = dataUrl;
        await new Promise((resolve) => {
          img.onload = resolve;
        });

        const { jsPDF } = await import("jspdf");
        const pdf = new jsPDF({
          orientation: img.width > img.height ? "landscape" : "portrait",
          unit: "px",
          format: [img.width, img.height],
        });
        pdf.addImage(dataUrl, "PNG", 0, 0, img.width, img.height);
        pdf.save("moodboard.pdf");
      }
    } catch (err) {
      console.error("Export failed:", err);
      setError(
        `Export failed: ${err instanceof Error ? err.message : "Unknown error."}`
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
        <button
          onClick={() => exportAs("png")}
          disabled={exporting}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white text-black font-medium text-sm hover:bg-white/90 transition-colors disabled:opacity-50"
        >
          {exporting ? "Exporting..." : "Export PNG"}
        </button>
        <button
          onClick={() => exportAs("pdf")}
          disabled={exporting}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 text-white font-medium text-sm border border-white/20 hover:bg-white/15 transition-colors disabled:opacity-50"
        >
          Export PDF
        </button>
      </div>
      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  );
}
