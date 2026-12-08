import type { Metadata } from "next";
import "./globals.css";
import { Bricolage_Grotesque, DM_Mono, Inter } from "next/font/google";
import { ImmersiveShell } from "@/components/ImmersiveShell";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PomodoroProvider } from "@/components/PomodoroProvider";
import { FocusAudioControls } from "@/components/FocusAudioControls";

export const metadata: Metadata = {
  title: "Menta Prépa | Stratégie mentale du travail étudiant",
  description:
    "Menta Prépa transforme les emplois du temps en systèmes de travail clairs, disciplinés et intelligents pour les étudiants ambitieux.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${display.variable} ${inter.variable} ${mono.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
      </head>
      <body>
        <PomodoroProvider>
          <Navbar />
          <ImmersiveShell>{children}</ImmersiveShell>
          <Footer />
          <FocusAudioControls />
        </PomodoroProvider>
      </body>
    </html>
  );
}
