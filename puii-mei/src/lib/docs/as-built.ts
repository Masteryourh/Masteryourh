/**
 * Documentația AS-BUILT generată din cod (regula fondatorului 30.11.2026: nicio modificare funcțională fără
 * actualizarea documentației). Pur: aceleași surse ca aplicația (turnul ICA, registrul VAMA, conturile DEMO, rutele).
 * Un test unitar verifică faptul că fișierele din docs/documentation-center sunt la zi cu codul.
 */
import { TABLES } from "../ica/turn/spec.ts";
import { MODULES, PAGES, type ModuleId } from "../ica/vama/pages.ts";

const HEAD = (t: string) => `# ${t}\n\n> Generat din cod (\`npm run docs:as-built\`). Nu se editează manual; un test verifică să fie la zi.\n`;

export function dbDictionary(): string {
  const out = [HEAD("D09 — Dicționarul bazei de date (as-built, turnul ICA)"),
    "Fiecare colecție e un tabel tipizat într-un compartiment (schemă). Cheile nemapate stau în `extra jsonb`; documentul original se reconstruiește cu `extra || jsonb_strip_nulls(coloane)`. Compatibilitate: VIEW `public.documents` cu triggere INSTEAD OF. Auditul: `public.audit_events` (doar adăugare).\n"];
  for (const s of TABLES) {
    out.push(`## ${s.table} — colecția \`${s.collection}\`\n`);
    out.push("| Cheie JSON | Coloană | Tip | Legătură |\n|---|---|---|---|");
    out.push(`| id | id | text | cheie primară${s.idRef ? `, FK ${s.idRef}` : ""} |`);
    for (const c of s.cols) out.push(`| ${c.key} | ${c.col} | ${c.type}${c.unique ? " (unic)" : ""} | ${c.ref ?? ""} |`);
    out.push("");
  }
  return out.join("\n");
}

export function routesByModule(): string {
  const out = [HEAD("D08 — Rutele aplicației pe module (as-built, registrul VAMA)"),
    "Starea fiecărei pagini: **as-built** = ecran real în aplicație; **parțial** = există o parte; **lipsă** = doar în MASTER (date demo). Consola MASTER: `/master` (doar admin), pagina unei mufe: `/master/<modul>/<pagină>`.\n"];
  for (const m of Object.keys(MODULES) as ModuleId[]) {
    out.push(`## ${m} ${MODULES[m].name}\n`);
    out.push("| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |\n|---|---|---|---|---|");
    for (const p of PAGES.filter((x) => x.module === m)) out.push(`| ${p.id} | ${p.title} | ${p.status} | ${p.routes.map((r) => `\`${r}\``).join(", ") || "—"} | ${p.mufe.map((x) => x.socket).join(", ")} |`);
    out.push("");
  }
  return out.join("\n");
}

export const ROLES_AS_BUILT: { role: string; label: string; home: string; help: string; manual: string }[] = [
  { role: "admin", label: "Administrator", home: "/admin (+ consola /master)", help: "/master/docs", manual: "M02_Administrator.md, MASTER.md" },
  { role: "manager-zonal", label: "Manager zonal", home: "/cont/manager", help: "/cont/manager/ajutor", manual: "M13_Manager_regional.md" },
  { role: "manager-local", label: "Manager local", home: "/cont/manager", help: "/cont/manager/ajutor", manual: "M03_Manager_local.md" },
  { role: "gospodar", label: "Gospodar", home: "/cont/gospodar", help: "/cont/gospodar/ajutor", manual: "M04_Gospodar.md" },
  { role: "client", label: "Client", home: "/cont/client, /comanda/<link>", help: "/cont/client/ajutor", manual: "M05_Client.md" },
  { role: "curier (fără cont)", label: "Curier", home: "/livrare/<token> (PIN pe tură)", help: "/livrare/ajutor", manual: "M06_Curier.md" },
  { role: "investitor", label: "Investitor", home: "/cont/investitor", help: "/cont/investitor/ajutor", manual: "M07_Investitor.md" },
];

export function rolesDoc(): string {
  return [HEAD("D05 — Roluri reale, adrese și Ajutor (as-built)"),
    "Aplicația are azi **un singur rol pe cont** (multi-rol = ICA pasul 3). Rolurile din machete fără rol real (asistent, financiar, inspector, medic veterinar, operator AI, customer care, marketing, juridic) se văd ca pagini MASTER, pe date demo.\n",
    "| Rol | Profil | Acasă | Ajutor | Manual (D05) |\n|---|---|---|---|---|",
    ...ROLES_AS_BUILT.map((r) => `| ${r.role} | ${r.label} | \`${r.home}\` | \`${r.help}\` | ${r.manual} |`), ""].join("\n");
}

export const AS_BUILT_FILES: Record<string, () => string> = {
  "D09_Database_Documentation/AS_BUILT_Dictionar_DB.md": dbDictionary,
  "D08_Software_Architecture/AS_BUILT_Rute_si_pagini.md": routesByModule,
  "D05_User_Manuals/AS_BUILT_Roluri_si_rute.md": rolesDoc,
};
