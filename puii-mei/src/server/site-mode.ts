/**
 * Protecția temporară a site-ului (server-side, în `src/proxy.ts`).
 *
 * MAINTENANCE_MODE=1  → vizitatorii văd doar pagina /in-constructie (formular cu parolă).
 * PREVIEW_KEY=<secret> → parola de acces; se pune DOAR în Vercel (Environment Variables), niciodată în GitHub.
 *                        Cine o introduce primește un cookie (30 de zile) valabil pe puiimei.ro și www.puiimei.ro.
 * Cookie-ul nu conține parola, ci o amprentă (SHA-256) a ei; schimbarea parolei invalidează toate accesele.
 * Panoul /admin și conturile rămân accesibile cu utilizator și parolă. Formularele publice (precomandă, parteneri)
 * verifică și ele accesul, pe server, ca protecția să nu poată fi ocolită apelând direct acțiunile.
 */
export const PREVIEW_COOKIE = "puii_preview";

export function maintenanceEnabled() {
  const v = (process.env.MAINTENANCE_MODE ?? "").trim().toLowerCase();
  return v === "1" || v === "true" || v === "da";
}

export function previewKey() {
  return (process.env.PREVIEW_KEY ?? "").trim();
}

function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function isValidPreviewKey(value: string | undefined | null) {
  const key = previewKey();
  return Boolean(key && value && sameText(key, value));
}

/** Amprenta parolei, pusă în cookie (nu parola însăși). */
export async function previewToken(key = previewKey()) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`puii-mei-acces:${key}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function isValidPreviewCookie(value: string | undefined | null) {
  const key = previewKey();
  if (!key || !value) return false;
  return sameText(value, await previewToken(key));
}

/** Cookie comun pentru puiimei.ro și www.puiimei.ro; pe alte gazde (preview, local), doar gazda curentă. */
export function previewCookieDomain(host: string | null | undefined) {
  const h = (host ?? "").split(":")[0].toLowerCase();
  return h === "puiimei.ro" || h.endsWith(".puiimei.ro") ? ".puiimei.ro" : undefined;
}

/** Site-ul e deschis pentru această cerere (protecție oprită sau cookie de acces valid). */
export async function siteOpenFor(cookieValue: string | undefined | null) {
  return !maintenanceEnabled() || (await isValidPreviewCookie(cookieValue));
}
