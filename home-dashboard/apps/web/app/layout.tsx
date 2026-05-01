import type { Metadata, Viewport } from "next";
import { themeForLocation } from "@/lib/theme";
import { config } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: "Polymorphic Stardust",
  description: "Home dashboard",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)",  color: "#1a1a1a" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = themeForLocation(new Date(), config.home.lat, config.home.lng);
  return (
    <html lang="en" data-theme={theme} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
