import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeLens — AI Code Reviewer",
  description: "Pega tu código y recibe una revisión completa: calidad, bugs, seguridad, rendimiento y versión refactorizada. Powered by Groq AI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
