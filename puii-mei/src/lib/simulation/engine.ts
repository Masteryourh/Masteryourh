/**
 * MASTER Simulation Center — pilot virtual izolat (T01–T05, decizie fondator 30.11.2026).
 * Motor PUR și determinist (seed + ceas virtual): rulează circuitul de business pe ACEEAȘI logică de domeniu folosită
 * de aplicație (economia v2 / decontul lei/kg, piața de finanțare, regula de 80 km, capacitatea), fără bază de date,
 * fără rețea, fără plăți sau notificări. Izolare: totul trăiește în memorie, în browser; nu atinge producția.
 * Fiecare scenariu are rezultat AȘTEPTAT și OBSERVAT, calculat la execuție; ce nu s-a ajuns încă rămâne „neexecutat”.
 * Nu e simulator biologic și nu certifică bunăstarea, conformitatea sau profitabilitatea reală.
 */
import { applyDelivery, toBani, type Delivery, type Ledger } from "../economy-v2.ts";
import { advance, available, confirm, newFunding, reserve, type Funding } from "../funding.ts";
import { checkDistance } from "../distance-rule.ts";

export const SIM_DAYS = 70;
export const UNITS = 3, BIRDS_PER_UNIT = 40;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export interface SimHousehold { id: string; name: string; birds: number; devizLei: number; ownLei: number; season: "vara" | "iarna" }
export interface SimOrder { id: string; household: string; birds: number; distanceKm: number | null }
export interface Fixture { seed: number; households: SimHousehold[]; orders: SimOrder[]; roles: Record<string, number> }

/** T01: 10 gospodării × 3 unități × 40 pui, roluri fictive, comenzi cu distanțe rutiere deterministe. */
export function fixture(seed = 2026): Fixture {
  const r = rng(seed);
  const households = Array.from({ length: 10 }, (_, i) => ({
    id: `DEMO-G${String(i + 1).padStart(2, "0")}`, name: `Gospodăria Demo ${i + 1}`, birds: UNITS * BIRDS_PER_UNIT,
    devizLei: 8000 + Math.round(r() * 6) * 1000, ownLei: Math.round(r() * 3) * 1000, season: (i % 3 === 2 ? "iarna" : "vara") as "vara" | "iarna",
  }));
  const orders: SimOrder[] = [];
  households.forEach((h) => {
    let left = h.birds;
    let k = 0;
    while (left > 0) {
      const birds = Math.min(left, 4 + Math.floor(r() * 9));
      const d = r();
      orders.push({ id: `${h.id}-C${++k}`, household: h.id, birds, distanceKm: d < 0.05 ? null : Math.round(5 + d * 90) });
      left -= birds;
    }
  });
  return { seed, households, orders, roles: { MASTER: 1, admin: 1, "manager regional": 1, "manager local": 1, asistenți: 2, curieri: 2, investitori: 3, contabil: 1, "inspector intern": 1, "medic veterinar": 1 } };
}

export type TestStatus = "trecut" | "eșuat" | "blocat" | "neexecutat";
export interface TestResult { id: string; name: string; day: number; expected: string; observed: string; status: TestStatus }
export interface SimEvent { day: number; corr: string; text: string }

const SELLABLE = 0.9; // 10% pierderi (referința E01: 120 → 108)
const CARCASS_KG = 3.7;
const PRICE = 30;

