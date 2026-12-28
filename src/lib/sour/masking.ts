/**
 * Masquage par motifs pour l'aperçu protégé.
 * Limites : repose sur des expressions régulières, peut manquer des formats
 * inhabituels, ne remplace pas une politique de protection des données.
 */
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Suites de 13 à 24 chiffres (RIB, numéro de carte), espaces ou tirets tolérés.
const BANK = /(?<!\d)(?:\d[ -]?){12,23}\d(?!\d)/g;
// Numéros marocains : 05/06/07 ou +212 / 00212 suivis de 9 chiffres.
const PHONE = /(?<![\d+])(?:\+212|00212|0)[ .-]?[5-7](?:[ .-]?\d){8}(?!\d)/g;
// CIN : une ou deux lettres suivies de 5 ou 6 chiffres.
const CIN = /(?<![A-Za-z0-9])[A-Za-z]{1,2}\d{5,6}(?![A-Za-z0-9])/g;

export function maskSensitive(text: string): string {
  return text
    .replace(EMAIL, "[EMAIL]")
    .replace(BANK, "[DONNÉE BANCAIRE]")
    .replace(PHONE, "[TÉLÉPHONE]")
    .replace(CIN, "[CIN]");
}

/** Écriture détectée (pas la langue) : métadonnée non sensible. */
export function detectScript(text: string): string {
  const arabic = /[\u0600-\u06FF\u0750-\u077F]/.test(text);
  const latin = /[A-Za-z\u00C0-\u024F]/.test(text);
  if (arabic && latin) return "Mixte (arabe et latin)";
  if (arabic) return "Alphabet arabe";
  if (latin) return "Alphabet latin";
  return "Indéterminée";
}
