import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { StudentDashboard } from "@/components/StudentDashboard";

export const metadata: Metadata = {
  title: "Tableau de bord | Menta Prépa",
};

export default function DashboardPage() {
  return (
    <>
      <PageHero
        eyebrow="Tableau de bord"
        title="Ta semaine, en un coup d’œil."
        description="Séances faites, temps de travail, échéances et fiches à revoir : tout est calculé à partir de ton planning et de tes fiches."
      />
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <StudentDashboard />
        </div>
      </section>
    </>
  );
}
