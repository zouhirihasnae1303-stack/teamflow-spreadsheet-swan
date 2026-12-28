import { createFileRoute, Link } from "@tanstack/react-router";
import { ScanSearch } from "lucide-react";

import {
  ActivityPanel,
  AssistantTable,
  DecisionDistribution,
  KpiCards,
  LoadDemoButton,
  RecentActivity,
  TopRules,
} from "@/components/sour/dashboard";

export const Route = createFileRoute("/tableau-de-bord")({
  head: () => ({
    meta: [
      { title: "Accueil — Console SOUR" },
      {
        name: "description",
        content: "Console SOUR : contrôle des messages adressés aux assistants IA d'une agence.",
      },
      { property: "og:title", content: "Accueil — Console SOUR" },
      {
        property: "og:description",
        content: "Console SOUR : contrôle des messages adressés aux assistants IA d'une agence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TableauDeBord,
});

function TableauDeBord() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Accueil</h1>
        <div className="flex flex-wrap gap-3">
          <LoadDemoButton />
          <Link
            to="/analyse"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <ScanSearch className="size-4" aria-hidden="true" />
            Nouvelle analyse
          </Link>
        </div>
      </header>

      <KpiCards />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ActivityPanel />
        <DecisionDistribution />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <RecentActivity className="xl:col-span-2" />
        <TopRules />
      </div>

      <AssistantTable />
    </div>
  );
}
