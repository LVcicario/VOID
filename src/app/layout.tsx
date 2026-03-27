import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import { AccessibilityProvider } from "@/components/providers/AccessibilityProvider";
import "./globals.css";

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-void-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VOID — Le Portail du Vetement du Futur",
    template: "%s | VOID",
  },
  description:
    "Un portail. Pas un site. VOID redefines what it means to buy clothing online. Explorez des mondes immersifs, decouvrez des pieces uniques.",
  keywords: [
    "fashion",
    "immersive",
    "3D",
    "clothing",
    "future",
    "mode",
    "vetements",
    "WebGPU",
  ],
  openGraph: {
    title: "VOID — Le Portail du Vetement du Futur",
    description:
      "Explorez des mondes immersifs. Decouvrez des pieces uniques. Achetez dans le vide.",
    type: "website",
    locale: "fr_FR",
    siteName: "VOID",
  },
  twitter: {
    card: "summary_large_image",
    title: "VOID — Le Portail du Vetement du Futur",
    description: "Un portail. Pas un site.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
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
      <body className="min-h-full bg-black text-[#f5f0eb]">
        <AccessibilityProvider>
          {/* Skip to content — a11y */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-black focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-[var(--void-color-accent)]"
          >
            Aller au contenu
          </a>
          <div id="main-content">{children}</div>
        </AccessibilityProvider>
      </body>
    </html>
  );
}
