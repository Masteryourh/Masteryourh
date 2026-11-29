import type { ModuleId } from "../ica/vama/pages.ts";

/** Machetele de referință (#131, #135) pe modul / pagină. Sunt ilustrative: nu conțin date reale. */
const BY_MODULE: Record<ModuleId, string> = {
  M01: "19-website", M02: "01-master-home", M03: "05-manager-local", M04: "06-gospodar", M05: "07-client", M06: "08-curier",
  M07: "09-investitor", M08: "10-asistent", M09: "11-aprovizionare", M10: "12-contabilitate", M11: "13-calitate", M12: "14-agenti-ai",
  M13: "15-manager-regional", M14: "16-customer-care", M15: "17-marketing", M16: "18-juridic",
};
const BY_PAGE: Record<string, string> = { A07: "02-financiar", A19: "03-vama", Q02: "20-controale", Q03: "20-controale", W01: "19-website" };
const SPECIAL: Record<string, string> = { builder: "04-interface-builder", audit: "22-master-audit", control: "24-project-control", simulare: "23-simulation-center", impact: "21-impact-public", vama: "03-vama" };

export function mocheta(module: ModuleId | null, pageId?: string | null, special?: string | null): string | null {
  const name = (special && SPECIAL[special]) || (pageId && BY_PAGE[pageId]) || (module && BY_MODULE[module]) || null;
  return name ? `/master/machete/${name}.jpg` : null;
}
