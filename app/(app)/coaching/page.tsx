import type { Metadata } from "next";
import { CoachChat } from "@/components/CoachChat";
import { AppPage } from "@/components/app/AppPage";

export const metadata: Metadata = {
  title: "Coach | Menta Prépa",
  description: "Un coach pédagogique qui connaît ton cursus, tes échéances et ta façon de travailler.",
};

export default function CoachingPage() {
  return (
    <AppPage title="Coach" description="Méthode, organisation, khôlles, oraux : il connaît ton cursus et te guide par étapes, sans faire le travail à ta place.">
      <CoachChat />
    </AppPage>
  );
}
