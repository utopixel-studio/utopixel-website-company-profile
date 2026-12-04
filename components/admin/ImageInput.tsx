"use client";

import React, { useRef, useState } from "react";
import { Image as ImageIcon, Link2, Loader2, Sparkles, Upload, X } from "lucide-react";
import { MediaImage } from "@/components/MediaImage";

interface ImageInputProps {
  label?: string;
  value: string;
  onChange: (nextValue: string) => void;
}

async function compressFileToDataUrl(file: File): Promise<string> {
  const rawUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not decode image"));
      img.src = rawUrl;
    });

    const maxWidth = 1280;
    const scale = image.width > maxWidth ? maxWidth / image.width : 1;
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable");
    }
    ctx.drawImage(image, 0, 0, width, height);

    const webp = canvas.toDataURL("image/webp", 0.82);
    if (webp.startsWith("data:image/webp")) {
      return webp;
    }
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
}

export function ImageInput({
  label = "Cover Image",
  value,
  onChange,
}: ImageInputProps) {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const base64InputRef = useRef<HTMLInputElement>(null);
  const [busyMode, setBusyMode] = useState<"upload" | "base64" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleServerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setBusyMode("upload");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Network error during upload.");
    } finally {
      setBusyMode(null);
    }
  }

  async function handleBase64Compress(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setBusyMode("base64");
    try {
      const dataUrl = await compressFileToDataUrl(file);
      onChange(dataUrl);
    } catch {
      setError("Failed to compress image to Base64.");
    } finally {
      setBusyMode(null);
    }
  }

  const isDataUri = value.startsWith("data:image/");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-xs font-mono text-warm-stone hover:text-charcoal-ink cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* URL Input */}
      <div className="flex items-center border border-sandstone-line bg-paper-sand/40 focus-within:bg-pure-white focus-within:border-bauhaus-cobalt">
        <span className="pl-3 text-warm-stone">
          <Link2 className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={isDataUri ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            isDataUri
              ? "Inline compressed Base64 image active (clear to switch to URL)"
              : "https://... or /images/project-kinetik.svg"
          }
          className="w-full px-3 py-2.5 text-sm bg-transparent text-charcoal-ink focus:outline-none"
        />
      </div>

      {/* Upload / Base64 Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleServerUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={busyMode !== null}
          onClick={() => uploadInputRef.current?.click()}
          className="inline-flex items-center gap-2 border border-sandstone-line bg-pure-white hover:border-bauhaus-cobalt px-3.5 py-2 text-xs font-medium text-charcoal-ink transition-colors disabled:opacity-50 cursor-pointer"
        >
          {busyMode === "upload" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-bauhaus-cobalt" />
          ) : (
            <Upload className="w-3.5 h-3.5 text-bauhaus-cobalt" />
          )}
          <span>Upload to Server</span>
        </button>

        <input
          ref={base64InputRef}
          type="file"
          accept="image/*"
          onChange={handleBase64Compress}
          className="hidden"
        />
        <button
          type="button"
          disabled={busyMode !== null}
          onClick={() => base64InputRef.current?.click()}
          className="inline-flex items-center gap-2 border border-sandstone-line bg-pure-white hover:border-charcoal-ink px-3.5 py-2 text-xs font-medium text-charcoal-ink transition-colors disabled:opacity-50 cursor-pointer"
        >
          {busyMode === "base64" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-bauhaus-cobalt" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-warm-stone" />
          )}
          <span>Embed Compressed Base64</span>
        </button>

        {isDataUri && (
          <span className="font-mono text-[11px] text-bauhaus-cobalt bg-paper-sand px-2 py-1 border border-sandstone-line">
            Base64 ({Math.round(value.length / 1024)} KB)
          </span>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
          {error}
        </p>
      )}

      {/* Preview */}
      <div className="border border-sandstone-line bg-paper-sand/50 p-2">
        {value ? (
          <div className="aspect-[16/9] max-h-48 w-full overflow-hidden bg-pure-white">
            <MediaImage
              src={value}
              alt="Cover preview"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="h-28 flex items-center justify-center gap-2 text-xs font-mono text-warm-stone">
            <ImageIcon className="w-4 h-4" />
            <span>No cover image selected</span>
          </div>
        )}
      </div>
    </div>
  );
}
