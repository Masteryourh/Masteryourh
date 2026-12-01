/**
 * ICA: centrala telefonică (fondator, 29.11.2026, 15:40–15:59; #62 7256867560, 7256949879).
 *
 * - **Portul** (gaura din panou) expune o proiecție: document, dată, tabel, analiză, înregistrare sau câmp.
 * - **Mufa** (cablul) leagă portul de panoul unui tip de cont, cu o lupă (cât de aproape vede) și cu sub-bifele
 *   citire / descărcare / scriere / aprobare.
 * - **Splitter-ul**: un cont superior (managerul) primește o mufă derivată din trunchiul altuia (gospodarul), care nu
 *   poate avea mai mult decât sursa (fără amplificare de autoritate).
 * - **Lacătul** 🔒: o regulă fixă în cod; nicio setare nu o deschide.
 * - **Master** (adminul) are mufe pe toate porturile, dar ce poate face rămâne sub lacăte și audit.
 *
 * Acesta e **catalogul as-built, doar citire**: descrie ce aplică deja codul (coloana `enforcedBy` arată unde), nu
 * acordă nimic. Autorizarea rămâne pe server, la fiecare cerere (Librarian `decide()`, gărzile de pagină și de rută).
 * Funcții și date pure, fără importuri la rulare: se folosesc în pagina Admin › Setări › Acces și în teste.
 */

/** Coloanele panoului: tipurile de cont. `public` = vizitatorul fără cont; `curier` intră cu cod de tură, nu cu cont. */
export type Socket = "public" | "client" | "gospodar" | "manager-local" | "manager-zonal" | "curier" | "investitor" | "admin";
export const SOCKETS: readonly Socket[] = ["public", "client", "gospodar", "manager-local", "manager-zonal", "curier", "investitor", "admin"];
export const socketLabels: Record<Socket, string> = {
  public: "Public",
  client: "Client",
  gospodar: "Gospodar",
  "manager-local": "Manager local",
  "manager-zonal": "Manager zonal",
  curier: "Curier",
  investitor: "Investitor",
  admin: "Master (admin)",
};

/** Lupa: 0 nu vede, 1 cifre agregate, 2 rezumat cu datele personale mascate, 3 detaliu complet. */
export type Lens = 0 | 1 | 2 | 3;
export const lensLabels: Record<Lens, string> = { 0: "—", 1: "🔍", 2: "🔍🔍", 3: "🔍🔍🔍" };
export const lensMeaning: Record<Lens, string> = { 0: "nu vede", 1: "cifre agregate", 2: "rezumat, date personale mascate", 3: "detaliu complet" };

/** Sub-bifele mufei. */
export type Capability = "citire" | "descarcare" | "scriere" | "aprobare";
export const CAPABILITIES: readonly Capability[] = ["citire", "descarcare", "scriere", "aprobare"];
export const capabilityShort: Record<Capability, string> = { citire: "C", descarcare: "D", scriere: "S", aprobare: "A" };

export type PortKind = "document" | "data" | "tabel" | "analiza" | "inregistrare" | "camp";

export interface Plug {
  lens: Lens;
  caps: readonly Capability[];
  /** Cât de departe ajunge mufa: „gospodăria lui”, „comunele lui”, „comenzile lui”… */
  scope: string;
  /** Mufă derivată prin splitter din mufa altui cont (fără amplificare). */
  splitFrom?: Socket;
  /** Unde aplică codul regula (fișier / funcție). */
  enforcedBy: string;
}

export interface Port {
  id: string;
  label: string;
  /** Ramificația (grupul de porturi din panou). */
  branch: string;
  kind: PortKind;
  /** Colecțiile canonice din care se construiește proiecția: o modificare pe ele reîmprospătează portul. */
  sources: readonly string[];
  plugs: Partial<Record<Socket, Plug>>;
  /** Lacătele: tipurile de cont care nu pot primi niciodată mufă aici (sau peste o lupă), orice s-ar seta. */
  locks?: readonly { socket: Socket; maxLens: Lens; maxCaps?: readonly Capability[]; why: string }[];
}

