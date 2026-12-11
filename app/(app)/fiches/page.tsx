import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { AppPage } from "@/components/app/AppPage";
import { ResourceLibrary } from "@/components/ResourceLibrary";

export const metadata: Metadata = {
  title: "Révisions | Menta Prépa",
};

export default function FichesPage() {
  return (
    <AppPage
      title="Révisions"
      description="Tes fiches, créées depuis tes vrais cours (photo, PDF, texte ou lien), puis travaillées en rappel actif et en quiz."
      actions={<Link href="/fiches/creer" className="btn btn-primary"><FilePlus2 className="h-4 w-4" />Créer une fiche</Link>}
    >
      <ResourceLibrary />
    </AppPage>
  );
}
