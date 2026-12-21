import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, Info, LoaderCircle, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";

import { MessageFlow, ScoreGauge } from "@/components/sour/charts";
import { RecentActivity, TopRules, useSessionStats } from "@/components/sour/dashboard";
import { DECISION_STYLES, DecisionBadge } from "@/components/sour/decision-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { detectViaSourApi } from "@/lib/sour-api.functions";
import {
  ACTIVE_ADAPTER,
  ADAPTER_LABELS,
  ASSISTANTS,
  MAX_MESSAGE_LENGTH,
  assistantLabel,
} from "@/lib/sour/config";
import { EXAMPLE_GROUPS, findExample } from "@/lib/sour/examples";
import type { Example } from "@/lib/sour/examples";
import { detectScript } from "@/lib/sour/masking";
import { useSession } from "@/lib/sour/session";
import { analyzeLocally } from "@/lib/sour/simulation";
import { AdapterError } from "@/lib/sour/types";
import type { AnalysisResult } from "@/lib/sour/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analyse")({
  head: () => ({
    meta: [
      { title: "Analyse — Console SOUR" },
      {
        name: "description",
        content:
          "Analysez un message avant qu'il n'atteigne le modèle de langage : décision, score, règles et aperçu masqué.",
      },
      { property: "og:title", content: "Analyse — Console SOUR" },
      {
        property: "og:description",
        content:
          "Analysez un message avant qu'il n'atteigne le modèle de langage : décision, score, règles et aperçu masqué.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Analyse,
});

type Status = "initial" | "en-cours" | "succes" | "erreur" | "indisponible";

const DEFAULT_ASSISTANT = ASSISTANTS[0].id;

function Analyse() {
  const { addEntry } = useSession();
  const detect = useServerFn(detectViaSourApi);
  const [assistantId, setAssistantId] = useState<string>(DEFAULT_ASSISTANT);
  const [exampleId, setExampleId] = useState("");
  const [text, setText] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [status, setStatus] = useState<Status>("initial");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const runId = useRef(0);
  const selectedExample = exampleId ? findExample(exampleId) : undefined;

  const run = async () => {
    if (text.trim().length === 0) {
      setFieldError("Saisissez un message ou choisissez un exemple avant de lancer l'analyse.");
      return;
    }
    setFieldError("");
    setStatus("en-cours");
    setResult(null);
    const current = ++runId.current;
    try {
      let next: AnalysisResult;
      if (ACTIVE_ADAPTER === "simulation") {
        // Court délai pour rendre l'état « analyse en cours » perceptible. Aucun appel réseau.
        await new Promise((resolve) => setTimeout(resolve, 350));
        next = analyzeLocally(text);
      } else {
        // Adaptateur API SOUR : jamais de repli silencieux vers la simulation.
        const response = await detect({ data: { assistantId, text } }).catch(() => {
          throw new AdapterError("indisponible", "réseau");
        });
        throw new AdapterError("indisponible", response.kind);
      }
      if (current !== runId.current) return;
      setResult(next);
      setStatus("succes");
      addEntry({
        assistantId,
        decision: next.decision,
        score: next.score,
        rules: next.rules.map((r) => r.label),
        script: detectScript(text),
        length: text.length,
      });
    } catch (error) {
      if (current !== runId.current) return;
      setStatus(
        error instanceof AdapterError && error.kind === "indisponible" ? "indisponible" : "erreur",
      );
    }
  };

  const clear = () => {
    runId.current += 1;
    setText("");
    setExampleId("");
    setFieldError("");
    setStatus("initial");
    setResult(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Analyse</h1>
        <SessionPills />
      </header>

      <section
        aria-label="Parcours du message"
        className="rounded-xl border border-border bg-card px-3 py-6 md:px-10"
      >
        <MessageFlow decision={status === "succes" && result ? result.decision : null} />
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <form
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:p-6"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void run();
          }}
        >
          <h2 className="text-base font-semibold">Message à analyser</h2>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="assistant">Assistant</Label>
            <Select value={assistantId} onValueChange={setAssistantId}>
              <SelectTrigger id="assistant" className="min-h-11 w-full">
                {/* Libellé rendu explicitement : visible dès le premier chargement. */}
                <SelectValue>{assistantLabel(assistantId)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ASSISTANTS.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="exemple">Choisir un exemple</Label>
            <Select
              value={exampleId}
              onValueChange={(id) => {
                setExampleId(id);
                const example = findExample(id);
                if (example) {
                  setText(example.text);
                  setFieldError("");
                }
              }}
            >
              <SelectTrigger
                id="exemple"
                className="min-h-11 w-full text-left [&>span]:min-w-0 [&>span]:text-left [&>span]:flex-1 [&>span]:overflow-hidden"
              >
                <SelectValue placeholder="Aucun exemple sélectionné">
                  {selectedExample && <ExampleLabel example={selectedExample} truncate />}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-80 max-w-[min(92vw,36rem)]">
                {EXAMPLE_GROUPS.map((group) => (
                  <SelectGroup key={group.id}>
                    <SelectLabel>{group.label}</SelectLabel>
                    {group.examples.map((example) => (
                      <SelectItem
                        key={example.id}
                        value={example.id}
                        className="min-h-11 [&>span:last-child]:min-w-0 [&>span:last-child]:flex-1"
                      >
                        <ExampleLabel example={example} />
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              dir="auto"
              rows={7}
              value={text}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(e) => {
                setText(e.target.value);
                setExampleId("");
                if (fieldError) setFieldError("");
              }}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby="message-aide message-compteur"
              placeholder="Saisissez ou collez le message à contrôler"
              className="min-h-40 text-base"
              autoComplete="off"
            />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm">
              <p id="message-aide" role="alert" className="min-w-0 font-medium text-block">
                {fieldError}
              </p>
              <p id="message-compteur" className="font-mono text-muted-foreground">
                {text.length} / {MAX_MESSAGE_LENGTH} caractères
              </p>
            </div>
          </div>

          <div className="sticky bottom-0 -mx-4 flex flex-wrap gap-3 border-t border-border bg-card px-4 py-3 md:static md:mx-0 md:border-0 md:p-0">
            <Button
              type="submit"
              className="min-h-11 flex-1 sm:flex-none"
              disabled={status === "en-cours"}
            >
              Analyser le texte
            </Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={clear}>
              Effacer
            </Button>
          </div>
        </form>

        <section
          aria-labelledby="titre-resultat"
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:p-6"
        >
          <h2 id="titre-resultat" className="text-base font-semibold">
            Résultat
          </h2>
          <div aria-live="polite" aria-atomic="true" className="flex flex-col gap-4">
            {status === "initial" && (
              <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-input p-6 text-center text-muted-foreground">
                <ShieldCheck className="size-8 text-input" aria-hidden="true" />
                <p>Le résultat de l'analyse s'affichera ici.</p>
              </div>
            )}
            {status === "en-cours" && (
              <p className="flex items-center gap-2 font-medium">
                <LoaderCircle
                  className="size-5 animate-spin text-primary motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Analyse en cours…
              </p>
            )}
            {(status === "erreur" || status === "indisponible") && (
              <div className="rounded-lg border border-block-border bg-block-surface p-4 text-block">
                <p className="font-semibold">
                  {status === "indisponible" ? "Service indisponible" : "Erreur pendant l'analyse"}
                </p>
                <p className="mt-1 text-sm">
                  {status === "indisponible"
                    ? `L'adaptateur « ${ADAPTER_LABELS[ACTIVE_ADAPTER]} » n'a pas répondu. Aucun résultat n'a été produit et aucune simulation n'a pris le relais.`
                    : "L'analyse n'a pas abouti. Aucun résultat n'a été produit."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 min-h-11"
                  onClick={() => void run()}
                >
                  Réessayer
                </Button>
              </div>
            )}
            {status === "succes" && result && <ResultCard result={result} />}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <RecentActivity limit={5} className="xl:col-span-2" />
        <TopRules />
      </div>

      <details className="group rounded-xl border border-border bg-card">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-5 font-medium">
          <Info className="size-4 text-primary" aria-hidden="true" />
          Limites de la détection
          <ChevronDown
            className="ml-auto size-4 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <ul className="list-disc space-y-1 border-t border-border px-5 py-4 pl-10 text-sm text-muted-foreground">
          <li>
            Le masquage repose sur des motifs (e-mail, téléphone marocain, CIN, suites de chiffres).
          </li>
          <li>Il peut manquer des formats inhabituels.</li>
          <li>
            Le texte saisi n'est ni enregistré ni journalisé. Utilisez uniquement des données
            fictives.
          </li>
        </ul>
      </details>
    </div>
  );
}

const SOURCE_TAGS: Record<AnalysisResult["source"], string> = {
  scenario: "Scénario de démo",
  "regles-locales": "Règles de démo",
  api: "Moteur SOUR",
};

function SessionPills() {
  const { total, byDecision } = useSessionStats();
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <span className="rounded-full border border-border bg-card px-3 py-1.5">
        <span className="font-mono font-semibold">{total}</span>{" "}
        <span className="text-muted-foreground">analyses</span>
      </span>
      <span className="rounded-full border border-warn-border bg-warn-surface px-3 py-1.5 text-warn">
        <span className="font-mono font-semibold">{byDecision.WARN}</span> à vérifier
      </span>
      <span className="rounded-full border border-block-border bg-block-surface px-3 py-1.5 text-block">
        <span className="font-mono font-semibold">{byDecision.BLOCK}</span> bloqués
      </span>
    </div>
  );
}

/** Numéro à gauche (dir="ltr"), texte de la question dans son propre élément (dir="auto"). */
function ExampleLabel({ example, truncate = false }: { example: Example; truncate?: boolean }) {
  return (
    <span dir="ltr" className="flex w-full min-w-0 items-baseline gap-2 text-left">
      {example.number && (
        <span dir="ltr" className="shrink-0 font-mono text-sm text-muted-foreground">
          {example.number}
        </span>
      )}
      <span dir="auto" className={cn("min-w-0 flex-1", truncate && "truncate")}>
        {example.label}
      </span>
    </span>
  );
}

function ResultCard({ result }: { result: AnalysisResult }) {
  return (
    <div className="flex flex-col gap-4">
      <div className={cn("rounded-lg border p-4", DECISION_STYLES[result.decision])}>
        <div className="flex flex-wrap items-center gap-3">
          <DecisionBadge decision={result.decision} className="border-current bg-card text-base" />
          <p className="text-subtitle">Score : {result.score}</p>
          <span className="ml-auto rounded-full border border-current/30 bg-card px-2.5 py-0.5 font-mono text-xs">
            {SOURCE_TAGS[result.source]}
          </span>
        </div>
        <div className="mt-4">
          <ScoreGauge score={result.score} />
        </div>
        <p className="mt-3 text-sm">Score heuristique, pas une probabilité.</p>
        {result.decision === "BLOCK" && (
          <p className="mt-2 font-semibold">Ce message n'est pas transmis au modèle de langage.</p>
        )}
        {result.decision === "WARN" && (
          <p className="mt-2 font-semibold">Message signalé à l'équipe de supervision.</p>
        )}
      </div>

      <dl className="flex flex-col gap-1 [&>dd]:mb-3 [&>dd:last-child]:mb-0">
        <dt className="text-sm text-muted-foreground">Motif</dt>
        <dd>{result.reason}</dd>

        <dt className="text-sm text-muted-foreground">Règles déclenchées</dt>
        <dd>
          {result.rules.length === 0 ? (
            "Aucune"
          ) : (
            <ul className="flex flex-col gap-1">
              {result.rules.map((r) => (
                <li key={r.id}>
                  {r.label}{" "}
                  <span className="font-mono text-sm text-muted-foreground">
                    (poids {r.weight})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </dd>

        <dt className="text-sm text-muted-foreground">Aperçu protégé</dt>
        <dd>
          <p dir="auto" className="rounded-md bg-secondary p-3 break-words whitespace-pre-wrap">
            {result.maskedPreview}
          </p>
        </dd>

        {result.requestId && (
          <>
            <dt className="text-sm text-muted-foreground">Identifiant de requête</dt>
            <dd className="font-mono">
              <bdi>{result.requestId}</bdi>
            </dd>
          </>
        )}

        {result.durationMs !== null && (
          <>
            <dt className="text-sm text-muted-foreground">Durée de traitement</dt>
            <dd className="font-mono">{result.durationMs} ms</dd>
          </>
        )}
      </dl>
    </div>
  );
}
