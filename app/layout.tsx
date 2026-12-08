import type { Metadata } from "next";
import "./globals.css";
import { Bricolage_Grotesque, Inter } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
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
    <html lang="fr" className={`${display.variable} ${inter.variable}`}>
      <body>
        <PomodoroProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <FocusAudioControls />
        </PomodoroProvider>
      </body>
    </html>
  );
}
