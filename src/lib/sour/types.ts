export type Decision = "ALLOW" | "WARN" | "BLOCK";

export type AdapterId = "simulation" | "api";

export type TriggeredRule = {
  id: string;
  label: string;
  weight: number;
};

/** Origine du résultat, affichée telle quelle dans la carte de résultat. */
export type ResultSource = "scenario" | "regles-locales" | "api";

export type AnalysisResult = {
  decision: Decision;
  score: number;
  reason: string;
  rules: TriggeredRule[];
  /** Aperçu masqué : affiché uniquement dans la carte courante, jamais conservé. */
  maskedPreview: string;
  /** null quand l'adaptateur ne fournit pas la valeur (affiché « non fourni »). */
  requestId: string | null;
  durationMs: number | null;
  source: ResultSource;
};

/** Métadonnées non sensibles conservées en mémoire pour la session. Jamais le texte. */
export type HistoryEntry = {
  id: string;
  time: number;
  assistantId: string;
  decision: Decision;
  score: number;
  rules: string[];
  script: string;
  length: number;
};

export type AdapterErrorKind = "indisponible" | "erreur";

export class AdapterError extends Error {
  kind: AdapterErrorKind;
  constructor(kind: AdapterErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}
