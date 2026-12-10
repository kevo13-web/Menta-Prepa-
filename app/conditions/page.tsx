import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection, ToFill } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Conditions d’utilisation et de vente | Menta Prépa",
  description: "Les règles d’utilisation de Menta Prépa et les conditions des abonnements payants.",
  alternates: { canonical: "/conditions" },
};

export default function ConditionsPage() {
  return (
    <LegalPage eyebrow="Conditions" title="Conditions d’utilisation et de vente" updated="10 décembre 2026">
      <p>
        Ces conditions s’appliquent à toute utilisation de Menta Prépa, service édité par <ToFill>nom de l’éditeur</ToFill> (voir les{" "}
        <Link href="/mentions-legales" className="text-mint hover:underline">mentions légales</Link>). En créant un compte, tu les acceptes.
      </p>

      <LegalSection title="1. Le service">
        <p>
          Menta Prépa aide les étudiants, en priorité en classe préparatoire, à organiser leur travail : planning généré et ajusté par IA, fiches et quiz créés depuis leurs cours, coach IA, minuteur Focus et articles de méthode.
        </p>
        <p>
          Les contenus produits par l’IA sont des aides au travail. Ils peuvent contenir des erreurs et ne remplacent ni ton cours, ni tes professeurs. Menta Prépa ne garantit aucun résultat à un examen ou à un concours.
        </p>
      </LegalSection>

      <LegalSection title="2. Ton compte">
        <p>
          Tu t’engages à fournir une adresse e-mail valide et à garder ton mot de passe confidentiel. Le compte est personnel. Si tu as moins de 15 ans, l’accord d’un parent est nécessaire.
        </p>
      </LegalSection>

      <LegalSection title="3. Bon usage">
        <p>
          Tu t’engages à ne pas importer de contenu illicite ou dont tu n’as pas le droit de te servir, à ne pas contourner les limites du service (quotas, sécurité) et à ne pas l’utiliser pour nuire à autrui. En cas de manquement grave, le compte peut être suspendu.
        </p>
        <p>
          Les cours et documents que tu importes restent ta propriété. Tu nous autorises seulement à les traiter pour te fournir le service (création de fiches, quiz et réponses du coach).
        </p>
      </LegalSection>

      <LegalSection title="4. Offres et prix">
        <p>
          L’offre Gratuite donne accès au planning, aux fiches, aux quiz, au mode Focus et à 5 messages par mois au coach IA. Les offres payantes augmentent ce quota : 40 messages par mois pour Étudiant Plus (9 € par mois), 120 messages par mois pour Prépa Pro (19 € par mois). Le détail à jour figure sur la page{" "}
          <Link href="/tarifs" className="text-mint hover:underline">Tarifs</Link>.
        </p>
        <p>
          Les prix sont indiqués en euros, <ToFill>« toutes taxes comprises » ou « TVA non applicable, art. 293 B du CGI »</ToFill>. Le compteur de messages repart à zéro chaque mois.
        </p>
      </LegalSection>

      <LegalSection title="5. Paiement, renouvellement et résiliation">
        <p>
          Le paiement est géré par Stripe. L’abonnement est mensuel et se renouvelle automatiquement chaque mois. Tu peux le résilier à tout moment depuis ton compte : la résiliation prend effet à la fin de la période déjà payée, et tu gardes l’accès jusque-là.
        </p>
      </LegalSection>

      <LegalSection title="6. Droit de rétractation">
        <p>
          Tu disposes de 14 jours après ta souscription pour te rétracter, sans avoir à te justifier, en écrivant à <ToFill>adresse e-mail de contact</ToFill>. Si tu as demandé à utiliser l’offre payante immédiatement, tu seras remboursé du montant payé, déduction faite de la part correspondant à la période déjà utilisée.
        </p>
      </LegalSection>

      <LegalSection title="7. Disponibilité et responsabilité">
        <p>
          Nous faisons notre possible pour que le service soit disponible et fiable, sans pouvoir garantir l’absence d’interruption ou d’erreur. Pense à garder une copie de tes cours : Menta Prépa n’est pas un service de sauvegarde.
        </p>
      </LegalSection>

      <LegalSection title="8. Réclamations et médiation">
        <p>
          Pour toute réclamation, écris à <ToFill>adresse e-mail de contact</ToFill>. Si aucune solution n’est trouvée, tu peux recourir gratuitement au médiateur de la consommation : <ToFill>nom et site du médiateur</ToFill>.
        </p>
      </LegalSection>

      <LegalSection title="9. Modifications et droit applicable">
        <p>
          Ces conditions peuvent évoluer. Tu seras prévenu par e-mail ou sur le site avant tout changement important. Elles sont soumises au droit français.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
