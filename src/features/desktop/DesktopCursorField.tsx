"use client";

import { useEffect, useRef } from "react";

export interface DesktopCursorFieldProps {
  enabled: boolean;
  reducedMotion: boolean;
  theme: "dark" | "light";
}

interface AmbientNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

const GRID_SPACING = 56;
const PARTICLE_COUNT = 26;

export function DesktopCursorField({
  enabled,
  reducedMotion,
  theme,
}: DesktopCursorFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled || reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: AmbientNode[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      x: ((i * 197) % Math.max(width, 400)),
      y: ((i * 131) % Math.max(height, 400)),
      vx: ((i % 3) - 1) * 0.16 + 0.08,
      vy: (((i + 1) % 3) - 1) * 0.14 + 0.06,
      radius: (i % 2) + 1.1,
    }));

    const pointer = {
      x: width / 2,
      y: height / 2,
      smoothX: width / 2,
      smoothY: height / 2,
      activity: 0,
      hasMoved: false,
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.activity = 1;
      pointer.hasMoved = true;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;

    const renderFrame = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate trailing cursor coordinates and calm down when idle
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.14;
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.14;
      pointer.activity *= 0.945;

      const isDark = theme === "dark";
      const accentRgb = isDark ? "56, 189, 248" : "2, 132, 199";
      const activeFactor = pointer.hasMoved ? 0.12 + pointer.activity * 0.88 : 0.08;

      // 1. Soft cursor radial illumination
      if (pointer.hasMoved && activeFactor > 0.04) {
        const glowRadius = 210 + pointer.activity * 60;
        const grad = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          0,
          pointer.smoothX,
          pointer.smoothY,
          glowRadius,
        );
        grad.addColorStop(0, `rgba(${accentRgb}, ${(0.11 * activeFactor).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${accentRgb}, ${(0.04 * activeFactor).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${accentRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(
          pointer.smoothX - glowRadius,
          pointer.smoothY - glowRadius,
          glowRadius * 2,
          glowRadius * 2,
        );
      }

      // 2. Precision grid node illumination near cursor
      const maxInfluenceDist = 195;
      const startX = Math.max(0, Math.floor((pointer.smoothX - maxInfluenceDist) / GRID_SPACING) * GRID_SPACING);
      const endX = Math.min(width, pointer.smoothX + maxInfluenceDist);
      const startY = Math.max(0, Math.floor((pointer.smoothY - maxInfluenceDist) / GRID_SPACING) * GRID_SPACING);
      const endY = Math.min(height, pointer.smoothY + maxInfluenceDist);

      if (pointer.hasMoved && activeFactor > 0.05) {
        for (let gx = startX; gx <= endX; gx += GRID_SPACING) {
          for (let gy = startY; gy <= endY; gy += GRID_SPACING) {
            const dx = gx - pointer.smoothX;
            const dy = gy - pointer.smoothY;
            const dist = Math.hypot(dx, dy);
            if (dist < maxInfluenceDist) {
              const strength = (1 - dist / maxInfluenceDist) * activeFactor;
              ctx.fillStyle = `rgba(${accentRgb}, ${(strength * 0.42).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(gx, gy, 1.1 + strength * 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // 3. Calm ambient floating particles + faint cursor filament lines
      for (const p of particles) {
        p.x += p.vx * (1 + pointer.activity * 0.7);
        p.y += p.vy * (1 + pointer.activity * 0.7);

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const dist = pointer.hasMoved
          ? Math.hypot(p.x - pointer.smoothX, p.y - pointer.smoothY)
          : 9999;
        const nearBoost = dist < 170 ? (1 - dist / 170) * activeFactor : 0;

        ctx.fillStyle = `rgba(${accentRgb}, ${(0.14 + nearBoost * 0.48).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + nearBoost * 0.9, 0, Math.PI * 2);
        ctx.fill();

        if (nearBoost > 0.14) {
          ctx.strokeStyle = `rgba(${accentRgb}, ${(nearBoost * 0.22).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.smoothX, pointer.smoothY);
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [enabled, reducedMotion, theme]);

  if (!enabled || reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2]"
    />
  );
}