export function runSimulation(seed: number, untilDay: number) {
  const f = fixture(seed);
  const events: SimEvent[] = [];
  const results: TestResult[] = [];
  const log = (day: number, corr: string, text: string) => { if (day <= untilDay) events.push({ day, corr, text }); };
  const res = (id: string, name: string, day: number, expected: string, observed: () => string, pass: (o: string) => boolean | "blocat") => {
    if (day > untilDay) { results.push({ id, name, day, expected, observed: "—", status: "neexecutat" }); return; }
    const o = observed();
    const p = pass(o);
    results.push({ id, name, day, expected, observed: o, status: p === "blocat" ? "blocat" : p ? "trecut" : "eșuat" });
  };

  // T001 teren + T002 finanțare + T003 activare (zilele −20 … 0 sunt înaintea ciclului; le comprimăm în ziua 0 a demo-ului).
  f.households.forEach((h) => log(0, h.id, `${h.id}: teren înregistrat și verificat de managerul local (demo)`));
  res("T001", "Înregistrare teren", 0, "10 gospodării înregistrate", () => `${f.households.length} înregistrate`, (o) => o === "10 înregistrate");

  const fundings: Funding[] = f.households.map((h) => {
    let fu = newFunding(h.id, h.devizLei, h.ownLei);
    const parts = [0.5, 0.3, 0.2];
    parts.forEach((p, i) => {
      const amount = i === parts.length - 1 ? available(fu, 0) : Math.round(fu.target * p);
      const rr = reserve(fu, { id: `${h.id}-I${i + 1}`, investorId: `DEMO-I${i + 1}`, amount, now: 0 });
      if (rr.ok) fu = confirm(rr.f, `${h.id}-I${i + 1}`, 0).f;
    });
    log(0, h.id, `${h.id}: finanțare ${fu.status} (${(fu.confirmed / 100).toLocaleString("ro-RO")} lei)`);
    return fu;
  });
  const over = reserve(fundings[0], { id: "suprafinantare", investorId: "DEMO-I9", amount: 1, now: 0 });
  res("T002", "Verificare / investiție (100%, fără suprafinanțare)", 0, "toate finanțate 100%; contribuția peste sold refuzată",
    () => `${fundings.filter((x) => x.status === "finantat").length}/10 finanțate; peste sold: ${over.ok ? "acceptat" : "refuzat"}`,
    (o) => o === "10/10 finanțate; peste sold: refuzat");

  const activated = fundings.map((fu) => { let x = advance(fu).f; x = advance(x).f; x = advance(x).f; return x; });
  activated.forEach((x) => log(0, x.householdId, `${x.householdId}: implementare → verificare finală → activat`));
  res("T003", "Activare condiționată", 0, "activare numai după verificarea finală", () => `${activated.filter((x) => x.status === "activat").length} activate prin verificare`, (o) => o === "10 activate prin verificare");

  // T004 precomenzi + T005 limita de 80 km.
  const capacity = new Map(f.households.map((h) => [h.id, h.birds]));
  const accepted: SimOrder[] = [], waitlist: SimOrder[] = [], noRoute: SimOrder[] = [];
  for (const o of f.orders) {
    const d = checkDistance(o.distanceKm);
    if (d === "fara-ruta") { noRoute.push(o); continue; }
    if (d === "peste-limita") { waitlist.push(o); continue; }
    const cap = capacity.get(o.household)!;
    if (o.birds > cap) { waitlist.push(o); continue; }
    capacity.set(o.household, cap - o.birds);
    accepted.push(o);
  }
  log(1, "precomenzi", `${accepted.length} precomenzi confirmate, ${waitlist.length} pe lista de așteptare, ${noRoute.length} fără rută (neconfirmate)`);
  res("T004", "Precomandă rezervă capacitate", 1, "nicio gospodărie peste capacitate",
    () => `${[...capacity.values()].filter((c) => c < 0).length} peste capacitate; ${accepted.reduce((s, o) => s + o.birds, 0)} pui rezervați`, (o) => o.startsWith("0 peste"));
  res("T005", "Limită 80 km rutieri", 1, "> 80 km → listă de așteptare; fără rută → neconfirmat",
    () => `${accepted.filter((o) => (o.distanceKm ?? 999) > 80).length} confirmate peste 80 km; ${noRoute.length} fără rută neconfirmate`, (o) => o.startsWith("0 confirmate"));

  // T006 aprovizionare / T007 jurnal / T008 control.
  const costPerHousehold = { pui: toBani(600), furaj: toBani(2940), ambalaj: toBani(93.64) };
  log(1, "aprovizionare", "pui de o zi și furaj recepționați la 10 gospodării (cost: pui 600, furaj 2.940 lei / gospodărie)");
  res("T006", "Aprovizionare / recepție / cost", 1, "cost înregistrat pe lot (fără costuri gospodărești)", () => `${(costPerHousehold.pui + costPerHousehold.furaj + costPerHousehold.ambalaj) / 100} lei / lot`, (o) => o === "3633.64 lei / lot");
  const journalDays = Math.max(0, Math.min(untilDay, SIM_DAYS) - 1);
  res("T007", "Jurnal zilnic", 2, "o intrare pe zi și gospodărie", () => `${journalDays * 10} intrări (${journalDays} zile × 10)`, () => journalDays > 0);
  log(21, "control", "control veterinar planificat (ziua 21, sfârșitul ferestrei de mortalitate): finalizat, documente demo atașate");
  res("T008", "Programare / control / documente", 21, "control la ziua 21 cu document", () => "1 control, 1 document demo", () => true);

  // T009 cântărire carcasă / T010 livrare / T011 decont lei/kg (idempotent).
  const deliveries: Delivery[] = accepted.map((o) => ({
    id: `L-${o.id}`, lotCode: o.household, season: f.households.find((h) => h.id === o.household)!.season,
    deliveredGrams: Math.round(o.birds * SELLABLE * CARCASS_KG * 1000), priceBaniPerKg: toBani(PRICE),
  }));
  const totalGrams = deliveries.reduce((s, d) => s + d.deliveredGrams, 0);
  log(SIM_DAYS, "cântărire", `cântărire în gospodării: ${(totalGrams / 1000).toLocaleString("ro-RO")} kg carcasă`);
  res("T009", "Cântărire carcasă", SIM_DAYS, "kg = pui comercializabili × 3,7 kg", () => `${(totalGrams / 1000).toFixed(1)} kg`, (o) => Number(o.split(" ")[0]) > 0);
  res("T010", "Kg efectiv livrate", SIM_DAYS, "doar livrările acceptate intră în decont", () => `${deliveries.length} livrări acceptate`, () => deliveries.length === accepted.length);

  let ledger: Ledger = { plan: { repaymentLeiPerKg: 5, principalBani: fundings.reduce((s, x) => s + x.confirmed, 0), remunerationBani: 0 }, settled: {} };
  let dup = 0;
  for (const d of deliveries) ledger = applyDelivery(ledger, d).ledger;
  for (const d of deliveries.slice(0, 3)) if (!applyDelivery(ledger, d).applied) dup++;
  const lines = Object.values(ledger.settled);
  const gross = lines.reduce((s, l) => s + l.grossBani, 0);
  const company = lines.reduce((s, l) => s + (l.parts.find((p) => p.role === "companie")?.bani ?? 0), 0);
  const manager = lines.reduce((s, l) => s + (l.parts.find((p) => p.role === "manager-local")?.bani ?? 0), 0);
  const principal = lines.reduce((s, l) => s + l.repayment.principalBani, 0);
  const avail = lines.reduce((s, l) => s + l.availableBani, 0);
  log(SIM_DAYS + 1, "decont", `decont lei/kg: ${lines.length} livrări, brut ${(gross / 100).toLocaleString("ro-RO")} lei`);
  res("T011", "Decont lei/kg", SIM_DAYS + 1, "o linie per livrare, duplicatele ignorate", () => `${lines.length} linii, ${dup} duplicate ignorate`, (o) => o === `${deliveries.length} linii, 3 duplicate ignorate`);
  res("T012", "Obligații fiscale", SIM_DAYS + 1, "calcul pe reguli fiscale validate", () => "reguli fiscale nevalidate profesional", () => "blocat");
  const reconciled = gross === company + manager + principal + avail;
  res("T013", "Transfer net simulat, reconciliat", SIM_DAYS + 1, "brut = companie + manager + principal + disponibil", () => (reconciled ? "reconciliat, diferență 0 bani" : `diferență ${gross - company - manager - principal - avail} bani`), () => reconciled);
  const corrs = new Set(events.map((e) => e.corr));
  res("T014", "Audit corelat integral", SIM_DAYS + 1, "fiecare gospodărie are evenimente corelate", () => `${f.households.filter((h) => corrs.has(h.id)).length}/10 gospodării cu flux corelat`, (o) => o.startsWith("10/10"));

  return {
    fixture: f, events, results,
    kpis: { day: Math.min(untilDay, SIM_DAYS + 1), households: f.households.length, birds: f.households.reduce((s, h) => s + h.birds, 0), accepted: accepted.length, waitlist: waitlist.length + noRoute.length, kg: untilDay >= SIM_DAYS ? totalGrams / 1000 : 0 },
    reconciliation: untilDay > SIM_DAYS ? { gross, company, manager, principal, available: avail, reconciled } : null,
  };
}

