/**
 * Date demo deterministe pentru paginile MASTER generate din registrul VAMA: fiecare mufă a paginii devine un widget
 * (tabel, indicator, documente, acțiuni, evenimente, analiză) populat cu date fictive potrivite domeniului ei.
 * Documentele demo sunt actele fictive din docs/demo-acte (marcate „DEMO”), servite din /master/acte.
 */
import type { Page } from "../ica/vama/pages.ts";
import { socketById, type Socket, type SocketType } from "../ica/vama/sockets.ts";

export type Tone = "ok" | "warn" | "bad" | "info" | "muted" | "violet";
export type Cell = string | { t: string; tone: Tone };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const pick = <T,>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)];

const FARMS = ["G-001 Pozoreni", "G-002 Valea Mare", "G-003 Dealul Alb", "G-004 Livezi", "G-005 Răchiteni", "G-012 Vișani", "G-018 Câmpeni"];
const PEOPLE = ["Andrei P.", "Elena M.", "Mihai R.", "Vasile H.", "Maria C.", "Ioana B.", "Dumitru S."];
const COUNTIES = ["SV", "BT", "IS", "NT", "BC", "VS"];
const STATES: [string, Tone][] = [["Activ", "ok"], ["În lucru", "info"], ["În așteptare", "warn"], ["Finalizat", "ok"], ["De verificat", "warn"], ["Blocat", "bad"]];
const day = (r: () => number) => `${String(1 + Math.floor(r() * 28)).padStart(2, "0")}.${pick(r, ["10", "11", "12"])}.2026`;
const lot = (r: () => number) => `L-${String(10 + Math.floor(r() * 40)).padStart(3, "0")}`;
const season = (r: () => number) => (r() < 0.6 ? "vară" : "iarnă");
const st = (r: () => number): Cell => { const [t, tone] = pick(r, STATES); return { t, tone }; };

