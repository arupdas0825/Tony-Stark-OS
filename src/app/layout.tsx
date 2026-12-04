import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";
import { ThemeSync } from "@/components/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "TONY STARK OS (TSOS)",
  description: "Your World. Your Intelligence. Your OS. — Browser-based AI productivity desktop.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/tsos-icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TONY STARK OS",
  },
};

export const viewport: Viewport = {
  themeColor: "#38bdf8",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="overflow-hidden">
        <PwaRegistrar />
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
