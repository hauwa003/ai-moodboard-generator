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
      if (!element) return;

      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(element, {
        backgroundColor: "#0F0F10",
        scale: 2,
      });

      if (format === "png") {
        const link = document.createElement("a");
        link.download = "moodboard.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
      } else {
        const { jsPDF } = await import("jspdf");
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF({
          orientation: canvas.width > canvas.height ? "landscape" : "portrait",
          unit: "px",
          format: [canvas.width, canvas.height],
        });
        pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
        pdf.save("moodboard.pdf");
      }
    } catch (err) {
      console.error("Export failed:", err);
      setError("Export failed. Please try again.");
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
