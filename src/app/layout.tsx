import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeSync } from "@/components/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "TONY STARK OS (TSOS)",
  description: "Your World. Your Intelligence. Your OS. — Browser-based AI productivity desktop.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="overflow-hidden">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
