import { AppShell } from "@/components/app/AppShell";

/* Espace de travail de l'élève : coquille d'application (barre latérale, onglets mobiles, Ctrl K). */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
