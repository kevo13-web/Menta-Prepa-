import type { Metadata } from "next";
import { LegalPage, LegalSection, ToFill } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Mentions légales | Menta Prépa",
  description: "Éditeur, hébergeur et informations légales du site Menta Prépa.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage eyebrow="Informations légales" title="Mentions légales" updated="10 décembre 2026">
      <LegalSection title="Éditeur du site">
        <p>
          Le site Menta Prépa, accessible à l’adresse menta-prepa.vercel.app, est édité par <ToFill>nom et prénom, ou dénomination sociale</ToFill>,{" "}
          <ToFill>statut : particulier, micro-entreprise, société…</ToFill>.
        </p>
        <p>
          Adresse : <ToFill>adresse postale</ToFill>
          <br />
          Contact : <ToFill>adresse e-mail de contact</ToFill>
          <br />
          Numéro SIREN / RCS : <ToFill>numéro, si une activité professionnelle est déclarée</ToFill>
          <br />
          Numéro de TVA intracommunautaire : <ToFill>numéro, ou « TVA non applicable, art. 293 B du CGI » en micro-entreprise</ToFill>
        </p>
        <p>Directeur de la publication : <ToFill>nom et prénom</ToFill>.</p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com.
        </p>
        <p>
          Les données des comptes (profil, planning, fiches, échanges avec le coach) sont stockées par Supabase Inc. sur des serveurs situés dans l’Union européenne (Irlande).
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Les textes, articles de méthode, éléments graphiques et la marque Menta Prépa sont la propriété de l’éditeur, sauf mention contraire. Le code source du site est publié sous licence libre GNU AGPL v3.
        </p>
        <p>
          Les photographies proviennent d’Unsplash et sont utilisées conformément à la licence Unsplash. Les contenus que tu importes (cours, notes, documents) restent ta propriété.
        </p>
      </LegalSection>

      <LegalSection title="Signaler un contenu">
        <p>
          Pour signaler un contenu illicite ou une erreur, écris à <ToFill>adresse e-mail de contact</ToFill>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
