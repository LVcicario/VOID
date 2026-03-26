import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

// TODO: Add serif display ultra-condensed font (localFont)
// For now, display headings use system serif fallback via CSS

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-void-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VOID",
    template: "%s | VOID",
  },
  description:
    "Un portail. Pas un site. VOID redefines what it means to buy clothing online.",
  keywords: ["fashion", "immersive", "3D", "clothing", "future"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${monoFont.variable} h-full`}
      data-collection="arcane"
    >
      <body className="min-h-full bg-black text-[#f5f0eb]">{children}</body>
    </html>
  );
}
