"use client";

import { useEffect } from "react";

/**
 * Registers the safe static-only TSOS Service Worker in production browser
 * environments (skipped inside Electron desktop wrappers or unsupported browsers).
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;
    if ((window as unknown as { tsosDesktop?: { isDesktop?: boolean } }).tsosDesktop?.isDesktop) {
      return;
    }

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Service worker registration failure should never block desktop startup.
    });
  }, []);

  return null;
}
