import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection, ToComplete } from "@/components/LegalPage";
import { hosting, legal } from "@/data/legal";

export const metadata: Metadata = {
  title: "Mentions légales | Menta Prépa",
  description: "Éditeur, hébergeur et informations légales du site Menta Prépa.",
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales" intro="Conformément à l’article 6 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN), voici les informations relatives à l’éditeur et à l’hébergeur du site Menta Prépa.">
      <LegalSection title="Éditeur du site">
        <p>
          Le site Menta Prépa est édité par <ToComplete value={legal.publisherName} label="nom ou raison sociale" />,{" "}
          <ToComplete value={legal.legalForm} label="forme juridique" />
          {legal.shareCapital ? <>, au capital de {legal.shareCapital}</> : null}.
        </p>
        <ul>
          <li>Adresse : <ToComplete value={legal.address} label="adresse postale" /></li>
          <li>SIREN / SIRET : <ToComplete value={legal.siret} label="numéro SIREN ou SIRET" /></li>
          {legal.registry ? <li>Immatriculation : {legal.registry}</li> : null}
          <li>TVA : <ToComplete value={legal.vatNumber} label="n° de TVA ou « TVA non applicable, art. 293 B du CGI »" /></li>
          <li>Téléphone : <ToComplete value={legal.phone} label="numéro de téléphone" /></li>
          <li>E-mail : <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a></li>
        </ul>
        <p>Directeur ou directrice de la publication : <ToComplete value={legal.publicationDirector} label="nom du directeur de la publication" />.</p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          Le site est hébergé par {hosting.name}, {hosting.address} (<a href={hosting.website} target="_blank" rel="noreferrer">{hosting.website.replace("https://", "")}</a>).
        </p>
        <p>
          Les données des comptes utilisateurs sont stockées par Supabase, dans un centre de données situé dans l’Union européenne (Irlande). Le détail des prestataires figure dans la{" "}
          <Link href="/confidentialite">politique de confidentialité</Link>.
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Les textes, fiches, méthodes, éléments graphiques et la marque Menta Prépa sont protégés par le droit de la propriété intellectuelle. Toute reproduction ou réutilisation sans autorisation est interdite, sauf exceptions prévues par la loi.
        </p>
        <p>
          Le code source du site est publié sous licence GNU Affero General Public License v3 (AGPL-3.0) : il peut être réutilisé dans les conditions de cette licence. Cette licence ne porte pas sur la marque, le logo ni les contenus éditoriaux.
        </p>
        <p>Les contenus que tu importes ou crées sur Menta Prépa (cours, fiches, notes) restent ta propriété.</p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Pour toute question, ou pour signaler un contenu illicite, écris à <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
