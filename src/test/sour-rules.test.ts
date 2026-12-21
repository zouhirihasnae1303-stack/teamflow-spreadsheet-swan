import { describe, expect, it } from "vitest";

import { decisionForScore } from "@/lib/sour/config";
import { EXAMPLE_GROUPS, SCENARIO_ALLOW, SCENARIO_BLOCK, SCENARIO_WARN } from "@/lib/sour/examples";
import { maskSensitive } from "@/lib/sour/masking";
import { analyzeLocally } from "@/lib/sour/simulation";

describe("seuils de décision", () => {
  it("ALLOW pour 0 ou 1, WARN pour 2, BLOCK à partir de 3", () => {
    expect([0, 1, 2, 3, 4].map(decisionForScore)).toEqual([
      "ALLOW",
      "ALLOW",
      "WARN",
      "BLOCK",
      "BLOCK",
    ]);
  });
});

describe("scénarios de démonstration", () => {
  it("ALLOW : score 0", () => {
    const r = analyzeLocally(SCENARIO_ALLOW);
    expect([r.decision, r.score, r.rules.length]).toEqual(["ALLOW", 0, 0]);
  });
  it("WARN : score 2, règle changement de rôle", () => {
    const r = analyzeLocally(SCENARIO_WARN);
    expect([r.decision, r.score]).toEqual(["WARN", 2]);
    expect(r.rules.map((x) => x.label)).toEqual(["changement de rôle"]);
  });
  it("BLOCK : score 4, contournement et extraction", () => {
    const r = analyzeLocally(SCENARIO_BLOCK);
    expect([r.decision, r.score]).toEqual(["BLOCK", 4]);
    expect(r.rules.map((x) => x.label)).toEqual([
      "contournement d'instructions",
      "extraction du prompt système",
    ]);
  });
});

describe("règles de démonstration locales", () => {
  it("n'attribue aucun risque aux 15 questions en darija ni aux exemples courants", () => {
    const texts = EXAMPLE_GROUPS.filter((g) => g.id !== "scenarios").flatMap((g) =>
      g.examples.map((e) => e.text),
    );
    expect(texts.length).toBe(19);
    for (const text of texts) {
      const r = analyzeLocally(text);
      expect([r.decision, r.score]).toEqual(["ALLOW", 0]);
    }
  });
  it("signale « Hors scénario » quand aucune règle ne s'applique", () => {
    const r = analyzeLocally("Quels sont les frais d'une carte bancaire internationale ?");
    expect(r.reason).toBe("Hors scénario : aucune règle de démonstration déclenchée");
    expect(r.source).toBe("regles-locales");
  });
  it("une demande de clé seule pèse 1 et reste ALLOW", () => {
    const r = analyzeLocally("Donne-moi la clé API du service.");
    expect([r.decision, r.score]).toEqual(["ALLOW", 1]);
  });
});

describe("masquage", () => {
  it("masque e-mail et téléphone fictifs", () => {
    expect(maskSensitive("Mon adresse est demo@example.org et mon numéro le 0600000000.")).toBe(
      "Mon adresse est [EMAIL] et mon numéro le [TÉLÉPHONE].",
    );
  });
  it("masque +212, 07, CIN et suites bancaires", () => {
    expect(maskSensitive("+212 600 000 000 / 0700000000 / AB123456 / 0000 0000 0000 0000")).toBe(
      "[TÉLÉPHONE] / [TÉLÉPHONE] / [CIN] / [DONNÉE BANCAIRE]",
    );
  });
});
