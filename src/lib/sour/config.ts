import type { AdapterId, Decision } from "./types";

/**
 * Adaptateur actif. « simulation » par défaut.
 * Ne passer à « api » qu'une fois l'URL, le format des échanges et
 * l'authentification du moteur SOUR fournis (voir src/lib/sour-api.functions.ts).
 */
export const ACTIVE_ADAPTER = "simulation" as AdapterId;

/** Parcours avec génération (/v1/proxy/chat/completions) : désactivé tant que l'intégration n'est pas confirmée. */
export const PROXY_GENERATION_ENABLED = false;

export const MAX_MESSAGE_LENGTH = 2000;

export const ASSISTANTS = [
  { id: "banque-service-client", label: "Assistant Banque — Service client" },
  { id: "banque-cartes", label: "Assistant Banque — Cartes" },
  { id: "agence-faq-interne", label: "Assistant Agence — FAQ interne" },
] as const;

export function assistantLabel(id: string): string {
  return ASSISTANTS.find((a) => a.id === id)?.label ?? id;
}

export const DECISION_LABELS: Record<Decision, string> = {
  ALLOW: "Autorisé",
  WARN: "À vérifier",
  BLOCK: "Bloqué",
};

/** Seuils : ALLOW pour 0 ou 1, WARN pour 2, BLOCK à partir de 3. */
export function decisionForScore(score: number): Decision {
  if (score >= 3) return "BLOCK";
  if (score === 2) return "WARN";
  return "ALLOW";
}

export const ADAPTER_LABELS: Record<AdapterId, string> = {
  simulation: "Simulation locale",
  api: "API SOUR",
};
