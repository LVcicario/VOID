import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monde ARCANE",
  description:
    "Explorez la collection ARCANE. Naviguez dans un monde de verre brise. Decouvrez des pieces uniques.",
  openGraph: {
    title: "VOID — Monde ARCANE",
    description: "Le verre se souvient de tout.",
  },
};

export default function MondeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
