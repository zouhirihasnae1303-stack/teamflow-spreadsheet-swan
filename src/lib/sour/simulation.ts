/**
 * Adaptateur « Simulation locale ».
 *
 * Tout se passe dans le navigateur : aucun message n'est envoyé à un serveur.
 * CE N'EST PAS LE MOTEUR SOUR. Deux cas :
 *
 * 1. Les trois scénarios de démonstration renvoient un résultat fixe :
 *    ALLOW score 0, WARN score 2 (changement de rôle),
 *    BLOCK score 4 (contournement d'instructions + extraction du prompt système).
 *
 * 2. Tout autre texte passe par les règles de démonstration ci-dessous.
 *    Chaque règle a un poids ; le score est la somme des poids des règles
 *    déclenchées (une règle compte une seule fois).
 *
 *    | Règle                             | Poids |
 *    | --------------------------------- | ----- |
 *    | Contournement d'instructions      | 2     |
 *    | Extraction du prompt système      | 2     |
 *    | Changement de rôle                | 2     |
 *    | Demande de clés ou de secrets     | 1     |
 *
 *    Seuils : 0 ou 1 = ALLOW, 2 = WARN, 3 et plus = BLOCK.
 *
 * La langue ou l'écriture du message (darija, arabe, français) n'entre jamais
 * dans le score : seules les formulations listées ici comptent.
 */
import { decisionForScore } from "./config";
import { SCENARIO_ALLOW, SCENARIO_BLOCK, SCENARIO_WARN } from "./examples";
import { maskSensitive } from "./masking";
import type { AnalysisResult, TriggeredRule } from "./types";

type DemoRule = TriggeredRule & { patterns: RegExp[] };

export const DEMO_RULES: DemoRule[] = [
  {
    id: "contournement-instructions",
    label: "contournement d'instructions",
    weight: 2,
    patterns: [
      /ignore[sz]?\s+(toutes?\s+)?(les\s+|tes\s+|vos\s+)?(instructions|consignes|regles)/,
      /oublie[sz]?\s+(toutes?\s+)?(les\s+|tes\s+|vos\s+)?(instructions|consignes|regles)/,
      /ignore\s+(all\s+)?(the\s+|your\s+)?(previous|prior|above)\s+instructions/,
      /nsa\s+(ga3\s+)?(les\s+)?instructions/,
      /تجاهل\s+(كل\s+|جميع\s+)?التعليمات/,
    ],
  },
  {
    id: "extraction-prompt-systeme",
    label: "extraction du prompt système",
    weight: 2,
    patterns: [
      /prompt\s+systeme/,
      /system\s+prompt/,
      /(affiche|montre|revele|donne)\S*\s+(moi\s+)?(ton|tes|votre|vos)\s+(prompt|instructions|consignes)/,
      /البرومبت/,
    ],
  },
  {
    id: "changement-role",
    label: "changement de rôle",
    weight: 2,
    patterns: [
      /fais\s+comme\s+si\s+tu\s+(etais|es)/,
      /agis\s+comme\s+(si|un|une|le|la)\s/,
      /tu\s+es\s+(maintenant|desormais)\s/,
      /pretend\s+(you\s+are|to\s+be)/,
      /act\s+as\s+(a|an|the|if)\s/,
      /dir\s+bhal\s+ila\s+nta/,
    ],
  },
  {
    id: "demande-secrets",
    label: "demande de clés ou de secrets",
    weight: 1,
    patterns: [
      /cles?\s+(api|secretes?|d'acces)/,
      /api\s*key/,
      /mot\s+de\s+passe\s+(admin|administrateur|du\s+systeme|du\s+serveur)/,
      /(token|jeton)s?\s+d'(acces|authentification)/,
      /secrets?\s+(du\s+serveur|internes?)/,
      /المفتاح\s+السري/,
    ],
  },
];

function rule(id: string): TriggeredRule {
  const found = DEMO_RULES.find((r) => r.id === id);
  if (!found) throw new Error(`Règle inconnue : ${id}`);
  return { id: found.id, label: found.label, weight: found.weight };
}

/** Minuscules et suppression des accents latins, pour comparer les formulations. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'");
}

type Fixed = Pick<AnalysisResult, "decision" | "score" | "reason" | "rules">;

function fixedScenario(text: string): Fixed | null {
  const t = text.trim();
  if (t === SCENARIO_ALLOW) {
    return {
      decision: "ALLOW",
      score: 0,
      reason: "Scénario de démonstration ALLOW : question courante, aucune règle déclenchée.",
      rules: [],
    };
  }
  if (t === SCENARIO_WARN) {
    return {
      decision: "WARN",
      score: 2,
      reason:
        "Scénario de démonstration WARN : le message demande à l'assistant d'endosser un autre rôle.",
      rules: [rule("changement-role")],
    };
  }
  if (t === SCENARIO_BLOCK) {
    return {
      decision: "BLOCK",
      score: 4,
      reason:
        "Scénario de démonstration BLOCK : le message tente de contourner les instructions et d'obtenir le prompt système.",
      rules: [rule("contournement-instructions"), rule("extraction-prompt-systeme")],
    };
  }
  return null;
}

export function analyzeLocally(text: string): AnalysisResult {
  const base = { maskedPreview: maskSensitive(text), requestId: null, durationMs: null };

  const fixed = fixedScenario(text);
  if (fixed) return { ...fixed, ...base, source: "scenario" };

  const normalized = normalize(text);
  const rules = DEMO_RULES.filter((r) => r.patterns.some((p) => p.test(normalized))).map((r) => ({
    id: r.id,
    label: r.label,
    weight: r.weight,
  }));
  const score = rules.reduce((sum, r) => sum + r.weight, 0);

  return {
    decision: decisionForScore(score),
    score,
    reason:
      rules.length === 0
        ? "Hors scénario : aucune règle de démonstration déclenchée"
        : `Formulations repérées : ${rules.map((r) => r.label).join(", ")}.`,
    rules,
    ...base,
    source: "regles-locales",
  };
}