const R: readonly Capability[] = ["citire"];
const RD: readonly Capability[] = ["citire", "descarcare"];
const RW: readonly Capability[] = ["citire", "scriere"];
const RDW: readonly Capability[] = ["citire", "descarcare", "scriere"];
const ALL: readonly Capability[] = ["citire", "descarcare", "scriere", "aprobare"];

/** Lacăt: lumile, scope-ul și datele personale — repetat pe porturile cu clienți. */
const NO_PERSONAL_FOR_MANAGERS = [
  { socket: "manager-local" as const, maxLens: 2 as Lens, maxCaps: R, why: "🔒 3: datele personale ale clienților, mascate la manageri" },
  { socket: "manager-zonal" as const, maxLens: 2 as Lens, maxCaps: R, why: "🔒 3: datele personale ale clienților, mascate la manageri" },
];
const MANAGER_READ_ONLY = [
  { socket: "manager-local" as const, maxLens: 3 as Lens, maxCaps: R, why: "🔒 4: managerul nu modifică datele gospodarului" },
  { socket: "manager-zonal" as const, maxLens: 3 as Lens, maxCaps: R, why: "🔒 4: managerul nu modifică datele gospodarului" },
];
const MONEY_LOCK = (["public", "client", "manager-local", "manager-zonal", "curier", "investitor"] as const).map((socket) => ({
  socket,
  maxLens: 0 as Lens,
  why: "🔒 2: conturile și plățile țin de zona financiară + admin",
}));

