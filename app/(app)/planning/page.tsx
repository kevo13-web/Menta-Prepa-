import type { Metadata } from "next";
import { WandSparkles } from "lucide-react";
import { AdaptivePlanningPanel } from "@/components/AdaptivePlanningPanel";
import { DailyPlanningPanel } from "@/components/DailyPlanningPanel";
import { LibraryPlanningInsight } from "@/components/LibraryPlanningInsight";
import { AccountPlanningGenerator } from "@/components/AccountPlanningGenerator";
import { AppPage } from "@/components/app/AppPage";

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
      <DailyPlanningPanel />
      <AdaptivePlanningPanel />
      <LibraryPlanningInsight />
      <div id="generer" className="scroll-mt-20">
        <AccountPlanningGenerator />
      </div>
    </AppPage>
  );
}
