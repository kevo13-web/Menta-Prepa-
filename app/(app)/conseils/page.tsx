import type { Metadata } from "next";
import { AdviceExplorer } from "@/components/AdviceExplorer";
import { AppPage } from "@/components/app/AppPage";

export const metadata: Metadata = {
  title: "Méthodes | Menta Prépa",
  description: "Dissertation, khôlles, stress, mémorisation, organisation : des fiches méthode concrètes pour la prépa.",
};

export default function ConseilsPage() {
  return (
    <AppPage title="Méthodes" description="Dissertation, khôlles, stress, mémorisation et organisation : des fiches méthode concrètes, à appliquer dès ce soir.">
      <AdviceExplorer />
    </AppPage>
  );
}
