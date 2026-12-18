import { createFileRoute } from "@tanstack/react-router";

import { HistoryView } from "@/components/sour/history-view";
import type { HistoryFilters } from "@/components/sour/history-view";

export const Route = createFileRoute("/alertes")({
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
      { title: "Alertes — Console SOUR" },
      {
        name: "description",
        content: "Messages à vérifier (WARN) ou bloqués (BLOCK) pendant la session en cours.",
      },
      { property: "og:title", content: "Alertes — Console SOUR" },
      {
        property: "og:description",
        content: "Messages à vérifier (WARN) ou bloqués (BLOCK) pendant la session en cours.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Alertes,
});

function Alertes() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-title">Alertes</h1>
        <p className="mt-1 text-muted-foreground">
          Messages classés WARN « À vérifier » ou BLOCK « Bloqué » pendant la session en cours.
        </p>
      </header>
      <HistoryView
        filters={filters}
        onFiltersChange={(next) => navigate({ to: ".", search: next, replace: true })}
        decisions={["WARN", "BLOCK"]}
        emptyTitle="Aucune alerte dans cette session"
        emptyText="Les messages classés WARN ou BLOCK apparaîtront ici jusqu'au rechargement de la page."
        detailTitle="Détail de l'alerte"
      />
    </div>
  );
}
