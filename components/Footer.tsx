import Link from "next/link";
import { Mail } from "lucide-react";
import { navItems } from "@/data/siteData";
import { legal } from "@/data/legal";

const legalLinks = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/cgu", label: "Conditions générales" },
];

export function Footer() {
  return (
    <footer className="border-t border-[#315b7f]/10 bg-[#f4f0e8]/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr] lg:px-8">
        <div>
          <Link href="/" className="flex items-end gap-2">
            <span className="display-serif text-2xl font-semibold italic text-[#15314f]">Menta</span>
            <span className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.35em] text-[#6f8395]">Prépa</span>
          </Link>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">
            Une plateforme sérieuse pour transformer une charge de travail dense en décisions
            claires, séances utiles et progression visible.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-frost">Plateforme</h3>
          <div className="mt-4 grid gap-3">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-muted transition hover:text-frost">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-frost">Informations</h3>
          <div className="mt-4 grid gap-3">
            {legalLinks.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-muted transition hover:text-frost">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-frost">Contact</h3>
          <div className="mt-4 grid gap-3 text-sm text-muted">
            <a className="flex items-center gap-2 transition hover:text-frost" href={`mailto:${legal.contactEmail}`}>
              <Mail className="h-4 w-4" />
              {legal.contactEmail}
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-[#315b7f]/10 px-4 py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} Menta Prépa. Discipline, clarté, respiration.
      </div>
    </footer>
  );
}
