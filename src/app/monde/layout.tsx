import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monde",
  description: "Explorez la collection. Naviguez dans l'espace.",
};

export default function MondeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
