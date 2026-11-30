/**
 * Limita comercială (B11.7, decizie fondator): precomenzile se acceptă doar în zona limitrofă creșterii, implicit
 * 80 km RUTIERI gospodărie–destinație (nu linie dreaptă), configurabil în MASTER. Dacă distanța rutieră lipsește,
 * eligibilitatea NU se confirmă automat. Funcție pură; verificarea pe server o folosește la ofertare / confirmare / realocare.
 */
export const DEFAULT_LIMIT_KM = 80;
export type DistanceCheck = "eligibil" | "peste-limita" | "fara-ruta";

export function checkDistance(roadKm: number | null | undefined, limitKm = DEFAULT_LIMIT_KM): DistanceCheck {
  if (roadKm === null || roadKm === undefined || !Number.isFinite(roadKm) || roadKm < 0) return "fara-ruta";
  return roadKm <= limitKm ? "eligibil" : "peste-limita";
}
