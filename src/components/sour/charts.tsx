import { Bot, OctagonX, ShieldCheck, User } from "lucide-react";
import type { ComponentType } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { DECISION_LABELS } from "@/lib/sour/config";
import type { Decision, HistoryEntry } from "@/lib/sour/types";
import { cn } from "@/lib/utils";

export const DECISIONS: Decision[] = ["ALLOW", "WARN", "BLOCK"];

/** Couleurs de graphique (variables CSS du thème). */
export const CHART_COLOR: Record<Decision, string> = {
  ALLOW: "var(--allow)",
  WARN: "var(--warn-border)",
  BLOCK: "var(--block)",
};

/* ------------------------------------------------------------- Donut */

export function DecisionDonut({
  counts,
  total,
}: {
  counts: Record<Decision, number>;
  total: number;
}) {
  const data = DECISIONS.map((d) => ({ name: d, value: counts[d] }));
  return (
    <div
      className="relative mx-auto size-44"
      role="img"
      aria-label={DECISIONS.map((d) => `${DECISION_LABELS[d]} : ${counts[d]}`).join(", ")}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={total === 0 ? [{ name: "vide", value: 1 }] : data}
            dataKey="value"
            innerRadius="72%"
            outerRadius="100%"
            paddingAngle={total === 0 ? 0 : 2}
            stroke="none"
            isAnimationActive={false}
          >
            {total === 0 ? (
              <Cell fill="var(--secondary)" />
            ) : (
              data.map((d) => <Cell key={d.name} fill={CHART_COLOR[d.name as Decision]} />)
            )}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-semibold">{total}</span>
        <span className="text-xs text-muted-foreground">analyses</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ Activité (aire) */

/** Cumul des décisions au fil des analyses de la session, dans l'ordre chronologique. */
export function ActivityChart({ entries }: { entries: HistoryEntry[] }) {
  const ordered = [...entries].reverse();
  let a = 0;
  let w = 0;
  let b = 0;
  const data = [{ label: "Début", ALLOW: 0, WARN: 0, BLOCK: 0 }].concat(
    ordered.map((e) => {
      if (e.decision === "ALLOW") a += 1;
      else if (e.decision === "WARN") w += 1;
      else b += 1;
      return { label: e.id, ALLOW: a, WARN: w, BLOCK: b };
    }),
  );
  return (
    <div
      className="h-64 w-full"
      role="img"
      aria-label="Évolution cumulée des décisions pendant la session"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <defs>
            {DECISIONS.map((d) => (
              <linearGradient key={d} id={`fill-${d}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLOR[d]} stopOpacity={0.35} />
                <stop offset="100%" stopColor={CHART_COLOR[d]} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            stroke="var(--muted-foreground)"
          />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--card)",
              fontSize: 13,
            }}
          />
          {DECISIONS.map((d) => (
            <Area
              key={d}
              type="monotone"
              dataKey={d}
              name={`${d} · ${DECISION_LABELS[d]}`}
              stackId="1"
              stroke={CHART_COLOR[d]}
              strokeWidth={2}
              fill={`url(#fill-${d})`}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ------------------------------------------------- Schéma du parcours */

type Node = { icon: ComponentType<{ className?: string }>; title: string; sub: string };

const NODES: Node[] = [
  { icon: User, title: "Utilisateur", sub: "Message reçu" },
  { icon: ShieldCheck, title: "SOUR", sub: "Analyse · masquage" },
  { icon: Bot, title: "Assistant IA", sub: "Modèle de langage" },
];

/**
 * Schéma « utilisateur → SOUR → modèle ». Sans décision : neutre.
 * ALLOW/WARN : le message atteint le modèle. BLOCK : il s'arrête chez SOUR.
 */
export function MessageFlow({ decision }: { decision: Decision | null }) {
  const reached = (i: number) => decision === null || decision !== "BLOCK" || i < 2;
  const tone =
    decision === null
      ? "border-border text-muted-foreground"
      : decision === "BLOCK"
        ? "border-block-border text-block"
        : decision === "WARN"
          ? "border-warn-border text-warn"
          : "border-allow-border text-allow";
  const line = (i: number) =>
    decision === null
      ? "bg-border"
      : decision === "BLOCK" && i === 1
        ? "bg-[repeating-linear-gradient(90deg,var(--block)_0_6px,transparent_6px_12px)]"
        : decision === "BLOCK"
          ? "bg-block"
          : decision === "WARN"
            ? "bg-warn-border"
            : "bg-allow";

  return (
    <ol className="flex items-start" aria-label="Parcours du message">
      {NODES.map((n, i) => (
        <li key={n.title} className={cn("flex items-start", i < NODES.length - 1 && "flex-1")}>
          <div
            className={cn(
              "relative flex w-20 shrink-0 flex-col items-center gap-1.5 text-center sm:w-36",
              !reached(i) && "opacity-40",
            )}
          >
            <span
              className={cn(
                "inline-flex size-12 items-center justify-center rounded-xl border-2 bg-card",
                i === 1 ? tone : "border-border text-foreground",
              )}
            >
              <n.icon className="size-6" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold">{n.title}</span>
            <span className="text-xs text-muted-foreground">{n.sub}</span>
            {i === 2 && decision === "BLOCK" && (
              <span className="sr-only">Message non transmis au modèle de langage</span>
            )}
          </div>
          {i < NODES.length - 1 && (
            <div className="relative mx-1 mt-6 h-0.5 flex-1">
              <div className={cn("absolute inset-0 rounded-full", line(i))} />
              {decision === "BLOCK" && i === 1 && (
                <OctagonX
                  className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-card text-block"
                  aria-hidden="true"
                />
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------ Jauge du score */

/** Échelle 0 → 4+ avec les seuils ALLOW (0–1), WARN (2), BLOCK (3+). */
export function ScoreGauge({ score }: { score: number }) {
  const max = 5;
  const pos = Math.min(score, max) / max;
  const segs: { d: Decision; from: number; to: number; label: string }[] = [
    { d: "ALLOW", from: 0, to: 2, label: "0–1" },
    { d: "WARN", from: 2, to: 3, label: "2" },
    { d: "BLOCK", from: 3, to: max, label: "3+" },
  ];
  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      <div className="relative h-2.5">
        <div className="absolute inset-0 flex gap-1 overflow-hidden rounded-full">
          {segs.map((s) => (
            <span
              key={s.d}
              className="h-full opacity-80"
              style={{ flex: s.to - s.from, background: CHART_COLOR[s.d] }}
            />
          ))}
        </div>
        <span
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-foreground shadow"
          style={{ left: `${Math.max(pos, 0.02) * 100}%` }}
        />
      </div>
      <div className="flex gap-1 font-mono text-xs text-muted-foreground">
        {segs.map((s) => (
          <span key={s.d} style={{ flex: s.to - s.from }}>
            {s.d} {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
