"use client";

import Link from "next/link";
import { navItems } from "@/data/siteData";
import { useSignedIn } from "@/lib/useSignedIn";

/* Pied de page au rendu de l'accueil immersif : appel à l'action,
   liens en mono CAPS et wordmark géant. L'appel à l'action change
   quand l'élève est déjà connecté. */
export function Footer() {
  const links = navItems.filter((item) => item.href !== "/");
  const signedIn = useSignedIn();
  return (
    <footer className="menta-footer" data-no-reveal>
      {signedIn ? (
        <>
          <p className="menta-mono text-muted">ON S’Y REMET ?</p>
          <Link href="/dashboard" className="menta-footer-cta">
            <span>Ouvrir mon tableau de bord →</span>
          </Link>
          <p className="menta-mono text-muted">TON PLANNING, TES FICHES ET TON COACH T’ATTENDENT</p>
        </>
      ) : (
        <>
          <p className="menta-mono text-muted">PRÊT À COMMENCER ?</p>
          <Link href="/auth" className="menta-footer-cta" style={signedIn === null ? { visibility: "hidden" } : undefined}>
            <span>Créer mon compte →</span>
          </Link>
          <p className="menta-mono text-muted">GRATUIT POUR COMMENCER — SANS CARTE BANCAIRE</p>
        </>
      )}

      <p className="menta-footer-name" aria-hidden="true">Menta Prépa</p>

      <div className="menta-footer-bottom">
        <p className="menta-mono text-muted">© 2026 — MENTA PRÉPA</p>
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