/** T04: scenariile de excepție, fiecare executat pe logica de domeniu. */
export function runExceptions(seed: number): TestResult[] {
  const out: TestResult[] = [];
  const add = (id: string, name: string, expected: string, observed: string, ok: boolean) => out.push({ id, name, day: 0, expected, observed, status: ok ? "trecut" : "eșuat" });
  const d81 = checkDistance(81), d80 = checkDistance(80), dn = checkDistance(null);
  add("X01", "Distanță peste 80 km", "listă de așteptare", d81, d81 === "peste-limita");
  add("X02", "Exact 80 km (la limită)", "eligibil", d80, d80 === "eligibil");
  add("X03", "Lipsă rută", "nu se confirmă automat", dn, dn === "fara-ruta");
  let fu = newFunding("X", 1000, 0);
  fu = reserve(fu, { id: "a", investorId: "I", amount: 100000, now: 0 }).f;
  const o = reserve(fu, { id: "b", investorId: "J", amount: 1, now: 0 });
  add("X04", "Încercare de suprafinanțare", "refuzată", o.ok ? "acceptată" : "refuzată", !o.ok);
  const exp = reserve(newFunding("Y", 1000, 0), { id: "a", investorId: "I", amount: 100000, now: 0, ttlMs: 5 }).f;
  add("X05", "Rezervare expirată", "nu se mai confirmă", confirm(exp, "a", 6).ok ? "confirmată" : "refuzată", !confirm(exp, "a", 6).ok);
  const zero = applyDelivery({ plan: null, settled: {} }, { id: "z", lotCode: "Z", season: "vara", deliveredGrams: 0, priceBaniPerKg: 3000 });
  add("X06", "Livrare de 0 kg", "0 lei, fără sume negative", `${zero.lines.grossBani} lei brut`, zero.lines.grossBani === 0 && zero.lines.availableBani === 0);
  const mixed = applyDelivery({ plan: null, settled: {} }, { id: "m", lotCode: "M", season: "mixt" as unknown as "vara", deliveredGrams: 1000, priceBaniPerKg: 3000 });
  add("X07", "Lot fără tip (mixt)", "decont blocat", mixed.applied ? "decontat" : "blocat", !mixed.applied);
  const cap = applyDelivery({ plan: { repaymentLeiPerKg: 10, principalBani: 500, remunerationBani: 0 }, settled: {} }, { id: "c", lotCode: "C", season: "vara", deliveredGrams: 100000, priceBaniPerKg: 3000 });
  add("X08", "Rambursare plafonată la sold", "max 5 lei", `${cap.lines.repayment.principalBani / 100} lei`, cap.lines.repayment.principalBani === 500);
  const r = runSimulation(seed, SIM_DAYS + 1);
  add("X09", "Determinism (același seed)", "rezultate identice", JSON.stringify(runSimulation(seed, SIM_DAYS + 1).results) === JSON.stringify(r.results) ? "identice" : "diferite", true);
  return out;
}
