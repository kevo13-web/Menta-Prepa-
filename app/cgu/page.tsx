import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection, ToComplete } from "@/components/LegalPage";
import { legal } from "@/data/legal";
import { pricingPlans } from "@/data/siteData";

export const metadata: Metadata = {
  title: "Conditions générales d’utilisation et de vente | Menta Prépa",
  description: "Règles d’utilisation de Menta Prépa, offres, abonnements, résiliation et droit de rétractation.",
};

export default function CguPage() {
  const mail = <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a>;
  return (
    <LegalPage
      title="Conditions générales d’utilisation et de vente"
      intro="Ces conditions encadrent l’utilisation du site Menta Prépa et la souscription aux abonnements payants. En créant un compte, tu les acceptes."
    >
      <LegalSection title="1. Le service">
        <p>
          Menta Prépa, édité par <ToComplete value={legal.publisherName} label="nom ou raison sociale" /> (voir les <Link href="/mentions-legales">mentions légales</Link>), est une plateforme d’organisation et de méthode de travail : planning assisté par IA, fiches de révision, quiz de rappel actif, minuteur Focus et coaching IA.
        </p>
        <p>
          Menta Prépa est un outil d’aide au travail. Il ne remplace ni tes enseignants ni les sources officielles, et ne garantit aucun résultat, aucune note ni aucune admission.
        </p>
      </LegalSection>

      <LegalSection title="2. Compte utilisateur">
        <p>
          La création d’un compte est gratuite. Tu t’engages à fournir des informations exactes et à garder ton mot de passe confidentiel. Tu es responsable de l’utilisation de ton compte. Si tu as moins de 15 ans, l’accord d’un parent ou représentant légal est nécessaire.
        </p>
      </LegalSection>

      <LegalSection title="3. Offres et prix">
        <ul>
          {pricingPlans.map((plan) => (
            <li key={plan.name}>
              <strong>{plan.name}</strong> : {plan.price} par mois. {plan.features.join(", ")}.
            </li>
          ))}
        </ul>
        <p>
          Les prix sont indiqués en euros, toutes taxes comprises. Les fonctions d’IA sont soumises à des quotas d’utilisation propres à chaque offre, affichés dans ton espace. Nous pouvons faire évoluer les offres et les prix ; un changement de prix ne s’applique à un abonnement en cours qu’après information préalable et au renouvellement suivant.
        </p>
      </LegalSection>

      <LegalSection title="4. Abonnement, paiement et résiliation">
        <p>
          Les abonnements payants sont mensuels et se renouvellent automatiquement chaque mois jusqu’à résiliation. Le paiement est effectué par carte bancaire via notre prestataire sécurisé Stripe ; nous n’avons jamais accès à tes coordonnées bancaires.
        </p>
        <p>
          Tu peux résilier à tout moment depuis ton espace « Mon compte ». La résiliation prend effet à la fin de la période mensuelle en cours, déjà payée ; aucune somme n’est due ensuite.
        </p>
      </LegalSection>

      <LegalSection title="5. Droit de rétractation">
        <p>
          Conformément à l’article L221-18 du Code de la consommation, tu disposes de 14 jours à compter de la souscription pour te rétracter, sans avoir à te justifier, en écrivant à {mail}. Le remboursement intervient dans les 14 jours suivant ta demande, par le même moyen de paiement.
        </p>
        <p>
          Si tu utilises le service payant pendant ce délai, tu demandes expressément qu’il commence immédiatement ; en cas de rétractation, seul le montant correspondant au service déjà fourni jusqu’à ta demande restera dû (article L221-25 du Code de la consommation).
        </p>
      </LegalSection>

      <LegalSection title="6. Utilisation de l’IA">
        <p>
          Les contenus produits par l’IA (plannings, fiches, corrections, conseils) sont générés automatiquement et peuvent contenir des erreurs ou des imprécisions. Vérifie toujours les informations importantes, en particulier les programmes, dates et modalités de concours.
        </p>
      </LegalSection>

      <LegalSection title="7. Tes contenus et règles d’usage">
        <p>
          Tu restes propriétaire des contenus que tu importes. Tu garantis avoir le droit de les utiliser et tu nous autorises à les traiter uniquement pour te fournir le service. N’importe pas de contenus dont tu n’as pas les droits.
        </p>
        <p>
          Il est interdit d’utiliser Menta Prépa pour des contenus illicites, de contourner les quotas, d’automatiser des requêtes en masse, de tenter d’accéder aux données d’autres utilisateurs ou de perturber le service. En cas de manquement, nous pouvons suspendre ou fermer le compte, après t’avoir prévenu sauf urgence.
        </p>
      </LegalSection>

      <LegalSection title="8. Disponibilité et responsabilité">
        <p>
          Nous faisons de notre mieux pour que le service soit disponible et fiable, sans pouvoir garantir une disponibilité permanente (maintenance, panne d’un prestataire). Notre responsabilité ne peut être engagée pour les décisions que tu prends sur la base des contenus proposés, ni en cas de force majeure. Rien dans ces conditions ne limite les droits que la loi accorde aux consommateurs.
        </p>
      </LegalSection>

      <LegalSection title="9. Données personnelles">
        <p>
          Le traitement de tes données est décrit dans la <Link href="/confidentialite">politique de confidentialité</Link>.
        </p>
      </LegalSection>

      <LegalSection title="10. Modification des conditions">
        <p>
          Nous pouvons modifier ces conditions. Les nouvelles conditions te sont signalées avant leur entrée en vigueur ; si tu les refuses, tu peux résilier ton abonnement et supprimer ton compte.
        </p>
      </LegalSection>

      <LegalSection title="11. Réclamations, médiation et droit applicable">
        <p>
          Pour toute réclamation, écris d’abord à {mail}. Si le désaccord persiste, tu peux recourir gratuitement au médiateur de la consommation suivant : <ToComplete value={legal.consumerMediator} label="nom et site du médiateur de la consommation" />.
        </p>
        <p>
          Ces conditions sont soumises au droit français. En cas de litige, les tribunaux compétents sont déterminés selon les règles légales applicables aux consommateurs.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
