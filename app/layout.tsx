import type { Metadata } from "next";
import "./globals.css";
import { DM_Mono, Schibsted_Grotesk, Source_Serif_4 } from "next/font/google";

/* Identité « Cahier de prépa » : un serif de lecture académique pour les titres
   et les textes longs, un grotesque net pour l'interface. */
const serif = Source_Serif_4({ subsets: ["latin", "latin-ext"], axes: ["opsz"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });
import { PomodoroProvider } from "@/components/PomodoroProvider";
import { FocusAudioControls } from "@/components/FocusAudioControls";
import { Personnalisation } from "@/components/personnalisation/Personnalisation";
import { MotionProvider } from "@/components/MotionProvider";

const SITE_TITLE = "Menta Prépa — Planning, fiches et coach IA pour la prépa";
const SITE_DESCRIPTION =
  "Menta Prépa organise ta prépa : un planning qui s’adapte à ta semaine, des fiches et quiz créés depuis tes cours, un coach IA et un minuteur Focus. Gratuit pour commencer.";

export const metadata: Metadata = {
  metadataBase: new URL("https://menta-prepa.vercel.app"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Menta Prépa",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/menta-prepa-hero.png", alt: "Menta Prépa" }],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: ["/menta-prepa-hero.png"] },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* thème choisi par l'élève, appliqué avant l'affichage */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/perso-theme.js" />
      </head>
      <body>
        <a href="#contenu" className="skip-link">Aller au contenu</a>
        <MotionProvider>
        <PomodoroProvider>
          {children}
          <FocusAudioControls />
        </PomodoroProvider>
        <Personnalisation />
        </MotionProvider>
      </body>
    </html>
  );
}
