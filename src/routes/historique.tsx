import { createFileRoute } from "@tanstack/react-router";

import { HistoryView } from "@/components/sour/history-view";
import type { HistoryFilters } from "@/components/sour/history-view";
import { SessionCounters } from "@/components/sour/session-counters";

export const Route = createFileRoute("/historique")({
  validateSearch: (search: Record<string, unknown>): HistoryFilters => {
    const decision = search["decision"];
    const assistant = search["assistant"];
    return {
      ...(typeof decision === "string" ? { decision } : {}),
      ...(typeof assistant === "string" ? { assistant } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Historique — Console SOUR" },
      {
        name: "description",
        content: "Compteurs et historique des analyses de la session en cours, sans texte de message.",
      },
      { property: "og:title", content: "Historique — Console SOUR" },
      {
        property: "og:description",
        content: "Compteurs et historique des analyses de la session en cours, sans texte de message.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Historique,
});

function Historique() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-title">Historique</h1>
        <p className="mt-1 text-muted-foreground">
          Analyses de la session en cours. Seules des métadonnées sont gardées en mémoire.
        </p>
      </header>
      <SessionCounters />
      <HistoryView
        filters={filters}
        onFiltersChange={(next) => navigate({ to: ".", search: next, replace: true })}
        decisions={["ALLOW", "WARN", "BLOCK"]}
        emptyTitle="Aucune analyse dans cette session"
        emptyText="Lancez une analyse depuis l'écran Analyse : elle apparaîtra ici jusqu'au rechargement de la page."
        detailTitle="Détail de l'analyse"
      />
    </div>
  );
}
