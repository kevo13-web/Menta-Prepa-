import Link from "next/link";
import { navItems } from "@/data/siteData";

/* Pied de page au rendu de l'accueil immersif : appel à l'action,
   liens en mono CAPS et wordmark géant. */
export function Footer() {
  const links = navItems.filter((item) => item.href !== "/");
  return (
    <footer className="menta-footer" data-no-reveal>
      <p className="menta-mono text-[#696358]">PRÊT À COMMENCER ?</p>
      <Link href="/auth" className="menta-footer-cta">
        <span>Créer mon compte →</span>
      </Link>
      <p className="menta-mono text-[#696358]">GRATUIT POUR COMMENCER — SANS CARTE BANCAIRE</p>

      <p className="menta-footer-name" aria-hidden="true">Menta Prépa</p>

      <div className="menta-footer-bottom">
        <p className="menta-mono text-[#696358]">© 2026 — MENTA PRÉPA</p>
        <nav className="menta-footer-links" aria-label="Plan du site">
          <a href="/" className="menta-mono">ACCUEIL</a>
          {links.map((item) => (
            <Link key={item.href} href={item.href} className="menta-mono">
              {item.label.toUpperCase()}
            </Link>
          ))}
        </nav>
        <nav className="menta-footer-links" aria-label="Informations">
          <Link href="/faq" className="menta-mono">FAQ</Link>
          <Link href="/mentions-legales" className="menta-mono">MENTIONS LÉGALES</Link>
          <Link href="/conditions" className="menta-mono">CONDITIONS</Link>
          <Link href="/confidentialite" className="menta-mono">CONFIDENTIALITÉ</Link>
        </nav>
      </div>
    </footer>
  );
}
