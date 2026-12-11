import type { Metadata } from "next";
import { SheetSourceCreator } from "@/components/SheetSourceCreator";

export const metadata: Metadata = {
  title: "Créer une fiche | Menta Prépa",
};

export default function CreateSheetPage() {
  return (
    <section className="app-page">
      <div className="max-w-6xl">
        <SheetSourceCreator />
      </div>
    </section>
  );
}