/** Coloane și rânduri pe categorie de priză (V01–V18). */
const FLAVOR: Record<string, { cols: string[]; row: (r: () => number, i: number) => Cell[] }> = {
  V01: { cols: ["Utilizator", "Rol", "Teritoriu", "Ultima conectare", "Stare"], row: (r) => [pick(r, PEOPLE), pick(r, ["gospodar", "manager-local", "manager-zonal", "client", "investitor"]), pick(r, COUNTIES), day(r), st(r)] },
  V02: { cols: ["Comună", "Județ", "Manager", "Gospodării", "Stare"], row: (r) => [pick(r, ["Vama", "Fundu Moldovei", "Vișani", "Câmpeni", "Moldova-Sulița"]), pick(r, COUNTIES), pick(r, PEOPLE), String(3 + Math.floor(r() * 20)), st(r)] },
  V03: { cols: ["Gospodărie", "Localitate", "Capacitate", "Lot curent", "Stare"], row: (r, i) => [FARMS[i % FARMS.length], pick(r, ["Vama", "Fundu Moldovei", "Vișani"]), `${100 + Math.floor(r() * 300)} pui`, lot(r), st(r)] },
  V04: { cols: ["Lot", "Gospodărie", "Tip", "Ziua", "Efectiv", "Stare"], row: (r, i) => [lot(r), FARMS[i % FARMS.length], season(r), `${1 + Math.floor(r() * 60)} / 60`, `${200 + Math.floor(r() * 100)} pui`, st(r)] },
  V05: { cols: ["Comandă", "Client", "Lot", "Pui", "Stare"], row: (r) => [`PM-0${200 + Math.floor(r() * 99)}`, pick(r, ["Ionuț", "Alina", "Cristi", "Daniela", "Sorin"]), lot(r), String(2 + Math.floor(r() * 10)), st(r)] },
  V06: { cols: ["Document", "Dată", "Descriere", "Sumă", "Stare"], row: (r) => [`FCT-${String(Math.floor(r() * 900) + 100)}`, day(r), pick(r, ["Furaje", "Pui de o zi", "Așternut", "Transport", "Decont lot (lei/kg)"]), `${(200 + Math.floor(r() * 6000)).toLocaleString("ro-RO")},00 lei`, st(r)] },
  V07: { cols: ["Investiție", "Gospodărie", "Capital", "Sold principal", "Stare"], row: (r, i) => { const cap = 5000 + Math.floor(r() * 10) * 1000; return [`INV-00${10 + i}`, FARMS[i % FARMS.length], `${cap.toLocaleString("ro-RO")} lei`, `${Math.floor(cap * (0.3 + r() * 0.6)).toLocaleString("ro-RO")} lei`, st(r)]; } },
  V08: { cols: ["Articol", "Unitate", "Necesar", "Stoc", "Stare"], row: (r) => [pick(r, ["Furaj starter", "Furaj creștere", "Furaj finisare", "Așternut", "Dezinfectant", "Adăpători"]), pick(r, ["kg", "buc", "litri"]), String(50 + Math.floor(r() * 900)), String(100 + Math.floor(r() * 1500)), st(r)] },
  V09: { cols: ["Lot", "Dată", "Kg carcasă", "Responsabil", "Stare"], row: (r) => [lot(r), day(r), `${(300 + r() * 900).toFixed(1).replace(".", ",")} kg`, pick(r, PEOPLE), st(r)] },
  V10: { cols: ["Tură", "Curier", "Opriri", "Kg", "Stare"], row: (r) => [`T-${String(Math.floor(r() * 900) + 100)}`, pick(r, ["Curier 1 (PIN)", "Curier 2 (PIN)"]), String(2 + Math.floor(r() * 8)), `${(20 + r() * 90).toFixed(1).replace(".", ",")} kg`, st(r)] },
  V11: { cols: ["Persoană", "Rol", "Gospodărie", "Program", "Stare"], row: (r, i) => [pick(r, PEOPLE), pick(r, ["asistent operațional", "gospodar", "ajutor sezonier"]), FARMS[i % FARMS.length], pick(r, ["dimineața", "toată ziua", "la cerere"]), st(r)] },
  V12: { cols: ["Control", "Gospodărie", "Tip", "Termen", "Stare"], row: (r, i) => [`CTL-${100 + i}`, FARMS[i % FARMS.length], pick(r, ["Control veterinar", "Verificare manager", "Audit companie"]), day(r), st(r)] },
  V13: { cols: ["Document", "Tip", "Gospodărie", "Dată", "Stare"], row: (r, i) => [`DOC-${300 + i}`, pick(r, ["Aviz", "Certificat DSV", "Contract", "Factură", "Proces-verbal"]), FARMS[i % FARMS.length], day(r), st(r)] },
  V14: { cols: ["Mesaj", "Canal", "Destinatar", "Dată", "Stare"], row: (r) => [pick(r, ["Confirmare comandă", "Lotul a ajuns la ziua 30", "Programare livrare", "Rezumatul săptămânii"]), pick(r, ["e-mail", "notificare", "SMS"]), pick(r, ["client", "gospodar", "manager"]), day(r), st(r)] },
  V15: { cols: ["Raport", "Perioadă", "Indicator", "Valoare", "Stare"], row: (r) => [pick(r, ["Producție", "Livrări", "Cost/kg carcasă", "Cerere"]), pick(r, ["octombrie", "noiembrie", "sezon vară"]), pick(r, ["kg livrate", "lei/kg", "pui activi"]), String(Math.floor(r() * 9000)), st(r)] },
  V16: { cols: ["Sarcină", "Agent", "Propunere", "Cost", "Stare"], row: (r) => [`T-48${Math.floor(r() * 90) + 10}`, pick(r, ["AI Production", "AI Financial", "AI Procurement", "AI Logistics"]), pick(r, ["plan livrări", "analiză costuri", "aprovizionare furaje"]), `${(r() * 5).toFixed(2).replace(".", ",")} lei`, st(r)] },
  V17: { cols: ["Eveniment", "Componentă", "Dată", "Detaliu", "Stare"], row: (r) => [pick(r, ["Copie de siguranță", "Verificare infrastructură", "Rotire cheie", "Job zilnic"]), pick(r, ["Neon", "Vercel", "Fișiere", "Cron"]), day(r), pick(r, ["fără erori", "durată normală", "reluat automat"]), st(r)] },
  V18: { cols: ["Configurație", "Pagină", "Versiune", "Autor", "Stare"], row: (r) => [pick(r, ["Panou gospodar", "Panou client", "A01 Home"]), pick(r, ["G01", "C01", "A01", "ML01"]), `v0.${1 + Math.floor(r() * 9)}`, "Administrator", { t: "Ciornă", tone: "warn" }] },
};

