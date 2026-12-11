import type { Metadata } from "next";
import { WandSparkles } from "lucide-react";
import { AppPage } from "@/components/app/AppPage";
import { PlanningWorkspace } from "@/components/planning/PlanningWorkspace";

export const metadata: Metadata = {
  title: "Planning | Menta Prépa",
};

export default function PlanningPage() {
  return (
    <AppPage
      title="Planning"
      description="Ta semaine construite autour de ton emploi du temps et de tes échéances, réajustée quand elle déraille."
      actions={<a href="#generer" className="btn btn-ghost"><WandSparkles className="h-4 w-4" />Refaire ma semaine</a>}
    >
      <PlanningWorkspace />
    </AppPage>
  );
}
