import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { IntroVideo } from "@/components/sour/intro-video";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOUR — Le rempart de vos assistants IA" },
      {
        name: "description",
        content:
          "SOUR contrôle chaque message avant qu'il n'atteigne le modèle de langage : détection des injections, masquage des données sensibles, alertes.",
      },
      { property: "og:title", content: "SOUR — Le rempart de vos assistants IA" },
      {
        property: "og:description",
        content:
          "SOUR contrôle chaque message avant qu'il n'atteigne le modèle de langage : détection des injections, masquage des données sensibles, alertes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-navy text-navy-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-cyan/5 blur-3xl"
      />

      <section className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-10 px-6 py-16 text-center">
        <div className="w-full max-w-2xl">
          <IntroVideo bare />
        </div>

        <div className="flex flex-col items-center gap-5">
          <h1 className="text-4xl leading-tight font-bold tracking-tight md:text-6xl">
            Le rempart de vos{" "}
            <span className="whitespace-nowrap text-brand-cyan">assistants IA</span>.
          </h1>
          <p className="text-lg text-navy-muted md:text-xl">
            Chaque message passe par la porte. Seul ce qui est sûr la franchit.
          </p>
        </div>

        <Link
          to="/tableau-de-bord"
          className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-brand-cyan px-8 text-lg font-semibold text-brand-cyan-foreground shadow-[0_0_40px_-8px] shadow-brand-cyan/60 transition-transform hover:-translate-y-0.5 focus-visible:outline-navy-foreground motion-reduce:transition-none"
        >
          Commencer
          <ArrowRight
            className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </Link>
      </section>
    </main>
  );
}
