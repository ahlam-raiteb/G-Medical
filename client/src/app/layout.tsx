import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedCare — Gestion de l’équipe médicale",
  description:
    "Gestion sécurisée du stock, des tâches, des shifts et de la communication médicale.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