/** Actele fictive (docs/demo-acte), pe categorie de priză. */
export const DEMO_DOCS: { file: string; title: string; cats: string[] }[] = [
  { file: "01-act-proprietate-teren.pdf", title: "Act de proprietate teren", cats: ["V03", "V13", "V16"] },
  { file: "02-contract-comodat-teren.pdf", title: "Contract de comodat teren", cats: ["V03", "V13"] },
  { file: "03-certificat-dsv.pdf", title: "Certificat DSV", cats: ["V12", "V13", "V03"] },
  { file: "04-factura-pui-de-o-zi.pdf", title: "Factură pui de o zi", cats: ["V06", "V08", "V04"] },
  { file: "05-factura-furaje.pdf", title: "Factură furaje", cats: ["V06", "V08"] },
  { file: "06-factura-veterinar.pdf", title: "Factură servicii veterinare", cats: ["V06", "V12"] },
  { file: "07-factura-rumegus.pdf", title: "Factură așternut", cats: ["V06", "V08"] },
  { file: "08-bon-energie.pdf", title: "Bon energie", cats: ["V06"] },
  { file: "09-factura-ambalaje.pdf", title: "Factură ambalaje", cats: ["V06", "V09"] },
  { file: "10-factura-transport.pdf", title: "Factură transport", cats: ["V06", "V10"] },
  { file: "11-chitanta-taxe-avize.pdf", title: "Chitanță taxe și avize", cats: ["V06", "V16"] },
  { file: "12-factura-vanzare-carne.pdf", title: "Factură vânzare (lei/kg)", cats: ["V05", "V06", "V09"] },
  { file: "13-chitanta-avans.pdf", title: "Chitanță avans", cats: ["V05", "V06"] },
  { file: "14-aviz-insotire-marfa.pdf", title: "Aviz de însoțire a mărfii", cats: ["V10", "V13", "V09"] },
  { file: "15-registru-incasari-plati.pdf", title: "Registru încasări și plăți", cats: ["V06", "V13"] },
  { file: "16-contract-consultanta-gospodar-ecorate.pdf", title: "Contract gospodar – ECORATE", cats: ["V13", "V03", "V16", "V01"] },
  { file: "17-contract-investitie.pdf", title: "Contract de investiție", cats: ["V07", "V13"] },
  { file: "18-act-aditional-investitie.pdf", title: "Act adițional investiție", cats: ["V07", "V13"] },
  { file: "19-proces-verbal-predare-echipament.pdf", title: "Proces-verbal predare echipament", cats: ["V07", "V03"] },
  { file: "20-ordin-plata-rata.pdf", title: "Ordin de plată rată", cats: ["V07", "V06"] },
  { file: "21-fisa-vizita-veterinara.pdf", title: "Fișă vizită veterinară", cats: ["V12", "V04"] },
  { file: "22-poza-saptamanii-pui.jpg", title: "Poza săptămânii (lot)", cats: ["V04", "V14"] },
  { file: "23-poza-tarc-pe-pasune.jpg", title: "Țarc pe pășune", cats: ["V04", "V03"] },
  { file: "24-poza-colet-ridicare.jpg", title: "Colet la ridicare", cats: ["V10", "V05"] },
  { file: "25-poza-colet-primire.jpg", title: "Colet la primire", cats: ["V10", "V05"] },
];

export type Block =
  | { kind: "table"; title: string; cols: string[]; rows: Cell[][]; tabs: string[]; tabCol: number; socket: string; ops: string[]; domain: string }
  | { kind: "fields"; title: string; fields: [string, Cell][]; socket: string; ops: string[]; domain: string }
  | { kind: "docs"; title: string; docs: { file: string; title: string }[]; socket: string; ops: string[]; domain: string }
  | { kind: "actions"; title: string; items: string[]; socket: string; ops: string[]; domain: string; sensitive: boolean }
  | { kind: "events"; title: string; items: { at: string; text: string; tone: Tone }[]; socket: string; ops: string[]; domain: string }
  | { kind: "line"; title: string; labels: string[]; points: number[]; socket: string; ops: string[]; domain: string };

