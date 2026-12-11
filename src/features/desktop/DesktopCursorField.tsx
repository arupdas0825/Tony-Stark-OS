"use client";

import { useEffect, useRef } from "react";

export function DesktopCursorField({ enabled, reducedMotion }: {
  enabled: boolean;
  reducedMotion: boolean;
}) {
  const light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = light.current;
    if (!node || !enabled || reducedMotion) return;
    const media = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let x = 0;
    let y = 0;
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      node.style.opacity = "0";
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.transform = `translate3d(${x - 180}px, ${y - 180}px, 0)`;
        node.style.opacity = "1";
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    document.addEventListener("visibilitychange", hide);
    media.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("visibilitychange", hide);
      media.removeEventListener("change", hide);
    };
  }, [enabled, reducedMotion]);
  return enabled && !reducedMotion ? <div ref={light} className="workspace-pointer" aria-hidden="true" /> : null;
}
