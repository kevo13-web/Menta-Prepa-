import type { Metadata } from "next";
import { AppPage } from "@/components/app/AppPage";
import { StudentDashboard } from "@/components/StudentDashboard";

export const metadata: Metadata = {
  title: "Aujourd’hui | Menta Prépa",
};

export default function DashboardPage() {
  return (
    <AppPage title="Aujourd’hui" description="Tes séances du jour, les cartes à revoir et tes prochaines échéances.">
      <StudentDashboard />
    </AppPage>
  );
}