const cat = (s: Socket) => s.id.slice(0, 3);
const KIND: Record<SocketType, Block["kind"]> = { COLLECTION: "table", DATA: "fields", DOCUMENT: "docs", ACTION: "actions", EVENT: "events", ANALYSIS: "line", METRIC: "fields" };

export interface PageDemo { kpis: { label: string; value: string; sub?: string }[]; blocks: Block[] }

export function demoForPage(page: Page): PageDemo {
  const r = rng(hash(page.id));
  const kpis: PageDemo["kpis"] = [];
  const blocks: Block[] = [];
  for (const m of page.mufe) {
    const s = socketById.get(m.socket);
    if (!s) continue;
    const base = { socket: s.id, ops: m.ops, domain: m.domain };
    const flavor = FLAVOR[cat(s)] ?? FLAVOR.V13;
    const title = m.element.charAt(0).toUpperCase() + m.element.slice(1);
    if (s.type === "METRIC") {
      const v = Math.floor(5 + r() * 900);
      kpis.push({ label: title, value: /kg|greutate|cântăr/i.test(s.name) ? `${(v * 10).toLocaleString("ro-RO")} kg` : /lei|cost|sold|valoare|venit/i.test(s.name) ? `${(v * 37).toLocaleString("ro-RO")} lei` : String(v), sub: s.name });
      continue;
    }
    const kind = KIND[s.type];
    if (kind === "table") {
      const rows = Array.from({ length: 6 + Math.floor(r() * 4) }, (_, i) => flavor.row(r, i));
      const col = flavor.cols.length - 1;
      const tabs = ["Toate", ...new Set(rows.map((x) => (typeof x[col] === "string" ? (x[col] as string) : (x[col] as { t: string }).t)))].slice(0, 4);
      blocks.push({ kind, title, cols: flavor.cols, rows, tabs, tabCol: col, ...base });
    } else if (kind === "fields") {
      const row = flavor.row(r, 0);
      blocks.push({ kind, title, fields: flavor.cols.map((c2, i) => [c2, row[i]] as [string, Cell]), ...base });
    } else if (kind === "docs") {
      const docs = DEMO_DOCS.filter((d) => d.cats.includes(cat(s)));
      blocks.push({ kind, title, docs: (docs.length ? docs : DEMO_DOCS.filter((d) => d.cats.includes("V13"))).map(({ file, title: t }) => ({ file, title: t })), ...base });
    } else if (kind === "actions") {
      const sensitive = s.classification === "financiar" || s.classification === "sensibil" || m.ops.includes("aprobare");
      blocks.push({ kind, title, items: [title, ...(m.ops.includes("aprobare") ? ["Trimite spre aprobare"] : [])], sensitive, ...base });
    } else if (kind === "events") {
      blocks.push({ kind, title, items: Array.from({ length: 5 }, (_, i) => ({ at: `${String(8 + i * 2).padStart(2, "0")}:${pick(r, ["05", "20", "40"])}`, text: `${s.name}: ${String(flavor.row(r, i)[0])}`, tone: pick(r, ["ok", "info", "warn"] as Tone[]) })), ...base });
    } else {
      blocks.push({ kind: "line", title, labels: ["Iun", "Iul", "Aug", "Sep", "Oct", "Nov"], points: Array.from({ length: 6 }, (_, i) => Math.round(400 + i * 120 + r() * 300)), ...base });
    }
  }
  if (kpis.length === 0) {
    const tables = blocks.filter((b) => b.kind === "table").length;
    kpis.push({ label: "Înregistrări", value: String(blocks.reduce((n, b) => n + (b.kind === "table" ? b.rows.length : b.kind === "docs" ? b.docs.length : 0), 0)) }, { label: "Colecții", value: String(tables) }, { label: "Conexiuni VAMA", value: String(page.mufe.length) });
  }
  return { kpis: kpis.slice(0, 5), blocks };
}