export const PORTS: readonly Port[] = [
  {
    id: "lot.overview",
    label: "Lotul: zile, păsări, stare",
    branch: "Producție",
    kind: "inregistrare",
    sources: ["lots", "lot-seats"],
    plugs: {
      public: { lens: 2, caps: R, scope: "loturile gospodăriilor active (fișa publică)", enforcedBy: "app/(site)/gospodarii/[slug]" },
      client: { lens: 2, caps: R, scope: "lotul comenzii lui", enforcedBy: "app/(panou)/cont/client" },
      gospodar: { lens: 3, caps: RW, scope: "gospodăria lui", enforcedBy: "decide(lot.manage) · canManageFarm" },
      "manager-local": { lens: 2, caps: R, scope: "comunele lui", splitFrom: "gospodar", enforcedBy: "decide(lot.read) · farmsInScope" },
      "manager-zonal": { lens: 2, caps: R, scope: "comunele lui", splitFrom: "gospodar", enforcedBy: "decide(lot.read) · farmsInScope" },
      investitor: { lens: 2, caps: R, scope: "gospodăria susținută", enforcedBy: "app/(panou)/cont/investitor/[id]" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: MANAGER_READ_ONLY,
  },
  {
    id: "care.today",
    label: "Îngrijirea de azi (pași bifați)",
    branch: "Producție",
    kind: "tabel",
    sources: ["care-checks", "lots", "growth-log"],
    plugs: {
      gospodar: { lens: 3, caps: RW, scope: "gospodăria lui", enforcedBy: "decide(care.confirm)" },
      "manager-local": { lens: 2, caps: R, scope: "comunele lui", splitFrom: "gospodar", enforcedBy: "decide(care.read) · careToday" },
      "manager-zonal": { lens: 2, caps: R, scope: "comunele lui", splitFrom: "gospodar", enforcedBy: "decide(care.read) · careToday" },
      admin: { lens: 3, caps: R, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: MANAGER_READ_ONLY,
  },
  {
    id: "journal",
    label: "Jurnalul de creștere și fotografiile",
    branch: "Producție",
    kind: "inregistrare",
    sources: ["growth-log", "photos"],
    plugs: {
      gospodar: { lens: 3, caps: RW, scope: "gospodăria lui", enforcedBy: "canManageFarm" },
      "manager-local": { lens: 2, caps: R, scope: "comunele lui", splitFrom: "gospodar", enforcedBy: "farmerDayBatch · farmsInScope" },
      "manager-zonal": { lens: 2, caps: R, scope: "comunele lui", splitFrom: "gospodar", enforcedBy: "farmerDayBatch · farmsInScope" },
      admin: { lens: 3, caps: R, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: MANAGER_READ_ONLY,
  },
  {
    id: "signals",
    label: "Semnale (pași lipsă, zile fără bife)",
    branch: "Producție",
    kind: "analiza",
    sources: ["care-checks", "growth-log"],
    plugs: {
      "manager-local": { lens: 2, caps: R, scope: "comunele lui", enforcedBy: "territorySignals" },
      "manager-zonal": { lens: 2, caps: R, scope: "comunele lui", enforcedBy: "territorySignals" },
      admin: { lens: 2, caps: R, scope: "toate", enforcedBy: "requireAdmin" },
    },
  },
  {
    id: "orders",
    label: "Comenzile clienților",
    branch: "Comerț",
    kind: "tabel",
    sources: ["preorders"],
    plugs: {
      client: { lens: 3, caps: RW, scope: "comenzile lui", enforcedBy: "decide(order.read) · customerUserId" },
      gospodar: { lens: 3, caps: R, scope: "comenzile pe loturile lui", enforcedBy: "decide(order.read.personal)" },
      "manager-local": { lens: 2, caps: R, scope: "comunele lui, telefon mascat", splitFrom: "gospodar", enforcedBy: "decide(order.read) · order.read.personal refuzat" },
      "manager-zonal": { lens: 2, caps: R, scope: "comunele lui, telefon mascat", splitFrom: "gospodar", enforcedBy: "decide(order.read) · order.read.personal refuzat" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: [...NO_PERSONAL_FOR_MANAGERS, { socket: "public", maxLens: 1, maxCaps: R, why: "🔒 3: publicul vede doar cifre" }],
  },
  {
    id: "delivery",
    label: "Livrări, ture, colete",
    branch: "Logistică",
    kind: "tabel",
    sources: ["tours", "parcels", "tour-events"],
    plugs: {
      gospodar: { lens: 3, caps: RW, scope: "turele gospodăriei lui", enforcedBy: "canManageFarm" },
      curier: { lens: 3, caps: RW, scope: "tura lui, doar în ziua ei", enforcedBy: "courier-session · tour-view" },
      client: { lens: 2, caps: R, scope: "coletul lui (cod de urmărire)", enforcedBy: "parcelRepository.byClientToken" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: [{ socket: "curier", maxLens: 3, maxCaps: RW, why: "🔒 5: curierul nu iese din tura și ziua lui" }],
  },
  {
    id: "documents.farm",
    label: "Documentele gospodăriei (facturi, acte)",
    branch: "Documente",
    kind: "document",
    sources: ["documents", "files"],
    plugs: {
      gospodar: { lens: 3, caps: RDW, scope: "actele gospodăriei lui", enforcedBy: "documentVisibleTo · canManageFarm" },
      admin: { lens: 3, caps: ALL, scope: "toate (aprobare = verificare)", enforcedBy: "requireAdmin" },
    },
    locks: (["public", "client", "manager-local", "manager-zonal", "curier", "investitor"] as const).map((socket) => ({
      socket,
      maxLens: 0 as Lens,
      why: "🔒 2: actele sunt ale celui căruia îi aparțin",
    })),
  },
  {
    id: "documents.public",
    label: "Documentele afișate (aviz, DSV)",
    branch: "Documente",
    kind: "document",
    sources: ["documents", "files"],
    plugs: {
      public: { lens: 3, caps: RD, scope: "bifate de admin, categorii permise", enforcedBy: "isPublicDocument" },
      client: { lens: 3, caps: RD, scope: "gospodăriile comenzilor lui", enforcedBy: "isPublicDocument" },
      gospodar: { lens: 3, caps: RD, scope: "gospodăria lui", enforcedBy: "documentVisibleTo" },
      "manager-local": { lens: 3, caps: RD, scope: "ca publicul", enforcedBy: "isPublicDocument" },
      "manager-zonal": { lens: 3, caps: RD, scope: "ca publicul", enforcedBy: "isPublicDocument" },
      investitor: { lens: 3, caps: RD, scope: "ca publicul", enforcedBy: "isPublicDocument" },
      admin: { lens: 3, caps: ALL, scope: "toate (aprobare = afișare)", enforcedBy: "setPublicDisplayAction" },
    },
  },
  {
    id: "documents.order",
    label: "Actele comenzii (factura de avans, contractul client – gospodărie)",
    branch: "Documente",
    kind: "document",
    sources: ["documents", "files", "preorders"],
    plugs: {
      client: { lens: 3, caps: RD, scope: "comenzile lui (doar avans + contract)", enforcedBy: "documentVisibleTo · clientMayOpen" },
      gospodar: { lens: 3, caps: RDW, scope: "comenzile din gospodăria lui", enforcedBy: "uploadDocumentAction · checkOrder" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: (["public", "manager-local", "manager-zonal", "curier", "investitor"] as const).map((socket) => ({ socket, maxLens: 0 as Lens, why: "🔒 actele comenzii sunt ale clientului și ale gospodăriei" })),
  },
  {
    id: "documents.investment",
    label: "Actele investiției (contracte, rapoarte)",
    branch: "Documente",
    kind: "document",
    sources: ["documents", "files", "investments"],
    plugs: {
      investitor: { lens: 3, caps: RD, scope: "investițiile lui", enforcedBy: "documentVisibleTo" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: [{ socket: "gospodar", maxLens: 0, why: "🔒 2: actele investiției sunt ale investitorului" }],
  },
  {
    id: "money.account",
    label: "Contul Producător Local",
    branch: "Bani",
    kind: "camp",
    sources: ["farm-payments"],
    plugs: {
      gospodar: { lens: 3, caps: R, scope: "gospodăria lui (doar vede)", enforcedBy: "app/(panou)/cont/gospodar" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "setCompanyAccount · requireAdmin" },
    },
    locks: [...MONEY_LOCK, { socket: "gospodar", maxLens: 3, maxCaps: R, why: "🔒 2: contul îl gestionează compania" }],
  },
  {
    id: "money.advance",
    label: "Avansul (pui + furaj)",
    branch: "Bani",
    kind: "inregistrare",
    sources: ["preorders"],
    plugs: {
      client: { lens: 3, caps: R, scope: "comenzile lui", enforcedBy: "app/(panou)/cont/client" },
      gospodar: { lens: 2, caps: R, scope: "comenzile pe loturile lui", enforcedBy: "app/(panou)/cont/gospodar" },
      admin: { lens: 3, caps: ALL, scope: "toate (aprobare = confirmarea avansului)", enforcedBy: "setFeedReceivedAction" },
    },
    locks: [
      ...(["public", "manager-local", "manager-zonal", "curier", "investitor"] as const).map((socket) => ({ socket, maxLens: 0 as Lens, why: "🔒 2: zona financiară" })),
      { socket: "gospodar", maxLens: 3, maxCaps: R, why: "🔒 2: avansul îl confirmă compania" },
    ],
  },
  {
    id: "expenses",
    label: "Cheltuieli și venituri",
    branch: "Bani",
    kind: "tabel",
    sources: ["expenses"],
    plugs: {
      gospodar: { lens: 3, caps: RW, scope: "gospodăria lui", enforcedBy: "canManageFarm" },
      investitor: { lens: 1, caps: R, scope: "gospodăria susținută (totaluri)", enforcedBy: "app/(panou)/cont/investitor/[id]" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: (["public", "client", "manager-local", "manager-zonal", "curier"] as const).map((socket) => ({ socket, maxLens: 0 as Lens, why: "🔒 2: zona financiară" })),
  },
  {
    id: "investments",
    label: "Investițiile",
    branch: "Bani",
    kind: "inregistrare",
    sources: ["investments"],
    plugs: {
      investitor: { lens: 3, caps: R, scope: "investițiile lui", enforcedBy: "investorId" },
      admin: { lens: 3, caps: ALL, scope: "toate", enforcedBy: "requireAdmin" },
    },
    locks: MONEY_LOCK.filter((l) => l.socket !== "investitor"),
  },
  {
    id: "metrics.public",
    label: "Cifrele publice și fișa gospodăriei",
    branch: "Rapoarte",
    kind: "analiza",
    sources: ["preorders", "expenses", "investments", "lots", "farms", "parcels"],
    plugs: {
      public: { lens: 1, caps: R, scope: "toate gospodăriile, agregat", enforcedBy: "publicMetrics" },
      admin: { lens: 3, caps: R, scope: "toate", enforcedBy: "requireAdmin" },
    },
  },
  {
    id: "access.audit",
    label: "Setări › Acces și auditul",
    branch: "Control",
    kind: "tabel",
    sources: ["audit"],
    plugs: {
      admin: { lens: 3, caps: R, scope: "toate (doar citire în acest pas)", enforcedBy: "requireUser([admin])" },
    },
    locks: SOCKETS.filter((s) => s !== "admin").map((socket) => ({ socket, maxLens: 0 as Lens, why: "🔒 6: doar Master vede și schimbă setările" })),
  },
];

/** Ramificațiile, în ordinea din panou. */
export const branches = (ports: readonly Port[] = PORTS) => [...new Set(ports.map((p) => p.branch))];

/** Portul pe care l-ar reîmprospăta o modificare pe colecția dată (reîmprospătare pe ramură, nu globală). */
export const portsAffectedBy = (collection: string, ports: readonly Port[] = PORTS) => ports.filter((p) => p.sources.includes(collection)).map((p) => p.id);

/** O mufă încalcă un lacăt? Întoarce motivul, dacă da. */
export function lockViolation(port: Port, socket: Socket, plug: Pick<Plug, "lens" | "caps">): string | null {
  for (const l of port.locks ?? []) {
    if (l.socket !== socket) continue;
    if (plug.lens > l.maxLens) return l.why;
    if (l.maxCaps && plug.caps.some((c) => !l.maxCaps!.includes(c))) return l.why;
    if (l.maxLens === 0 && plug.caps.length) return l.why;
  }
  return null;
}

/** Splitter-ul nu amplifică: mufa derivată nu are mai mult decât sursa (lupă și sub-bife). */
export function splitterViolation(port: Port, socket: Socket, plug: Pick<Plug, "lens" | "caps" | "splitFrom">): string | null {
  if (!plug.splitFrom) return null;
  const src = port.plugs[plug.splitFrom];
  if (!src) return `splitter din ${socketLabels[plug.splitFrom]}, care nu are mufă aici`;
  if (plug.lens > src.lens) return `splitter-ul nu poate vedea mai aproape decât ${socketLabels[plug.splitFrom]}`;
  const extra = plug.caps.filter((c) => !src.caps.includes(c));
  return extra.length ? `splitter-ul nu poate adăuga: ${extra.join(", ")}` : null;
}

/** Toate problemele catalogului (trebuie să fie zero; testat). */
export function catalogProblems(ports: readonly Port[] = PORTS): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const p of ports) {
    if (ids.has(p.id)) out.push(`${p.id}: id dublu`);
    ids.add(p.id);
    if (!p.sources.length) out.push(`${p.id}: fără sursă canonică`);
    if (!p.plugs.admin) out.push(`${p.id}: Master nu are mufă`);
    for (const s of SOCKETS) {
      const plug = p.plugs[s];
      if (!plug) continue;
      if (plug.lens === 0 || !plug.caps.length) out.push(`${p.id}/${s}: mufă goală (se scoate)`);
      if (!plug.caps.includes("citire")) out.push(`${p.id}/${s}: fără citire`);
      const lock = lockViolation(p, s, plug);
      if (lock) out.push(`${p.id}/${s}: ${lock}`);
      const split = splitterViolation(p, s, plug);
      if (split) out.push(`${p.id}/${s}: ${split}`);
    }
  }
  return out;
}

/** Panoul unui tip de cont: porturile la care are mufă (= widgeturile lui), pe ramuri. */
export function panelFor(socket: Socket, ports: readonly Port[] = PORTS) {
  return ports.flatMap((p) => (p.plugs[socket] ? [{ port: p, plug: p.plugs[socket]! }] : []));
}
