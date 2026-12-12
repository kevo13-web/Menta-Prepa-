import type { Metadata } from "next";
import { LegalPage, LegalSection, ToFill } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Politique de confidentialité | Menta Prépa",
  description: "Quelles données Menta Prépa collecte, pourquoi, avec qui elles sont partagées et comment exercer tes droits.",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <LegalPage eyebrow="Tes données" title="Politique de confidentialité" updated="10 décembre 2026">
      <p>
        Cette page explique simplement quelles données Menta Prépa utilise, pourquoi, et comment tu gardes la main dessus. Le responsable du traitement est{" "}
        <ToFill>nom de l’éditeur</ToFill>, joignable à <ToFill>adresse e-mail de contact</ToFill>.
      </p>

      <LegalSection title="Les données que nous utilisons">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Ton compte</strong> : adresse e-mail, nom si tu le renseignes, et identifiant Google si tu te connectes avec Google.</li>
          <li><strong>Ton cursus</strong> : type d’études, filière, niveau, spécialités et options.</li>
          <li><strong>Ton organisation</strong> : emploi du temps, disponibilités, échéances, objectifs, niveau de fatigue indiqué, planning généré et séances cochées.</li>
          <li><strong>Tes fiches</strong> : les cours que tu importes (photo, PDF, texte ou lien), les fiches et quiz créés, ton niveau de maîtrise.</li>
          <li><strong>Ton profil Menta</strong>, si tu remplis le questionnaire : tes habitudes de travail, ton objectif (examen ou concours, date), les matières qui t’inquiètent et ton niveau de confiance. Il sert uniquement à adapter les conseils du coach, avec ton accord, et tu peux le modifier à tout moment.</li>
          <li><strong>Le coach IA</strong> : tes messages, les réponses et le nombre de messages utilisés dans le mois.</li>
          <li><strong>La mémoire du coach</strong> : ce que le coach retient de vos échanges pour t’accompagner d’une séance à l’autre (échéances, objectifs, erreurs récurrentes, points forts) et tes cartes de révision avec leurs résultats. Tu peux tout consulter, corriger ou effacer depuis ton compte, rubrique « Ce que Menta retient ».</li>
          <li><strong>Ton abonnement</strong> : offre choisie, statut et identifiant client Stripe. Nous ne voyons ni ne stockons jamais ton numéro de carte bancaire.</li>
        </ul>
        <p>Nous ne vendons aucune donnée et n’affichons aucune publicité.</p>
      </LegalSection>

      <LegalSection title="Pourquoi nous les utilisons">
        <ul className="list-disc space-y-2 pl-5">
          <li>Fournir le service que tu demandes : créer ton planning, tes fiches, tes quiz et les réponses du coach (exécution du contrat).</li>
          <li>Gérer ton abonnement et la facturation (exécution du contrat et obligations comptables).</li>
          <li>Assurer la sécurité du site et éviter les abus, par exemple avec les quotas de messages (intérêt légitime).</li>
        </ul>
      </LegalSection>

      <LegalSection title="L’intelligence artificielle">
        <p>
          Pour générer ton planning, tes fiches, tes quiz et les réponses du coach, les informations nécessaires (par exemple le contenu d’un cours importé ou ta question) sont envoyées à l’API d’OpenAI. Selon les conditions de cette API, ces données ne servent pas à entraîner les modèles d’OpenAI. Les réponses de l’IA peuvent contenir des erreurs : vérifie toujours avec ton cours et tes professeurs.
        </p>
      </LegalSection>

      <LegalSection title="Nos prestataires">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Vercel</strong> (États-Unis) : hébergement du site.</li>
          <li><strong>Supabase</strong> (serveurs dans l’Union européenne, en Irlande) : base de données, connexion et stockage des fichiers importés.</li>
          <li><strong>OpenAI</strong> (États-Unis) : génération des contenus par IA.</li>
          <li><strong>Stripe</strong> : paiement et gestion des abonnements.</li>
          <li><strong>Google</strong> : connexion, seulement si tu choisis « Continuer avec Google ».</li>
        </ul>
        <p>
          Quand des données sont traitées hors de l’Union européenne, le transfert est encadré par les garanties prévues par le RGPD (clauses contractuelles types de la Commission européenne ou cadre de protection des données UE–États-Unis).
        </p>
      </LegalSection>

      <LegalSection title="Combien de temps nous les gardons">
        <ul className="list-disc space-y-2 pl-5">
          <li>Les données de ton compte sont conservées tant que ton compte existe. Tu peux le supprimer à tout moment depuis « Mon compte » : tes données et les cours importés sont alors effacés immédiatement.</li>
          <li>Un compte inactif pendant 3 ans est supprimé, après un e-mail de prévenance.</li>
          <li>Les justificatifs de paiement sont conservés 10 ans, comme l’exige la loi.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Cookies et stockage local">
        <p>
          Menta Prépa n’utilise ni cookie publicitaire ni outil de mesure d’audience. Seuls des cookies indispensables sont utilisés pour garder ta session connectée. Certaines préférences (réglages du minuteur Focus, copie de ton planning, progression dans un quiz) sont enregistrées dans le stockage local de ton navigateur, sur ton appareil uniquement.
        </p>
      </LegalSection>

      <LegalSection title="Tes droits">
        <p>
          Tu peux à tout moment demander à accéder à tes données, les corriger, les supprimer, les récupérer dans un format lisible, t’opposer à un traitement ou en demander la limitation. Écris à <ToFill>adresse e-mail de contact</ToFill> : nous répondons sous un mois au maximum.
        </p>
        <p>
          Si tu estimes que tes droits ne sont pas respectés, tu peux adresser une réclamation à la CNIL (cnil.fr).
        </p>
        <p>
          Si tu as moins de 15 ans, parles-en à un parent avant de créer un compte.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
