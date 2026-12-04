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
  const [prompt, setPrompt] = useState("Inspect layout, visual geometry, and text clarity");

  const handleFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result ?? ""));
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) return;
    addVisionAnalysis({
      fileName,
      dataUrl: previewUrl,
      prompt: prompt.trim() || "Describe image",
      isDemo: true,
      response:
        "[Provider Unconfigured — Local Preview Only] Multimodal AI vision analysis requires GEMINI_API_KEY or OPENAI_API_KEY configured on the server in Phase 2/4. Image preview and local history remain functional.",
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
          <StatusBadge tone="warn" label="AI Image Analysis Requires Provider Connection" />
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
            placeholder="Ask STARK Vision about this image..."
            className="flex-1 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-xs"
          />
          <Button type="submit" size="sm" variant="primary">
            <Send className="h-3.5 w-3.5" />
            Record Analysis Request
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
              Upload an image and submit a prompt to inspect the analysis workflow.
            </p>
          ) : (
            visionHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-xs"
              >
                <p className="font-semibold">{item.fileName}</p>
                <p className="mt-1 text-[var(--tsos-accent)]">Prompt: {item.prompt}</p>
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
