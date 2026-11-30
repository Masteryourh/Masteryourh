/**
 * MASTER Project Control (T07, aprobat 30.11.2026): stadiul construcției, calculat DOAR din inventarul verificabil din
 * repo (registrul VAMA: pagini, prize) și din deciziile aprobate. Fără progres inventat: ce nu are dovadă rămâne
 * „nedefinit” / „neexecutat”. Statusuri cu text și culoare: gri nedefinit, violet proiectat, albastru aprobat,
 * galben implementare, portocaliu testare, verde validat, roșu blocat.
 */
import { MODULES, PAGES, type ModuleId } from "../ica/vama/pages.ts";
import { SOCKETS } from "../ica/vama/sockets.ts";

export type Status = "nedefinit" | "proiectat" | "aprobat" | "implementare" | "testare" | "validat" | "blocat";
export const STATUS_COLOR: Record<Status, string> = {
  nedefinit: "#94a3b8", proiectat: "#a78bfa", aprobat: "#60a5fa", implementare: "#facc15", testare: "#fb923c", validat: "#22c55e", blocat: "#f43f5e",
};

export function moduleMatrix() {
  return (Object.keys(MODULES) as ModuleId[]).map((m) => {
    const ps = PAGES.filter((p) => p.module === m);
    const built = ps.filter((p) => p.status === "as-built").length, partial = ps.filter((p) => p.status === "parțial").length;
    const status: Status = built === ps.length ? "testare" : built + partial > 0 ? "implementare" : "aprobat";
    return { id: m, name: MODULES[m].name, pages: ps.length, built, partial, missing: ps.length - built - partial, pct: Math.round((built / ps.length) * 100), status };
  });
}

export function totals() {
  const built = PAGES.filter((p) => p.status === "as-built").length;
  const partial = PAGES.filter((p) => p.status === "parțial").length;
  return { modules: Object.keys(MODULES).length, pages: PAGES.length, built, partial, missing: PAGES.length - built - partial, sockets: SOCKETS.length, socketsNoSource: SOCKETS.filter((s) => !s.source).length };
}

export const BUSINESS: [string, string, Status][] = [
  ["B01", "Model de business și roluri", "aprobat"], ["B02", "Gospodării și integrare", "aprobat"], ["B03", "Producție și loturi", "aprobat"],
  ["B04", "Economie lei/kg (3 / 1 / 3–10)", "implementare"], ["B05", "Comercial și precomenzi", "aprobat"], ["B06", "Comunicare și impact public", "proiectat"],
  ["B07", "Finanțare (individuală / diversificată)", "aprobat"], ["B08", "Proceduri OP01–OP18", "aprobat"], ["B09", "Logistică", "aprobat"],
  ["B10", "Juridic, contractual, fiscal", "proiectat"], ["B11", "Comercial, limită 80 km", "aprobat"], ["B12", "Extindere teritorială", "proiectat"],
];

export const PROCEDURES: [string, string, string][] = [
  ["OP01", "Identificare gospodărie", "manager local"], ["OP02", "Evaluare / înregistrare", "manager"], ["OP03", "Deviz / finanțare", "companie"],
  ["OP04", "Investiție", "manager coordonează"], ["OP05", "Verificare / activare", "companie"], ["OP06", "Planificare lot", "manager"],
  ["OP07", "Precomenzi", "platformă"], ["OP08", "Aprovizionare / recepție", "M09 / gospodar"], ["OP09", "Activități zilnice / jurnal", "gospodar"],
  ["OP10", "Controale veterinare", "medic autorizat"], ["OP11", "Controale interne", "manager / inspector"], ["OP12", "Sacrificare / cântărire", "gospodar / manager"],
  ["OP13", "Ambalare", "gospodar / asistent"], ["OP14", "Preluare / livrare", "curier"], ["OP15", "Decontare", "financiar"],
  ["OP16", "Obligații fiscale", "financiar / contabil"], ["OP17", "Transfer disponibil net", "financiar"], ["OP18", "Audit / închidere", "companie"],
];

export const TESTS: [string, string][] = [
  ["T001", "Înregistrare teren"], ["T002", "Verificare / investiție"], ["T003", "Activare condiționată"], ["T004", "Precomandă rezervă capacitate"],
  ["T005", "Limită 80 km rutieri"], ["T006", "Aprovizionare / recepție / cost"], ["T007", "Jurnal zilnic"], ["T008", "Control / rezultat / documente"],
  ["T009", "Cântărire carcasă"], ["T010", "Kg efectiv livrate"], ["T011", "Decont lei/kg"], ["T012", "Obligații fiscale (simulate)"],
  ["T013", "Transfer net simulat"], ["T014", "Audit corelat integral"],
];

export function gates(): [string, string, Status, string][] {
  const t = totals();
  return [
    ["L01", "Funcții implementate / verificate", "implementare", `${t.built}/${t.pages} pagini as-built, ${t.partial} parțial (registrul VAMA)`],
    ["L02", "Circuit virtual validat", "testare", "Simulation Center: circuitul rulează în browser pe logica de domeniu; T012 blocat (fiscal nevalidat); validarea fondatorului lipsește"],
    ["L03", "Reconciliere financiară", "nedefinit", "motor lei/kg implementat; circuitul complet neexecutat"],
    ["L04", "Securitate / protecția datelor", "nedefinit", "verificare dedicată neefectuată"],
    ["L05", "Validare juridică / fiscală / veterinară", "nedefinit", "profesioniști externi"],
    ["L06", "Pilot fizic autorizat", "nedefinit", "după L01–L05"],
    ["L07", "Evaluare economică pilot", "nedefinit", "după pilot"],
    ["L08", "Aprobare extindere", "nedefinit", "decizia fondatorului"],
  ];
}

export const ROADMAP: [string, string, Status][] = [
  ["F01", "ICA–VAMA", "implementare"], ["F02", "Module / interfețe critice", "implementare"], ["F03", "Pilot virtual", "testare"], ["F04", "Validări profesionale", "nedefinit"],
  ["F05", "Organizare companie", "nedefinit"], ["F06", "Integrare gospodărie", "nedefinit"], ["F07", "Campanie / precomenzi", "nedefinit"], ["F08", "Primul ciclu real", "nedefinit"],
  ["F09", "Evaluare", "nedefinit"], ["F10", "Extindere", "nedefinit"],
];
