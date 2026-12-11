import type { Metadata } from "next";
import { TodayView } from "@/components/today/TodayView";

export const metadata: Metadata = {
  title: "Aujourd’hui | Menta Prépa",
};

export default function DashboardPage() {
  return (
    <div className="app-page">
      <TodayView />
    </div>
  );
}
