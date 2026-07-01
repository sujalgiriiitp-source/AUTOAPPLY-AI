import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoApply AI — Universal AI Application Agent",
  description:
    "Paste any form link. Let AI handle the application. India's first Universal AI Agent for scholarships, admissions, and government forms.",
  keywords: [
    "AutoApply AI",
    "scholarship",
    "form filler",
    "AI agent",
    "NSP",
    "Indian students",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#080F1A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
