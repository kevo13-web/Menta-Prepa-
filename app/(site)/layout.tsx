import { Footer } from "@/components/Footer";
import { ImmersiveShell } from "@/components/ImmersiveShell";
import { Navbar } from "@/components/Navbar";

/* Pages vitrine (tarifs, FAQ, connexion, pages légales) : rendu immersif de l'accueil. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
      <Navbar />
      <ImmersiveShell>{children}</ImmersiveShell>
      <Footer />
    </>
  );
}
