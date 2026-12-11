import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { AppPage } from "@/components/app/AppPage";
import { ResourceLibrary } from "@/components/ResourceLibrary";
import { ReviewSession } from "@/components/ReviewSession";

export const metadata: Metadata = {
  title: "Révisions | Menta Prépa",
};

export default function FichesPage() {
  return (
    <AppPage
      title="Révisions"
      description="Les notions à revoir aujourd’hui, puis tes fiches tirées de tes vrais cours, à travailler en rappel actif : tu cherches la réponse avant de la relire."
      actions={<Link href="/fiches/creer" className="btn btn-primary"><FilePlus2 className="h-4 w-4" />Créer une fiche</Link>}
    >
      <div className="grid gap-12">
        <ReviewSession />
        <ResourceLibrary />
      </div>
    </AppPage>
  );
}
