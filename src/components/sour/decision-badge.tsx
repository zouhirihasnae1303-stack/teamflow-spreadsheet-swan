import { CircleCheck, OctagonX, TriangleAlert } from "lucide-react";

import { DECISION_LABELS } from "@/lib/sour/config";
import type { Decision } from "@/lib/sour/types";
import { cn } from "@/lib/utils";

export const DECISION_STYLES: Record<Decision, string> = {
  ALLOW: "bg-allow-surface text-allow border-allow-border",
  WARN: "bg-warn-surface text-warn border-warn-border",
  BLOCK: "bg-block-surface text-block border-block-border",
};

const ICONS = { ALLOW: CircleCheck, WARN: TriangleAlert, BLOCK: OctagonX };

/** La couleur n'est jamais seule : code, mot et (si fourni) score. */
export function DecisionBadge({
  decision,
  score,
  className,
}: {
  decision: Decision;
  score?: number;
  className?: string;
}) {
  const Icon = ICONS[decision];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-sm font-semibold whitespace-nowrap",
        DECISION_STYLES[decision],
        className,
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="font-mono">{decision}</span>
      <span>« {DECISION_LABELS[decision]} »</span>
      {score !== undefined && <span className="font-mono">· score {score}</span>}
    </span>
  );
}
