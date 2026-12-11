"use client";

import { useRef, useState } from "react";
import { Eye, ImagePlus, Send, Sparkles } from "lucide-react";
import { Button, StatusBadge } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";

export function StarkVisionApp() {
  const visionHistory = useWorkspaceDataStore((s) => s.visionHistory);
  const addVisionAnalysis = useWorkspaceDataStore((s) => s.addVisionAnalysis);
  const vfsNodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const inputRef = useRef<HTMLInputElement>(null);

  const sampleImage = vfsNodes.find((n) => n.id === "vfs-img-arc");
  const [previewUrl, setPreviewUrl] = useState<string>(sampleImage?.dataUrl ?? "");
  const [fileName, setFileName] = useState<string>(sampleImage?.name ?? "No image loaded");
  const [prompt, setPrompt] = useState("");
  const image = useRef<HTMLImageElement>(null);
  const [decoded, setDecoded] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDecoded(false);
      setPreviewUrl(String(reader.result ?? ""));
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const width = image.current?.naturalWidth;
    const height = image.current?.naturalHeight;
    if (!width || !height) return;
    const orientation = width === height ? "Square" : width > height ? "Landscape" : "Portrait";
    addVisionAnalysis({
      fileName,
      dataUrl: previewUrl,
      prompt: prompt.trim() || "Image dimensions",
      isDemo: false,
      response: `${width} × ${height} px · ${orientation} · ${(width * height / 1_000_000).toFixed(2)} MP`,
    });
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[var(--tsos-accent)]" />
            <h2 className="text-sm font-semibold">STARK Vision Workspace</h2>
          </div>
          <StatusBadge tone="neutral" label="On-device inspection" />
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files[0]);
          }}
          className="flex min-h-[240px] flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--tsos-border-strong)] bg-[var(--tsos-bg-secondary)]/60 p-4"
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={image}
              onLoad={() => setDecoded(true)}
              onError={() => setDecoded(false)}
              src={previewUrl}
              alt={fileName}
              className="max-h-72 rounded-xl border border-[var(--tsos-border)] object-contain shadow-lg"
            />
          ) : (
            <p className="text-xs text-[var(--tsos-text-secondary)]">
              Drag and drop an image or screenshot here
            </p>
          )}
          <div className="mt-3 flex items-center gap-3">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" />
              Upload Image / Screenshot
            </Button>
            <span className="text-xs text-[var(--tsos-text-secondary)]">{fileName}</span>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="mt-3 flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Inspection note" placeholder="Add an inspection note (optional)"
            className="flex-1 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-xs"
          />
          <Button disabled={!decoded} type="submit" size="sm" variant="primary">
            <Send className="h-3.5 w-3.5" />
            Inspect image
          </Button>
        </form>
      </div>

      <aside className="flex w-full shrink-0 flex-col border-t border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-4 lg:w-80 lg:border-l lg:border-t-0">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--tsos-gold)]" />
          Analysis History
        </h3>
        <div className="flex-1 space-y-3 overflow-y-auto">
          {visionHistory.length === 0 ? (
            <p className="text-xs text-[var(--tsos-text-secondary)]">
              Inspect an image to save its dimensions and your notes here.
            </p>
          ) : (
            visionHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-xs"
              >
                <p className="font-semibold">{item.fileName}</p>
                <p className="mt-1 text-[var(--tsos-accent)]">{item.prompt}</p>
                <p className="mt-1.5 text-[11px] text-[var(--tsos-text-secondary)]">
                  {item.response}
                </p>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
