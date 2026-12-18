import { DECISION_LABELS } from "@/lib/sour/config";
import { useSession } from "@/lib/sour/session";
import type { Decision } from "@/lib/sour/types";
import { cn } from "@/lib/utils";

import { DECISION_STYLES } from "./decision-badge";

const DECISIONS: Decision[] = ["ALLOW", "WARN", "BLOCK"];

export function SessionCounters() {
  const { entries } = useSession();
  return (
    <section aria-label="Compteurs de la session en cours">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-sm text-muted-foreground">Total des analyses</dt>
          <dd className="font-mono text-title">{entries.length}</dd>
        </div>
        {DECISIONS.map((d) => (
          <div key={d} className={cn("rounded-xl border p-4", DECISION_STYLES[d])}>
            <dt className="text-sm font-semibold">
              <span className="font-mono">{d}</span> — {DECISION_LABELS[d]}
            </dt>
            <dd className="font-mono text-title">{entries.filter((e) => e.decision === d).length}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-muted-foreground">
        Compteurs de la session en cours uniquement. Ils repartent de zéro au rechargement de la page.
      </p>
    </section>
  );
}
