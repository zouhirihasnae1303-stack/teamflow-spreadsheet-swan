import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ASSISTANTS, DECISION_LABELS, assistantLabel } from "@/lib/sour/config";
import { useSession } from "@/lib/sour/session";
import type { Decision, HistoryEntry } from "@/lib/sour/types";

import { DecisionBadge } from "./decision-badge";

export type HistoryFilters = { decision?: string; assistant?: string };

const ALL = "tous";

function formatTime(time: number): string {
  return new Date(time).toLocaleTimeString("fr-FR");
}

export function EntryDetails({ entry }: { entry: HistoryEntry }) {
  const rows: [string, React.ReactNode][] = [
    ["Identifiant", <span className="font-mono">{entry.id}</span>],
    ["Heure", <span className="font-mono">{formatTime(entry.time)}</span>],
    ["Assistant", assistantLabel(entry.assistantId)],
    ["Décision", <DecisionBadge decision={entry.decision} score={entry.score} />],
    ["Règles déclenchées", entry.rules.length > 0 ? entry.rules.join(", ") : "Aucune"],
    ["Écriture détectée", entry.script],
    ["Longueur du message", `${entry.length} caractères`],
  ];
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-[180px_minmax(0,1fr)]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-base">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HistoryView({
  filters,
  onFiltersChange,
  decisions,
  emptyTitle,
  emptyText,
  detailTitle,
}: {
  filters: HistoryFilters;
  onFiltersChange: (next: HistoryFilters) => void;
  decisions: Decision[];
  emptyTitle: string;
  emptyText: string;
  detailTitle: string;
}) {
  const { entries, reset } = useSession();
  const [selected, setSelected] = useState<HistoryEntry | null>(null);

  const decision = decisions.find((d) => d === filters.decision);
  const assistant = ASSISTANTS.find((a) => a.id === filters.assistant)?.id;

  const scoped = entries.filter((e) => decisions.includes(e.decision));
  const rows = scoped.filter(
    (e) => (!decision || e.decision === decision) && (!assistant || e.assistantId === assistant),
  );

  const update = (key: keyof HistoryFilters, value: string) => {
    const next: HistoryFilters = { ...filters };
    if (value === ALL) delete next[key];
    else next[key] = value;
    onFiltersChange(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Label htmlFor="filtre-decision">Filtrer par décision</Label>
          <Select value={decision ?? ALL} onValueChange={(v) => update("decision", v)}>
            <SelectTrigger id="filtre-decision" className="min-h-11 w-full">
              <SelectValue>
                {decision ? `${decision} — ${DECISION_LABELS[decision]}` : "Toutes les décisions"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Toutes les décisions</SelectItem>
              {decisions.map((d) => (
                <SelectItem key={d} value={d}>
                  {d} — {DECISION_LABELS[d]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Label htmlFor="filtre-assistant">Filtrer par assistant</Label>
          <Select value={assistant ?? ALL} onValueChange={(v) => update("assistant", v)}>
            <SelectTrigger id="filtre-assistant" className="min-h-11 w-full">
              <SelectValue>
                {assistant ? assistantLabel(assistant) : "Tous les assistants"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tous les assistants</SelectItem>
              {ASSISTANTS.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={reset}
          disabled={entries.length === 0}
        >
          Réinitialiser la session
        </Button>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {rows.length} résultat{rows.length > 1 ? "s" : ""} affiché{rows.length > 1 ? "s" : ""} sur{" "}
        {scoped.length}.
      </p>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-input bg-card p-8 text-center">
          <h2 className="text-subtitle">
            {scoped.length === 0 ? emptyTitle : "Aucun résultat pour ces filtres"}
          </h2>
          <p className="mx-auto mt-2 max-w-prose text-muted-foreground">
            {scoped.length === 0
              ? emptyText
              : "Modifiez les filtres pour afficher d'autres analyses de la session."}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((e) => (
            <li
              key={e.id}
              className="grid grid-cols-1 items-start gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-[88px_88px_minmax(0,1fr)_auto_auto]"
            >
              <span className="font-mono text-sm">{e.id}</span>
              <span className="font-mono text-sm text-muted-foreground">{formatTime(e.time)}</span>
              <span className="min-w-0">
                <span className="block break-words">{assistantLabel(e.assistantId)}</span>
                <span className="mt-1 block text-sm break-words text-muted-foreground">
                  {e.rules.length > 0
                    ? `Règles : ${e.rules.join(", ")}`
                    : "Aucune règle déclenchée"}
                </span>
              </span>
              <DecisionBadge decision={e.decision} score={e.score} className="justify-self-start" />
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => setSelected(e)}
                aria-label={`Voir le détail de ${e.id}`}
              >
                Voir le détail
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detailTitle}</DialogTitle>
            <DialogDescription>
              Métadonnées uniquement : le texte du message n'est jamais conservé.
            </DialogDescription>
          </DialogHeader>
          {selected && <EntryDetails entry={selected} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
