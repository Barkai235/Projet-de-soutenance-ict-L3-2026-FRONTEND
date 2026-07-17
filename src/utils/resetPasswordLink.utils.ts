/** Extrait le token depuis une URL ou une chaîne collée (identique au mobile). */
export function extractResetTokenFromInput(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  const fromQuery = s.match(/[?&]token=([^&#'"\s]+)/i);
  if (fromQuery) {
    try {
      return decodeURIComponent(fromQuery[1]);
    } catch {
      return fromQuery[1];
    }
  }
  if (/^[a-f0-9]{64}$/i.test(s)) return s;
  if (s.length >= 32 && /^[a-f0-9]+$/i.test(s)) return s;
  return null;
}
