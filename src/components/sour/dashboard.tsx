import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  CircleCheck,
  OctagonX,
  PlayCircle,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ASSISTANTS, DECISION_LABELS, assistantLabel } from "@/lib/sour/config";
import { SCENARIO_ALLOW, SCENARIO_BLOCK, SCENARIO_WARN } from "@/lib/sour/examples";
import { detectScript } from "@/lib/sour/masking";
import { useSession } from "@/lib/sour/session";
import { analyzeLocally } from "@/lib/sour/simulation";
import type { Decision } from "@/lib/sour/types";
import { cn } from "@/lib/utils";

import { CHART_COLOR, ActivityChart, DecisionDonut } from "./charts";
import { DecisionBadge } from "./decision-badge";

const DECISIONS: Decision[] = ["ALLOW", "WARN", "BLOCK"];

function pct(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}

export function formatTime(time: number): string {
  return new Date(time).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/** Statistiques calculées uniquement à partir des analyses de la session. */
export function useSessionStats() {
  const { entries } = useSession();
  const total = entries.length;
  const byDecision = Object.fromEntries(
    DECISIONS.map((d) => [d, entries.filter((e) => e.decision === d).length]),
  ) as Record<Decision, number>;
  const ruleCounts = new Map<string, number>();
  for (const e of entries) for (const r of e.rules) ruleCounts.set(r, (ruleCounts.get(r) ?? 0) + 1);
  const topRules = [...ruleCounts.entries()].sort((a, b) => b[1] - a[1]);
  const avgScore = total === 0 ? 0 : entries.reduce((s, e) => s + e.score, 0) / total;
  return { entries, total, byDecision, topRules, avgScore };
}

/* ---------------------------------------------------------------- briques */

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <section className={cn("flex flex-col rounded-xl border border-border bg-card", className)}>
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </header>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full min-h-28 items-center justify-center rounded-lg border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

const KPI_ICONS: Record<"total" | Decision, ComponentType<{ className?: string }>> = {
  total: Activity,
  ALLOW: CircleCheck,
  WARN: TriangleAlert,
  BLOCK: OctagonX,
};

const KPI_TINT: Record<"total" | Decision, string> = {
  total: "bg-secondary text-primary",
  ALLOW: "bg-allow-surface text-allow",
  WARN: "bg-warn-surface text-warn",
  BLOCK: "bg-block-surface text-block",
};

function Kpi({
  kind,
  label,
  value,
  sub,
}: {
  kind: "total" | Decision;
  label: string;
  value: number;
  sub: string;
}) {
  const Icon = KPI_ICONS[kind];
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
        <span
          className={cn(
            "inline-flex size-9 items-center justify-center rounded-lg",
            KPI_TINT[kind],
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <dd className="flex items-baseline gap-2">
        <span className="font-mono text-3xl font-semibold tracking-tight">{value}</span>
        <span className="text-sm text-muted-foreground">{sub}</span>
      </dd>
    </div>
  );
}

/* ---------------------------------------------------------------- widgets */

export function KpiCards() {
  const { total, byDecision } = useSessionStats();
  return (
    <dl
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-label="Indicateurs de la session"
    >
      <Kpi kind="total" label="Messages analysés" value={total} sub="cette session" />
      <Kpi
        kind="ALLOW"
        label="Autorisés"
        value={byDecision.ALLOW}
        sub={`${pct(byDecision.ALLOW, total)} %`}
      />
      <Kpi
        kind="WARN"
        label="À vérifier"
        value={byDecision.WARN}
        sub={`${pct(byDecision.WARN, total)} %`}
      />
      <Kpi
        kind="BLOCK"
        label="Bloqués"
        value={byDecision.BLOCK}
        sub={`${pct(byDecision.BLOCK, total)} %`}
      />
    </dl>
  );
}

export function DecisionDistribution() {
  const { total, byDecision, avgScore } = useSessionStats();
  return (
    <Panel title="Répartition des décisions">
      <div className="flex flex-col gap-5">
        <DecisionDonut counts={byDecision} total={total} />
        <ul className="flex flex-col gap-3">
          {DECISIONS.map((d) => (
            <li key={d} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: CHART_COLOR[d] }}
                  aria-hidden="true"
                />
                <span className="font-mono font-medium">{d}</span>
                <span className="text-muted-foreground">{DECISION_LABELS[d]}</span>
              </span>
              <span className="font-mono">
                {byDecision[d]}{" "}
                <span className="text-muted-foreground">· {pct(byDecision[d], total)} %</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted-foreground">Score moyen</span>
          <span className="font-mono font-medium">{total === 0 ? "—" : avgScore.toFixed(1)}</span>
        </div>
      </div>
    </Panel>
  );
}

export function ActivityPanel() {
  const { entries } = useSessionStats();
  return (
    <Panel
      title="Activité de la session"
      className="xl:col-span-2"
      action={
        <span className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          {DECISIONS.map((d) => (
            <span key={d} className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ background: CHART_COLOR[d] }}
                aria-hidden="true"
              />
              <span className="font-mono">{d}</span>
            </span>
          ))}
        </span>
      }
    >
      {entries.length === 0 ? (
        <div className="h-64">
          <Empty>Lancez une analyse ou les scénarios de démo pour voir la courbe.</Empty>
        </div>
      ) : (
        <ActivityChart entries={entries} />
      )}
    </Panel>
  );
}

export function RecentActivity({
  limit = 6,
  className,
}: {
  limit?: number;
  className?: string | undefined;
}) {
  const { entries } = useSessionStats();
  const rows = entries.slice(0, limit);
  return (
    <Panel
      className={className}
      title="Activité récente"
      action={
        <Link
          to="/historique"
          className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-sm font-medium text-primary hover:bg-secondary"
        >
          Tout voir <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      }
    >
      {rows.length === 0 ? (
        <Empty>Les analyses apparaîtront ici.</Empty>
      ) : (
        <div className="-mx-5 -my-5 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-5 py-3 font-medium">
                  Requête
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Heure
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Assistant
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Décision
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-border">
                  <td className="px-5 py-3 font-mono">{e.id}</td>
                  <td className="px-5 py-3 font-mono text-muted-foreground">
                    {formatTime(e.time)}
                  </td>
                  <td className="px-5 py-3">{assistantLabel(e.assistantId)}</td>
                  <td className="px-5 py-3">
                    <DecisionBadge decision={e.decision} score={e.score} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

export function TopRules() {
  const { topRules } = useSessionStats();
  const max = topRules[0]?.[1] ?? 0;
  return (
    <Panel title="Règles les plus déclenchées">
      {topRules.length === 0 ? (
        <Empty>Aucune règle déclenchée.</Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {topRules.slice(0, 5).map(([rule, count]) => (
            <li key={rule} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="first-letter:uppercase">{rule}</span>
                <span className="font-mono text-muted-foreground">{count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${pct(count, max)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function AssistantTable() {
  const { entries } = useSessionStats();
  const rows = ASSISTANTS.map((a) => {
    const list = entries.filter((e) => e.assistantId === a.id);
    const count = (d: Decision) => list.filter((e) => e.decision === d).length;
    return {
      ...a,
      total: list.length,
      ALLOW: count("ALLOW"),
      WARN: count("WARN"),
      BLOCK: count("BLOCK"),
    };
  });
  return (
    <Panel title="Assistants surveillés">
      <div className="-mx-5 -my-5 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-5 py-3 font-medium">
                Assistant
              </th>
              <th scope="col" className="px-5 py-3 text-right font-medium">
                Analyses
              </th>
              <th scope="col" className="px-5 py-3 text-right font-medium">
                ALLOW
              </th>
              <th scope="col" className="px-5 py-3 text-right font-medium">
                WARN
              </th>
              <th scope="col" className="px-5 py-3 text-right font-medium">
                BLOCK
              </th>
              <th scope="col" className="px-5 py-3 text-right font-medium">
                Taux de blocage
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <th scope="row" className="px-5 py-3 text-left font-medium">
                  <span className="flex items-center gap-2">
                    <span
                      className={cn("size-2 rounded-full", r.total > 0 ? "bg-allow" : "bg-input")}
                      aria-hidden="true"
                    />
                    {r.label}
                  </span>
                </th>
                <td className="px-5 py-3 text-right font-mono">{r.total}</td>
                <td className="px-5 py-3 text-right font-mono text-allow">{r.ALLOW}</td>
                <td className="px-5 py-3 text-right font-mono text-warn">{r.WARN}</td>
                <td className="px-5 py-3 text-right font-mono text-block">{r.BLOCK}</td>
                <td className="px-5 py-3 text-right font-mono">
                  {r.total === 0 ? "—" : `${pct(r.BLOCK, r.total)} %`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/** Ajoute les trois scénarios de démonstration à la session (simulation locale). */
export function LoadDemoButton({ className }: { className?: string }) {
  const { addEntry } = useSession();
  const load = () => {
    const runs: [string, string][] = [
      [SCENARIO_ALLOW, "banque-service-client"],
      [SCENARIO_WARN, "agence-faq-interne"],
      [SCENARIO_BLOCK, "banque-cartes"],
    ];
    for (const [text, assistantId] of runs) {
      const r = analyzeLocally(text);
      addEntry({
        assistantId,
        decision: r.decision,
        score: r.score,
        rules: r.rules.map((x) => x.label),
        script: detectScript(text),
        length: text.length,
      });
    }
  };
  return (
    <Button
      type="button"
      variant="outline"
      className={cn("min-h-11 gap-2", className)}
      onClick={load}
    >
      <PlayCircle className="size-4" aria-hidden="true" />
      Lancer les scénarios de démo
    </Button>
  );
}

export function AlertsSummary() {
  const { byDecision } = useSessionStats();
  const open = byDecision.WARN + byDecision.BLOCK;
  return (
    <Link
      to="/alertes"
      className="flex items-center gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
    >
      <span className="inline-flex size-10 items-center justify-center rounded-lg bg-block-surface text-block">
        <ShieldAlert className="size-5" aria-hidden="true" />
      </span>
      <span className="flex-1">
        <span className="block text-sm text-muted-foreground">Alertes ouvertes</span>
        <span className="font-mono text-2xl font-semibold">{open}</span>
      </span>
      <ArrowRight className="size-5 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}
