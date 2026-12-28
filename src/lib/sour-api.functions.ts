/**
 * Adaptateur « API SOUR » — DÉSACTIVÉ par défaut (voir ACTIVE_ADAPTER dans src/lib/sour/config.ts).
 *
 * Le moteur réel est un service Python/FastAPI (V6) qui expose /v1/detect et
 * /v1/proxy/chat/completions. Le format des échanges et l'authentification ne
 * sont pas encore fournis : rien n'est déduit ici, aucun appel n'est émis.
 *
 * Variables de configuration côté serveur (secrets, vides pour l'instant) :
 *   - SOUR_API_URL : adresse de base du service
 *   - SOUR_API_KEY : clé d'accès (jamais dans le code client ni dans le dépôt)
 *
 * À faire quand l'intégration sera confirmée :
 *   1. appeler `${SOUR_API_URL}/v1/detect` avec le format et l'en-tête d'authentification fournis ;
 *   2. traduire la réponse en décision, score, règles, identifiant de requête et durée ;
 *   3. sur erreur réseau, 401, 429 ou 5xx : renvoyer { ok: false, kind: "indisponible" }.
 *      Ne jamais basculer vers la simulation.
 *   4. Parcours avec génération (/v1/proxy/chat/completions) : un message BLOCK
 *      n'est jamais transmis au modèle de langage.
 *
 * Ne jamais journaliser le texte du message ni la clé.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const input = z.object({
  assistantId: z.string().min(1).max(100),
  text: z.string().min(1).max(2000),
});

export type SourApiResponse = {
  ok: false;
  kind: "non-configure" | "indisponible";
};

export const detectViaSourApi = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async (): Promise<SourApiResponse> => {
    const url = process.env["SOUR_API_URL"];
    const key = process.env["SOUR_API_KEY"];
    if (!url || !key) return { ok: false, kind: "non-configure" };
    // Format des échanges non fourni : aucun appel n'est émis tant qu'il n'est pas confirmé.
    return { ok: false, kind: "indisponible" };
  });
