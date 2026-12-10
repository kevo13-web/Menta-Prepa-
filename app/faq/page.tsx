import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Questions fréquentes | Menta Prépa",
  description: "Pour qui est Menta Prépa, ce qui est gratuit, comment fonctionne l’IA et ce que deviennent tes données.",
  alternates: { canonical: "/faq" },
};

const faq: { q: string; a: string; link?: { href: string; label: string } }[] = [
  {
    q: "C’est quoi, Menta Prépa ?",
    a: "Un espace de travail pour organiser ta prépa : un planning de la semaine généré à partir de ton emploi du temps et de tes échéances, des fiches et des quiz créés depuis tes cours, un coach IA pour la méthode et l’organisation, et un minuteur Focus.",
  },
  {
    q: "À qui s’adresse le site ?",
    a: "D’abord aux étudiants en classe préparatoire, toutes filières confondues : c’est pour eux que les outils et les articles sont pensés. Le site reste utilisable au lycée ou à l’université, puisque tu indiques ton propre cursus à l’inscription.",
  },
  {
    q: "Est-ce que c’est gratuit ?",
    a: "Oui. L’offre Gratuite donne accès au planning IA, aux fiches, aux quiz et au mode Focus, sans carte bancaire. Seul le coach IA est limité, à 5 messages par mois.",
    link: { href: "/tarifs", label: "Voir les tarifs" },
  },
  {
    q: "Que m’apportent les offres payantes ?",
    a: "Plus de messages avec le coach IA : 40 par mois avec Étudiant Plus, 120 par mois avec Prépa Pro. Le reste du site est identique pour tout le monde.",
  },
  {
    q: "Comment fonctionne le planning IA ?",
    a: "Tu renseignes ton emploi du temps, tes disponibilités, tes khôlles, DS et devoirs. L’IA répartit tes séances de travail sur la semaine sans surcharger tes soirées. Si tu sautes une séance ou si tu es fatigué, tu peux reporter une séance ou rééquilibrer la semaine en un clic.",
    link: { href: "/planning", label: "Créer mon planning" },
  },
  {
    q: "À partir de quoi puis-je créer une fiche ?",
    a: "D’une photo de ton cours, d’un PDF, d’un texte collé ou d’un lien. Menta en tire une fiche structurée et des questions de rappel actif pour te tester.",
    link: { href: "/fiches/creer", label: "Créer une fiche" },
  },
  {
    q: "L’IA peut-elle se tromper ?",
    a: "Oui. Les fiches, quiz et réponses du coach sont des aides, pas des vérités. Vérifie toujours avec ton cours, et en cas de doute, demande à tes professeurs.",
  },
  {
    q: "Mes cours et mes données sont-ils partagés ?",
    a: "Non. Ils servent uniquement à te fournir le service. Les contenus nécessaires sont envoyés à l’IA d’OpenAI pour générer tes fiches et réponses, sans servir à entraîner ses modèles. Nous ne vendons aucune donnée et il n’y a pas de publicité.",
    link: { href: "/confidentialite", label: "Lire la politique de confidentialité" },
  },
  {
    q: "Comment résilier mon abonnement ?",
    a: "Depuis ton compte, à tout moment. L’abonnement s’arrête à la fin du mois déjà payé.",
    link: { href: "/conditions", label: "Lire les conditions" },
  },
  {
    q: "Ça marche sur téléphone ?",
    a: "Oui, le site fonctionne dans le navigateur, sur ordinateur comme sur téléphone. Il n’y a rien à installer.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
};

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow="Questions fréquentes"
        title="Tout ce que tu te demandes avant de commencer."
        description="Pour qui est Menta Prépa, ce qui est gratuit, comment fonctionne l’IA et ce que deviennent tes données."
      />
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-3xl gap-3">
          {faq.map((item) => (
            <details key={item.q} className="group rounded-[4px] border border-[#34312B] bg-[#161614]/95 p-5 open:bg-[#1A1916]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg font-semibold text-frost">
                {item.q}
                <span className="text-xl text-muted transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-7 text-frost/80">{item.a}</p>
              {item.link ? (
                <Link href={item.link.href} className="mt-3 inline-block text-sm font-semibold text-mint hover:underline">{item.link.label} →</Link>
              ) : null}
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
