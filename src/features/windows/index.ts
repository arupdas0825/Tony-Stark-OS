import type { WindowBounds, WindowSize } from "@/lib/contracts/desktop";

/**
 * Clamps window bounds within the active viewport so windows remain reachable
 * after viewport resize or orientation changes (DESIGN.md Section 4).
 */
export function clampWindowBounds(
  bounds: WindowBounds,
  viewport: WindowSize,
  minSize: WindowSize = { width: 280, height: 220 },
): WindowBounds {
  const safeViewportWidth = Math.max(viewport.width, minSize.width);
  const safeViewportHeight = Math.max(viewport.height, minSize.height);

  const width = Math.min(Math.max(bounds.width, minSize.width), safeViewportWidth);
  const height = Math.min(Math.max(bounds.height, minSize.height), safeViewportHeight);

  const maxX = Math.max(0, safeViewportWidth - width);
  const maxY = Math.max(0, safeViewportHeight - height);

  return {
    x: Math.min(Math.max(bounds.x, 0), maxX),
    y: Math.min(Math.max(bounds.y, 0), maxY),
    width,
    height,
  };
}
