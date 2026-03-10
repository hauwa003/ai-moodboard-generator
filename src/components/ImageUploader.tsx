"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { validateFile } from "@/lib/validation";

interface Props {
  onUpload: (file: File) => void;
  isProcessing: boolean;
}

export default function ImageUploader({ onUpload, isProcessing }: Props) {
  const [validationError, setValidationError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setValidationError(null);
      const file = acceptedFiles[0];
      if (!file) return;

      const result = validateFile(file);
      if (!result.valid) {
        setValidationError(result.error ?? "Invalid file.");
        return;
      }
      onUpload(file);
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled: isProcessing,
  });

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`
          relative group cursor-pointer rounded-2xl border-2 border-dashed
          transition-all duration-300 ease-out
          ${
            isDragActive
              ? "border-white bg-white/10 scale-[1.02] shadow-[0_0_30px_rgba(255,255,255,0.1)]"
              : "border-white/20 hover:border-white/40 hover:bg-white/5"
          }
          ${isProcessing ? "pointer-events-none opacity-50" : ""}
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center gap-4 p-8 sm:p-16">
          <div
            className={`
              w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center
              transition-transform duration-300
              ${isDragActive ? "scale-110 rotate-3" : "group-hover:scale-105"}
            `}
          >
            <svg
              className="w-8 h-8 text-white/60"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-white/90 font-medium text-lg">
              {isDragActive ? "Drop your image here" : "Drop an image or browse"}
            </p>
            <p className="text-white/40 text-sm mt-1">
              PNG, JPG, WEBP up to 10MB
            </p>
          </div>
        </div>
      </div>

      {validationError && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-center">
          <p className="text-red-400 text-sm">{validationError}</p>
        </div>
      )}
    </div>
  );
}
