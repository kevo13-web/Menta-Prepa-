import type { Metadata } from "next";
import { LegalPage, LegalSection, ToComplete } from "@/components/LegalPage";
import { hosting, legal } from "@/data/legal";

export const metadata: Metadata = {
  title: "Politique de confidentialité | Menta Prépa",
  description: "Quelles données Menta Prépa collecte, pourquoi, avec qui elles sont partagées et comment exercer tes droits.",
};

export default function ConfidentialitePage() {
  const mail = <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a>;
  return (
    <LegalPage
      title="Politique de confidentialité"
      intro="Menta Prépa t’aide à organiser ton travail. Pour cela, nous traitons certaines données personnelles. Cette page explique lesquelles, pourquoi, combien de temps et quels sont tes droits, conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés."
    >
      <LegalSection title="Responsable du traitement">
        <p>
          Le responsable du traitement est <ToComplete value={legal.publisherName} label="nom ou raison sociale" />, <ToComplete value={legal.address} label="adresse postale" />. Contact : {mail}.
        </p>
      </LegalSection>

      <LegalSection title="Données que nous collectons">
        <ul>
          <li><strong>Compte</strong> : adresse e-mail, mot de passe (stocké chiffré, jamais en clair) ou identifiant Google si tu te connectes avec Google, nom s’il est fourni.</li>
          <li><strong>Profil d’études</strong> : type d’études, filière, niveau, spécialités et options que tu renseignes.</li>
          <li><strong>Contenus de travail</strong> : fiches, documents importés (PDF, photos, textes, liens), emplois du temps, plannings, résultats de quiz et progression.</li>
          <li><strong>Coaching IA</strong> : messages échangés avec le coach et historique de tes conversations.</li>
          <li><strong>Abonnement</strong> : offre choisie, statut de l’abonnement et identifiants client Stripe. Nous ne voyons ni ne stockons ton numéro de carte bancaire.</li>
          <li><strong>Données techniques</strong> : journaux techniques (adresse IP, date, page demandée) conservés par notre hébergeur pour la sécurité et le bon fonctionnement du site.</li>
        </ul>
        <p>N’importe pas de données sensibles (santé, opinions, etc.) ni de données concernant d’autres personnes dans tes documents ou tes messages.</p>
      </LegalSection>

      <LegalSection title="Pourquoi nous les utilisons">
        <ul>
          <li>Créer et gérer ton compte, fournir le planning, les fiches, les quiz et le coaching : <em>exécution du contrat</em> (conditions générales).</li>
          <li>Gérer les abonnements, la facturation et nos obligations comptables : <em>exécution du contrat</em> et <em>obligation légale</em>.</li>
          <li>Sécuriser le service, prévenir les abus et limiter l’usage de l’IA par quotas : <em>intérêt légitime</em>.</li>
          <li>Répondre à tes demandes envoyées par e-mail : <em>intérêt légitime</em>.</li>
        </ul>
        <p>Nous ne vendons pas tes données et nous ne les utilisons pas pour de la publicité.</p>
      </LegalSection>

      <LegalSection title="Intelligence artificielle">
        <p>
          Les fonctions d’IA (coaching, génération de plannings et de fiches, correction de quiz) envoient le contenu nécessaire à la réponse (ton message, ton profil d’études, les documents concernés) à l’API d’OpenAI. Ces données ne sont pas utilisées par OpenAI pour entraîner ses modèles. Les réponses de l’IA peuvent contenir des erreurs : vérifie les informations importantes.
        </p>
      </LegalSection>

      <LegalSection title="Destinataires et prestataires">
        <p>Tes données ne sont accessibles qu’à l’éditeur et aux prestataires techniques suivants, qui agissent pour notre compte :</p>
        <ul>
          <li><strong>{hosting.name}</strong> (États-Unis) : hébergement du site.</li>
          <li><strong>Supabase</strong> : base de données, authentification et stockage des fichiers, hébergés dans l’Union européenne (Irlande).</li>
          <li><strong>OpenAI</strong> (États-Unis) : traitement des requêtes d’IA.</li>
          <li><strong>Stripe</strong> : paiement et gestion des abonnements.</li>
          <li><strong>Google</strong> : uniquement si tu choisis de te connecter avec ton compte Google.</li>
        </ul>
        <p>
          Certains de ces prestataires sont situés hors de l’Union européenne. Ces transferts sont encadrés par les garanties prévues par le RGPD (décision d’adéquation du cadre UE–États-Unis pour les entreprises certifiées, ou clauses contractuelles types de la Commission européenne).
        </p>
      </LegalSection>

      <LegalSection title="Durée de conservation">
        <ul>
          <li>Données du compte, profil, fiches, plannings et coaching : tant que ton compte est actif. Elles sont supprimées lorsque tu supprimes ton compte, et au plus tard 3 ans après ta dernière connexion.</li>
          <li>Documents comptables liés aux paiements : 10 ans, comme l’impose le Code de commerce.</li>
          <li>Journaux techniques : durée limitée fixée par l’hébergeur, à des fins de sécurité.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Cookies et stockage local">
        <p>
          Menta Prépa utilise uniquement des cookies strictement nécessaires : ceux qui maintiennent ta session de connexion. Le site enregistre aussi certains réglages dans le stockage local de ton navigateur (minuteur Focus, préférences, brouillons de planning). Ils ne servent ni à la publicité ni à la mesure d’audience et ne nécessitent donc pas ton consentement. Nous n’utilisons aucun cookie publicitaire ni outil de suivi tiers.
        </p>
      </LegalSection>

      <LegalSection title="Tes droits">
        <p>
          Tu peux à tout moment accéder à tes données, les rectifier, les effacer, en demander la portabilité, t’opposer à un traitement fondé sur l’intérêt légitime ou en demander la limitation. Tu peux aussi définir des directives sur le sort de tes données après ton décès.
        </p>
        <p>
          Pour exercer ces droits ou supprimer ton compte, écris à {mail}. Nous répondons dans un délai d’un mois. Si tu estimes que tes droits ne sont pas respectés, tu peux adresser une réclamation à la CNIL (<a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noreferrer">cnil.fr</a>).
        </p>
      </LegalSection>

      <LegalSection title="Mineurs">
        <p>
          Menta Prépa s’adresse principalement aux lycéens et aux étudiants. Si tu as moins de 15 ans, demande l’accord d’un parent ou d’un représentant légal avant de créer un compte.
        </p>
      </LegalSection>

      <LegalSection title="Sécurité">
        <p>
          Les échanges sont chiffrés (HTTPS). L’accès aux données est cloisonné : chaque utilisateur ne peut lire que ses propres données. Les clés techniques sensibles ne sont jamais exposées dans le navigateur.
        </p>
      </LegalSection>

      <LegalSection title="Modifications">
        <p>Cette politique peut évoluer. En cas de changement important, nous te prévenons sur le site ou par e-mail.</p>
      </LegalSection>
    </LegalPage>
  );
}
