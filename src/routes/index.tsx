import { createFileRoute, Link } from "@tanstack/react-router";

import { IntroVideo } from "@/components/sour/intro-video";
import { SessionCounters } from "@/components/sour/session-counters";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Accueil — Console SOUR" },
      {
        name: "description",
        content:
          "Accueil de la console SOUR : contrôle des messages adressés aux assistants IA d'une agence.",
      },
      { property: "og:title", content: "Accueil — Console SOUR" },
      {
        property: "og:description",
        content:
          "Accueil de la console SOUR : contrôle des messages adressés aux assistants IA d'une agence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl bg-navy p-6 text-navy-foreground">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-title">Console SOUR</h1>
            <p className="mt-1 max-w-prose text-navy-muted">
              Chaque message est contrôlé avant d'atteindre le modèle de langage.
            </p>
          </div>
          <Link
            to="/analyse"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-brand-cyan px-6 text-base font-semibold text-brand-cyan-foreground transition-opacity hover:opacity-90 focus-visible:outline-navy-foreground"
          >
            Ouvrir la console
          </Link>
        </div>
        <IntroVideo />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-subtitle">Tableau de bord de la session</h2>
        <SessionCounters />
      </section>
    </div>
  );
}
