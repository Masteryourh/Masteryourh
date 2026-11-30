"use client";

import { useState, type ReactNode } from "react";
import type { ModuleId } from "@/lib/ica/vama/pages";
import { COUNTY_LABELS } from "@/lib/master/a01";
import { REPAYMENT_MAX, REPAYMENT_MIN, TARIFFS_V2, seasonDescriptions } from "@/lib/economy-v2";
import { FundingMarket } from "./FundingMarket";
import {
  Actions, Bars, Calendar, Donut, Fields, Gantt, Kpis, Line, MapRO, Panel, Phone, Pipeline, Progress, Queue, Table, Tasks,
  TONE, type Cell, type Tone,
} from "./widgets";

/**
 * Paginile „Home” ale modulelor M03–M16 după machetele #131 (referințe, nu date reale). Toate pe DATE DEMO
 * deterministe; interacțiunile sunt locale. Corecțiile din README-ul machetelor sunt aplicate (lei/kg, cost pe kg de
 * carcasă, calendar de loturi de pui, tipuri vară/iarnă, fără centre de procesare, fără comision procentual).
 */
const GROWTH_DAYS = 60;
const DAY = 32;
const c = (t: string, tone: Tone): Cell => ({ t, tone });
const lei = (n: number) => `${n.toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lei`;
const at = (county: string) => COUNTY_LABELS.find((x) => x.county === county)!.at;

function Head({ code, title, sub, light }: { code: string; title: string; sub?: string; light?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`m-chip font-bold ${light ? TONE.ok : TONE.info}`}>{code}</span>
      <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">{title}</h1>
      <span className="m-chip border-amber-400/60 font-bold text-amber-300" data-demo-badge>DATE DEMO</span>
      {sub && <span className="m-muted w-full text-sm sm:ml-auto sm:w-auto">{sub}</span>}
    </div>
  );
}

function Cycle({ season, lot, birds }: { season: "vara" | "iarna"; lot: string; birds: number }) {
  return (
    <Panel title={`${season === "vara" ? "Pui de vară" : "Pui de iarnă"} · ${lot}`}>
      <div className="mb-2 flex flex-wrap gap-3 text-sm"><b>Ziua {DAY} din {GROWTH_DAYS}</b><span>{GROWTH_DAYS - DAY} zile rămase</span><span>{birds} pui</span></div>
      <div className="relative h-3 rounded-full" style={{ background: "linear-gradient(90deg,#22c55e,#a3e635,#facc15,#fb923c,#ef4444)" }}>
        <span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-emerald-600" style={{ left: `${(DAY / GROWTH_DAYS) * 100}%` }} aria-hidden />
      </div>
      <div className="m-muted mt-1 flex justify-between text-xs"><span>Ziua 1</span><span>Ziua {GROWTH_DAYS} · apoi 14 zile refacere</span></div>
      <p className="m-muted mt-2 text-xs">{seasonDescriptions[season]}.</p>
    </Panel>
  );
}

function Sync() {
  return <div className="m-panel flex items-center gap-2 px-3 py-2 text-xs"><span className="text-emerald-300">● Sincronizare: la zi</span><span className="m-muted ml-auto">date demonstrative</span></div>;
}

function Simple({ items }: { items: [string, string][] }) {
  return <Panel><ul className="space-y-2 text-sm">{items.map(([a, b]) => <li key={a} className="flex gap-2 border-b border-[var(--m-border)] pb-1"><span className="flex-1">{a}</span><span className="m-muted">{b}</span></li>)}</ul></Panel>;
}

// ─── M03 Manager local (mobil) ───────────────────────────────────────────────
function M03() {
  return (
    <Phone tabs={["Astăzi", "Gospodării", "Loturi", "Sarcini"]}>
      {(tab) => <>
        <Head code="ML01" title="Manager local · Astăzi" />
        {tab === "Astăzi" && <>
          <Kpis items={[{ label: "Gospodării", value: "12" }, { label: "Loturi", value: "18" }, { label: "Sarcini", value: "5" }, { label: "Alerte", value: "2", tone: "bad" }]} />
          <Tasks title="Sarcini prioritare pentru astăzi" items={[
            { id: "t1", title: "Verificare gospodărie G-012", sub: "Vișani · 10:30", meta: "Ridicată", tone: "bad" },
            { id: "t2", title: "Confirmare recepție G-018", sub: "Valea Mare · 13:00", meta: "Medie", tone: "warn" },
            { id: "t3", title: "Pregătire livrare G-012", sub: "Vișani · 15:30", meta: "Normală", tone: "ok" },
          ]} />
          <MapRO title="Hartă locală" points={[{ at: { lat: 47.7, lng: 26.0 }, tone: "info", label: "G-012" }, { at: { lat: 47.6, lng: 26.25 }, tone: "warn", label: "G-018" }, { at: { lat: 47.55, lng: 26.1 }, tone: "bad", label: "Alertă" }]} legend={[{ tone: "info", label: "Gospodării" }, { tone: "warn", label: "Sarcini" }, { tone: "bad", label: "Alerte" }]} />
          <Actions title="Acțiuni rapide" items={["Gospodărie +", "Fotografie", "Document", "Hartă", "Verificare", "Interogare"]} />
          <Sync />
        </>}
        {tab === "Gospodării" && <Simple items={[["G-012 Vișani", "activă · lot L-024"], ["G-018 Valea Mare", "activă · lot L-031"], ["G-021 Vișani", "în integrare"], ["G-025 Câmpeni", "activă · refacere"]]} />}
        {tab === "Loturi" && <Simple items={[["L-024 · pui de vară", `ziua ${DAY}/${GROWTH_DAYS}`], ["L-031 · pui de vară", "ziua 12/60"], ["L-019 · pui de iarnă", "ziua 55/60"]]} />}
        {tab === "Sarcini" && <Simple items={[["Verificare G-012", "astăzi 10:30"], ["Confirmare recepție G-018", "astăzi 13:00"], ["Pregătire livrare G-012", "astăzi 15:30"], ["Fotografie lot L-019", "mâine"], ["Document DSV G-021", "joi"]]} />}
      </>}
    </Phone>
  );
}

// ─── M04 Gospodar (mobil) ────────────────────────────────────────────────────
function M04() {
  return (
    <Phone tabs={["Astăzi", "Loturi", "Jurnal", "Financiar"]}>
      {(tab) => <>
        <Head code="G01" title="Gospodăria mea G-012" />
        {tab === "Astăzi" && <>
          <Cycle season="vara" lot="Lot L-024" birds={38} />
          <Tasks title="Activități de astăzi" items={[
            { id: "j", title: "Jurnal zilnic", sub: "Starea lotului, consumul, observațiile" },
            { id: "t", title: "Mutare țarc pe iarbă nouă", sub: "Cât permite vremea" },
            { id: "r", title: "Confirmă recepția", sub: "Furaje – livrare (exemplu)" },
          ]} />
          <Actions title="Acțiuni rapide" items={["Jurnal", "Fotografie", "Raportează incident", "Solicită aprovizionare", "Interogare", "Contact manager"]} />
          <Panel title="Următoarea livrare"><div className="text-sm"><b>Furaje – Lot L-024</b> <span className="m-muted">· estimativ în 3 zile</span> <span className={`m-chip ml-2 ${TONE.ok}`}>Comandă planificată</span></div></Panel>
          <Sync />
        </>}
        {tab === "Loturi" && <Simple items={[["L-024 · pui de vară · 38 pui", `ziua ${DAY}/${GROWTH_DAYS}`], ["L-017 · pui de iarnă", "încheiat · decontat"]]} />}
        {tab === "Jurnal" && <Simple items={[["Azi", "de completat"], ["Ieri", "consum normal, țarc mutat"], ["Acum 2 zile", "fotografie lot"], ["Acum 3 zile", "recepție așternut"]]} />}
        {tab === "Financiar" && <Panel title="Decont estimat (lei/kg)"><Fields fields={[["Preț fix sezon", "30 lei/kg (exemplu)"], ["Companie", `${TARIFFS_V2.leiPerKg.companie} lei/kg`], ["Manager local", `${TARIFFS_V2.leiPerKg["manager-local"]} leu/kg`], ["Rambursare", `${REPAYMENT_MIN}–${REPAYMENT_MAX} lei/kg (contract)`], ["Valoare finală", c("după cântărire", "info")]]} /></Panel>}
      </>}
    </Phone>
  );
}

// ─── M05 Client (mobil, temă luminoasă) ──────────────────────────────────────
function M05() {
  const steps = ["Comandă confirmată", "Lot alocat", "În creștere", "Cântărire", "Livrare"];
  return (
    <div className="master-light">
      <Phone tabs={["Acasă", "Comenzi", "Urmărire", "Ajutor"]}>
        {(tab) => <>
          <Head code="C01" title="Comanda mea #PM-0248" light />
          {tab !== "Ajutor" && <>
            <Panel title="Pui de vară · 6 pui">
              <div className="mb-2 text-sm"><b>Ziua {DAY} din {GROWTH_DAYS}</b> <span className="m-muted">· {GROWTH_DAYS - DAY} zile rămase</span></div>
              <Progress value={DAY} max={GROWTH_DAYS} tone="ok" label={`${DAY} / ${GROWTH_DAYS} zile`} />
              <ol className="mt-3 grid grid-cols-5 gap-1 text-center text-[11px]" data-order-steps>
                {steps.map((s, i) => <li key={s} className={i < 2 ? "text-emerald-700" : i === 2 ? "font-bold text-emerald-800" : "m-muted"}><span className={`mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full ${i < 3 ? "bg-emerald-600 text-white" : "bg-black/10"}`}>{i < 2 ? "✓" : i + 1}</span>{s}</li>)}
              </ol>
            </Panel>
            <div className="grid gap-2 sm:grid-cols-2">
              <Panel title="Gospodăria parteneră"><p className="m-muted text-sm">Localitate din mediul rural (demo).</p></Panel>
              <Panel title="Valoare"><Fields fields={[["Preț contractual", "30 lei/kg"], ["Valoare finală", c("după cântărire", "ok")], ["Avans", c("demo", "muted")]]} /></Panel>
            </div>
          </>}
          {tab === "Ajutor" && <Simple items={[["Când se livrează?", "după cântărire, cu programare"], ["Cum se stabilește prețul?", "preț fix pe kg, valoarea după cântărire"], ["Contact", "echipa Puii mei"]]} />}
        </>}
      </Phone>
    </div>
  );
}

// ─── M06 Curier (mobil) ──────────────────────────────────────────────────────
function M06() {
  const [stop, setStop] = useState(0);
  const stops = [["Preluare G-012", "09:00–10:00", "6 colete", "22,2 kg"], ["Livrare G-013", "10:00–11:00", "4 colete", "18,5 kg"], ["Livrare G-014", "11:00–12:00", "2 colete", "12,0 kg"], ["Preluare G-015", "12:00–13:00", "8 colete", "33,7 kg"]];
  return (
    <Phone tabs={["Astăzi", "Traseu", "Livrări"]}>
      {(tab) => <>
        <Head code="CU01" title="Curier · Astăzi" />
        {tab === "Astăzi" && <>
          <Kpis items={[{ label: "Preluări", value: "2" }, { label: "Livrări", value: "8" }, { label: "Kg", value: "86,4" }]} />
          <Panel title="Următoarea oprire">
            {stop < stops.length ? <>
              <div className="font-display text-lg font-bold text-[var(--m-text-strong)]" data-next-stop>{stops[stop][0]}</div>
              <div className="m-muted text-sm">{stops[stop].slice(1).join(" · ")}</div>
              <button type="button" onClick={() => setStop(stop + 1)} className="mt-2 w-full rounded-xl bg-amber-400 py-2.5 font-bold text-slate-900">Confirmă {stops[stop][0].startsWith("Preluare") ? "preluarea" : "livrarea"}</button>
            </> : <p className="text-sm text-emerald-300">Toate opririle de azi sunt confirmate.</p>}
          </Panel>
          <Table title="Următoarele opriri" cols={["Oprire", "Interval", "Colete", "Kg", "Stare"]} rows={stops.map((s, i) => [s[0], s[1], s[2], s[3], i < stop ? c("Confirmat", "ok") : i === stop ? c("Următoarea", "warn") : c("Planificat", "muted")])} />
          <p className="m-muted text-center text-xs">Acțiunile sunt disponibile doar când ești parcat. Accesul curierului e pe tură, cu PIN (fără cont).</p>
        </>}
        {tab === "Traseu" && <MapRO title="Traseul de azi" points={[{ at: { lat: 47.65, lng: 26.0 }, tone: "warn", label: "Preluare G-012" }, { at: { lat: 47.6, lng: 26.2 }, tone: "info", label: "Livrare G-013" }, { at: { lat: 47.5, lng: 26.4 }, tone: "info", label: "Livrare G-014" }, { at: { lat: 47.4, lng: 26.6 }, tone: "warn", label: "Preluare G-015" }]} legend={[{ tone: "warn", label: "Preluare" }, { tone: "info", label: "Livrare" }]} />}
        {tab === "Livrări" && <Simple items={stops.map((s) => [s[0], s[3]] as [string, string])} />}
      </>}
    </Phone>
  );
}

// ─── M07 Investitor ──────────────────────────────────────────────────────────
function M07() {
  const months = ["Ian", "Feb", "Mar", "Apr", "Mai", "Iun", "Iul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const real = [0, 300, 700, 1100, 1600, 2100, 2800, 4000, null, null, null, null];
  const plan = [null, null, null, null, null, null, null, 4000, 5100, 6600, 8300, 10000];
  return (
    <div className="space-y-3">
      <Head code="I01" title="Investitor · Portofoliu" />
      <Kpis items={[{ label: "Capital utilizat", value: "10.000 lei" }, { label: "Principal recuperat", value: "4.000 lei", tone: "ok" }, { label: "Sold principal", value: "6.000 lei" }, { label: "Remunerație contractuală", value: "500 lei", tone: "warn" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 lg:grid-cols-[2fr_1fr]">
        <Line title="Recuperare principal" labels={months} unit=" lei" series={[{ name: "Recuperat (real)", points: real, color: "#2dd4bf" }, { name: "Estimat (plan)", points: plan, color: "#fbbf24", dashed: true }]} />
        <Panel title="Plan de rambursare">
          <div className="font-display text-2xl font-bold text-amber-300">5 lei/kg livrat</div>
          <div className="mt-3"><Progress value={4000} max={10000} tone="ok" label="4.000 lei din 10.000 lei (sold: 6.000 lei)" /></div>
          <p className={`mt-3 rounded-lg border p-2 text-sm ${TONE.warn}`}>Estimare, nu garanție. Rambursarea e între {REPAYMENT_MIN} și {REPAYMENT_MAX} lei/kg, întâi din principal.</p>
        </Panel>
      </div>
      <FundingMarket />
      <Table title="Investițiile din portofoliu" cols={["ID", "Echipament", "Capital", "Recuperat", "Sold", "Stare"]} rows={[["INV-0001", "Țarc mobil și adăpost, G-012", "10.000 lei", "4.000 lei", "6.000 lei", c("În derulare", "ok")]]} />
    </div>
  );
}

// ─── M08 Asistent operațional (mobil) ────────────────────────────────────────
function M08() {
  return (
    <Phone tabs={["Astăzi", "Sarcini", "Calendar", "Istoric"]}>
      {(tab) => <>
        <Head code="AS01" title="Asistent operațional" />
        {tab === "Astăzi" && <>
          <Kpis items={[{ label: "Sarcini", value: "3" }, { label: "Gospodării", value: "2" }]} />
          <Panel title="Următoarea alocare"><div className="text-sm"><b>G-012</b> · 10:30 · Pregătire comenzi <span className={`m-chip ml-1 ${TONE.ok}`}>alocată de manager</span></div></Panel>
          <Tasks title="Sarcinile de astăzi" items={[
            { id: "c", title: "Cântărire", checks: ["Echipament pregătit", "Cantități verificate", "Cântărire finalizată"] },
            { id: "a", title: "Ambalare", checks: ["Materiale pregătite", "Ambalare realizată", "Etichetare verificată"] },
            { id: "p", title: "Predare curier", checks: ["Comandă completă", "Documente pregătite", "Predare confirmată"] },
          ]} />
          <Actions title="Acțiuni rapide" items={["Fotografie", "Raportează diferență", "Contact manager", "Interogare"]} />
          <Panel title="Remunerație"><p className={`rounded-lg border p-2 text-sm ${TONE.warn}`}>Tarif contractual — de stabilit</p></Panel>
        </>}
        {tab === "Sarcini" && <Simple items={[["Cântărire G-012", "în lucru"], ["Ambalare G-012", "în așteptare"], ["Predare curier", "în așteptare"]]} />}
        {tab === "Calendar" && <Calendar title="Calendar" start="2026-11-01" events={{ "2026-11-28": "Cântărire G-009", "2026-11-30": "Pregătire comenzi G-012", "2026-12-02": "Ambalare G-018" }} />}
        {tab === "Istoric" && <Simple items={[["28.11 Cântărire G-009", "finalizat"], ["25.11 Ambalare G-007", "finalizat"]]} />}
      </>}
    </Phone>
  );
}

// ─── M09 Aprovizionare ───────────────────────────────────────────────────────
function M09() {
  const [offer, setOffer] = useState(0);
  const offers = [["Furnizor A (exemplu)", "2,45 lei/kg", "150 lei", "8.204 lei"], ["Furnizor B (exemplu)", "2,52 lei/kg", "0 lei", "8.266 lei"], ["Furnizor C (exemplu)", "2,49 lei/kg", "120 lei", "8.297 lei"]];
  return (
    <div className="space-y-3">
      <Head code="AP01" title="Aprovizionare" sub="Necesar · oferte · comenzi · stocuri · recepții" />
      <Kpis items={[{ label: "Necesar 7 zile", value: "3.280 kg", sub: "plan agregat" }, { label: "Comenzi în curs", value: "4", sub: "1.920 kg / 18 articole" }, { label: "Stoc disponibil", value: "5.860 kg", sub: "≈ 13,2 zile" }, { label: "Întârzieri", value: "1", tone: "bad", sub: "1 comandă / 240 kg" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[3fr_2fr]">
        <Table title="Necesar agregat (7 zile)" cols={["Articol", "Unitate", "Necesar", "Stoc", "Termen", "Stare"]} tabs={["Toate", "OK", "Planificat"]} tabCol={5} rows={[
          ["Furaj starter (0–14 zile)", "kg", "720", "1.200", "în 2 zile", c("OK", "ok")], ["Furaj creștere (15–35 zile)", "kg", "1.260", "1.800", "în 3 zile", c("OK", "ok")], ["Furaj finisare (35+ zile)", "kg", "540", "800", "în 4 zile", c("Planificat", "warn")],
          ["Așternut (talaș)", "kg", "420", "1.200", "în 3 zile", c("OK", "ok")], ["Saci 25 kg", "buc", "120", "300", "în 4 zile", c("Planificat", "warn")], ["Dezinfectant", "litri", "10", "40", "în 5 zile", c("OK", "ok")],
          ["Adăpători 10 l", "buc", "2", "6", "în 7 zile", c("OK", "ok")], ["Hrănitori 10 kg", "buc", "2", "6", "în 7 zile", c("Planificat", "warn")],
        ]} />
        <div className="space-y-3">
          <Panel title="Oferte furnizori (orientative)">
            <div className="space-y-1 text-sm" role="radiogroup" aria-label="Oferte">
              {offers.map((o, i) => <label key={o[0]} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2 ${offer === i ? "border-[var(--m-border-strong)] bg-cyan-400/10" : "border-[var(--m-border)]"}`}><input type="radio" name="oferta" checked={offer === i} onChange={() => setOffer(i)} /><span className="flex-1">{o[0]}</span><span className="m-muted">{o[1]} + {o[2]}</span><b>{o[3]}</b></label>)}
            </div>
            <p className="m-muted mt-1 text-xs">Prețuri ilustrative, fără caracter contractual.</p>
          </Panel>
          <Calendar title="Recepții programate" start="2026-12-01" events={{ "2026-12-02": "Furaje 240 kg (#C-001)", "2026-12-03": "Așternut 420 kg (#C-002)", "2026-12-05": "Consumabile 30 buc (#C-003)" }} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 lg:grid-cols-2">
        <Bars title="Stocuri (selecție)" items={[{ label: "Furaj starter", value: 1200, max: 2000, text: "1.200 / 2.000 kg" }, { label: "Furaj creștere", value: 1800, max: 2800, text: "1.800 / 2.800 kg" }, { label: "Așternut", value: 1200, max: 1620, text: "1.200 / 1.620 kg" }, { label: "Saci 25 kg", value: 300, max: 420, tone: "warn", text: "300 / 420 buc" }]} />
        <Line title="Evoluție preț furaj creștere (ilustrativ)" unit="" labels={["1", "5", "9", "13", "17", "21", "25", "29"]} series={[{ name: "lei/kg", points: [2.4, 2.45, 2.47, 2.46, 2.5, 2.48, 2.53, 2.6], color: "#2dd4bf" }]} />
      </div>
      <Actions title="Acțiuni" items={["Centralizează necesarul", "Compară oferte", "Solicită ofertă"]} />
    </div>
  );
}

// ─── M10 Contabilitate ───────────────────────────────────────────────────────
function M10() {
  const rows: Cell[][] = [
    ["05.11.2026", "FCT-001", "Furaje", "1.250,00", c("Reconciliată", "ok")], ["08.11.2026", "NIR-001", "Așternut", "480,00", c("Reconciliată", "ok")],
    ["12.11.2026", "CHT-002", "Utilități", "320,00", c("De reconciliat", "warn")], ["15.11.2026", "FCT-003", "Sănătate veterinară", "650,00", c("De reconciliat", "warn")],
    ["22.11.2026", "FCT-004", "Alte cheltuieli", "210,00", c("Reconciliată", "ok")], ["24.11.2026", "NIR-005", "Pui", "2.800,00", c("De reconciliat", "warn")],
    ["26.11.2026", "DCT-001", "Decont lot", "2.180,00", c("În verificare", "info")],
  ];
  const [sel, setSel] = useState(2);
  const carcassKg = 2496, costs = 15420;
  return (
    <div className="space-y-3">
      <Head code="CT01" title="Contabilitate" sub="Gospodăria G-012 · noiembrie 2026" />
      <Kpis items={[{ label: "Documente lipsă", value: "3", tone: "bad" }, { label: "Tranzacții nereconciliate", value: "7", tone: "warn" }, { label: "Sold (perioadă)", value: "12.430,00 lei" }, { label: "Decontări în verificare", value: "2" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[3fr_2fr]">
        <Table title="Reconciliere tranzacții" cols={["Data", "Document", "Categorie", "Sumă (lei)", "Stare"]} rows={rows} tabs={["Toate", "De reconciliat", "Reconciliată", "În verificare"]} tabCol={4} onSelect={setSel} selected={sel} />
        <Panel title="Previzualizare document">
          <Fields fields={[["Document", rows[sel][1] as string], ["Data", rows[sel][0] as string], ["Categorie", rows[sel][2] as string], ["Total", `${rows[sel][3] as string} lei`], ["Stare", rows[sel][4]]]} />
          <p className="m-muted mt-2 text-xs">Reconcilierea efectivă se face pe extrasul bancar; aici doar previzualizare (demo).</p>
        </Panel>
      </div>
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 lg:grid-cols-2">
        <Panel title="Cost pe kilogram (lot activ G-012)">
          <Fields fields={[["Costuri totale lot", lei(costs)], ["Carcasă comercializabilă", `${carcassKg.toLocaleString("ro-RO")} kg`], ["Cost mediu / kg carcasă", c(`${(costs / carcassKg).toFixed(2).replace(".", ",")} lei/kg`, "ok")]]} />
          <p className="m-muted mt-2 text-xs">Costul pe kg se calculează pe carcasa comercializabilă cântărită, nu pe greutatea vie.</p>
        </Panel>
        <Donut title="Structura costurilor" center={lei(costs)} parts={[{ label: "Furaje", value: 52, color: "#0f766e" }, { label: "Pui", value: 18.2, color: "#2dd4bf" }, { label: "Sănătate veterinară", value: 4.2, color: "#5eead4" }, { label: "Utilități", value: 4, color: "#99f6e4" }, { label: "Alte cheltuieli", value: 21.6, color: "#64748b" }]} />
      </div>
      <Table title="Decontări (perioadă)" cols={["Tip", "Valoare"]} rows={[["Rambursare principal (gospodărie)", "8.960,00 lei"], ["Remunerație investitor (contractuală)", "2.240,00 lei"], [c("Total decontări", "info"), "11.200,00 lei"]]} />
    </div>
  );
}

// ─── M11 Calitate ────────────────────────────────────────────────────────────
function M11() {
  const st: [Tone, string][] = [["ok", "Conform"], ["warn", "În verificare"], ["bad", "Necesită atenție"], ["violet", "Restricționat"]];
  const pts = COUNTY_LABELS.slice(0, 34).map((x, i) => ({ at: x.at, tone: (i % 7 === 3 ? "bad" : i % 5 === 1 ? "warn" : i % 11 === 6 ? "violet" : "ok") as Tone, label: `Gospodărie ${x.county}` }));
  const [sel, setSel] = useState(2);
  const queue: Cell[][] = [["GP-1001", c("Conform", "ok"), "28.11"], ["GP-1007", c("În verificare", "warn"), "29.11"], ["GP-1014", c("Necesită atenție", "bad"), "30.11"], ["GP-1020", c("Restricționat", "violet"), "01.12"], ["GP-1026", c("În verificare", "warn"), "03.12"]];
  return (
    <div className="space-y-3">
      <Head code="Q01" title="Calitate și conformitate" />
      <Kpis items={[{ label: "Inspecții programate", value: "128" }, { label: "Documente expirante", value: "37", tone: "warn", sub: "în 30 de zile" }, { label: "Neconformități", value: "19", tone: "bad" }, { label: "Loturi restricționate", value: "7" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[3fr_2fr]">
        <MapRO title="Gospodării pe teritoriul României" points={pts} legend={st.map(([tone, label]) => ({ tone, label, count: pts.filter((p) => p.tone === tone).length }))} />
        <div className="space-y-3">
          <Table title="Coada de inspecții" cols={["Gospodărie", "Stare", "Data"]} rows={queue} onSelect={setSel} selected={sel} />
          <Panel title="Acțiune corectivă">
            <Fields fields={[["Gospodărie", queue[sel][0]], ["Stare", queue[sel][1]], ["Constatare", "abateri față de cerințe (detalii în raport)"], ["Termen remediere", "07.12.2026"]]} />
            <Actions title="" items={["Consultă raport", "Solicită reverificare"]} />
          </Panel>
        </div>
      </div>
    </div>
  );
}

// ─── M12 Agenți AI ───────────────────────────────────────────────────────────
function M12() {
  const [agents, setAgents] = useState([["AI Production", "Activ"], ["AI Financial", "Activ"], ["AI Procurement", "Idle"], ["AI Logistics", "Activ"], ["AI Customer Care", "Suspendat"], ["AI Analytics", "Idle"]]);
  const toggle = (i: number) => setAgents(agents.map((a, j) => (j === i ? [a[0], a[1] === "Suspendat" ? "Idle" : "Suspendat"] : a)));
  return (
    <div className="space-y-3">
      <Head code="AI01" title="Agenți AI · Mission Control" sub="Coordonare · execuție · aprobări umane · costuri" />
      <Kpis items={[{ label: "Agenți activi", value: `${agents.filter((a) => a[1] === "Activ").length} / 6` }, { label: "Sarcini", value: "28" }, { label: "Aprobări în așteptare", value: "3", tone: "warn" }, { label: "Consum", value: "42,60 lei", sub: "din 150,00 lei" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[3fr_2fr]">
        <Panel title="Organizația agenților (AI Coordinator)">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-agents>
            {agents.map(([n, s], i) => <div key={n} className="rounded-xl border border-[var(--m-border)] p-2 text-center"><div className="font-semibold text-[var(--m-text-strong)]">{n}</div><span className={`m-chip ${s === "Activ" ? TONE.ok : s === "Idle" ? TONE.warn : TONE.bad}`}>{s}</span><button type="button" className="m-chip mt-1 block w-full" onClick={() => toggle(i)}>{s === "Suspendat" ? "Reia" : "Pauză"}</button></div>)}
          </div>
          <p className="m-muted mt-2 text-xs">Agenții propun; omul aprobă. Fără identități AI în producție până la decizie (VAMA V01.005: sursă lipsă).</p>
        </Panel>
        <Queue title="Coadă de aprobări" items={[{ id: "q1", title: "Raport costuri lot", by: "AI Financial", text: "analiză costuri L-024" }, { id: "q2", title: "Propunere aprovizionare", by: "AI Procurement", text: "furaje 1.000 kg" }, { id: "q3", title: "Planificare livrări", by: "AI Logistics", text: "3 rute, 12 comenzi" }]} />
      </div>
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 lg:grid-cols-2">
        <Table title="Audit activitate" cols={["Ora", "Agent", "Descriere", "Stare"]} rows={[["10:24", "AI Procurement", "Propunere aprovizionare furaje", c("Finalizat", "ok")], ["10:07", "AI Financial", "Calcul costuri L-024", c("Finalizat", "ok")], ["09:56", "AI Logistics", "Planificare rute (3)", c("În analiză", "warn")], ["09:41", "AI Analytics", "Previziune cerere 7 zile", c("Finalizat", "ok")]]} />
        <Bars title="Buget pe categorie (lei)" items={[{ label: "Producție", value: 12.4, max: 50, text: "12,40 / 50,00" }, { label: "Aprovizionare", value: 18.9, max: 60, text: "18,90 / 60,00" }, { label: "Logistică", value: 5.2, max: 20, text: "5,20 / 20,00" }, { label: "Analiză", value: 3.1, max: 10, text: "3,10 / 10,00" }]} />
      </div>
    </div>
  );
}

// ─── M13 Manager regional ────────────────────────────────────────────────────
function M13() {
  const weeks = Array.from({ length: 12 }, (_, i) => `S${i + 1}`);
  // Calendar de loturi de pui (corecție README: nu culturi): 60 zile creștere ≈ 8,5 săpt., apoi 2 săpt. refacere.
  const lot = (label: string, start: number, s: "vară" | "iarnă") => ({ label: `${label} · ${s}`, segs: [{ from: start, to: start + 1, label: "Pui", tone: "info" as Tone }, { from: start + 1, to: Math.min(12, start + 8.5), label: "Creștere", tone: "ok" as Tone }, ...(start + 8.5 < 12 ? [{ from: start + 8.5, to: Math.min(12, start + 9), label: "Cântărire", tone: "warn" as Tone }, { from: Math.min(12, start + 9), to: Math.min(12, start + 11), label: "Refacere", tone: "muted" as Tone }] : [])] });
  return (
    <div className="space-y-3">
      <Head code="R01" title="Regiunea Nord-Est" sub="Coordonare manageri locali · gospodării · producție · extindere" />
      <Kpis items={[{ label: "Manageri locali", value: "3" }, { label: "Gospodării active", value: "148" }, { label: "Loturi", value: "412" }, { label: "Kg livrate", value: "38.620 kg" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[3fr_2fr]">
        <MapRO title="Teritorii și manageri" points={[{ at: at("SV"), tone: "ok", label: "ML-01 · 54 gospodării" }, { at: at("BT"), tone: "ok", label: "ML-01" }, { at: at("NT"), tone: "info", label: "ML-02 · 47 gospodării" }, { at: at("IS"), tone: "info", label: "ML-02" }, { at: at("BC"), tone: "warn", label: "ML-03 · 47 gospodării" }, { at: at("VS"), tone: "warn", label: "ML-03" }]} legend={[{ tone: "ok", label: "ML-01 (nord)" }, { tone: "info", label: "ML-02 (centru)" }, { tone: "warn", label: "ML-03 (sud-est)" }]} />
        <div className="space-y-3">
          <Bars title="Kg livrate pe manager" unit=" kg" items={[{ label: "ML-01", value: 14760, tone: "ok" }, { label: "ML-02", value: 12840, tone: "info" }, { label: "ML-03", value: 11020, tone: "warn" }]} />
          <Panel title="Alerte regionale"><ul className="space-y-1 text-sm"><li className="text-rose-300">● 2 sarcini restante la ML-02</li><li className="text-amber-300">● Risc de întârziere la livrări – 3 loturi (ML-03)</li><li className="text-cyan-300">● Extindere: 5 gospodării în evaluare (ML-01)</li></ul></Panel>
        </div>
      </div>
      <Gantt title="Calendar regional al loturilor de pui (60 zile creștere + 14 zile refacere)" scale={weeks} rows={[lot("L-101 ML-01", 0, "vară"), lot("L-102 ML-01", 2, "vară"), lot("L-201 ML-02", 1, "vară"), lot("L-202 ML-02", 4, "iarnă"), lot("L-301 ML-03", 3, "iarnă")]} />
      <Pipeline title="Extinderea gospodăriilor" steps={[{ label: "Identificare", sub: "lead-uri", value: 12 }, { label: "Evaluare", sub: "eligibilitate", value: 5 }, { label: "Pregătire", sub: "integrare", value: 4 }, { label: "Activă", sub: "gospodării", value: 3 }]} note="Țintă extindere în perioada curentă: +12 gospodării (progres 58%)." />
    </div>
  );
}

// ─── M14 Customer Care (temă luminoasă) ──────────────────────────────────────
function M14() {
  const tickets = [["TKT-45827", "Stadiu livrare comandă", "Livrare", "În lucru"], ["TKT-45811", "Modificare cantitate", "Actualizare comandă", "În lucru"], ["TKT-45798", "Întrebare despre creștere", "Întrebare", "Nou"], ["TKT-45776", "Confirmare dată livrare", "Livrare", "În lucru"], ["TKT-45763", "Adăugare pui la comandă", "Actualizare comandă", "Nou"]];
  const [sel, setSel] = useState(0);
  const [msgs, setMsgs] = useState<Record<number, { me: boolean; t: string }[]>>({ 0: [{ me: false, t: "Bună ziua! În ce stadiu e comanda mea și când se livrează?" }, { me: true, t: "Bună ziua! Lotul e la ziua 32 din 60. Livrarea se programează după cântărire; vă anunțăm data exactă." }] });
  const [draft, setDraft] = useState("");
  const thread = msgs[sel] ?? [{ me: false, t: `${tickets[sel][1]} (mesaj demo)` }];
  return (
    <div className="master-light space-y-3">
      <Head code="CC01" title="Customer Care" sub="CRM pentru clienți și comenzi" light />
      <Kpis items={[{ label: "Solicitări noi", value: "12" }, { label: "În lucru", value: "18" }, { label: "Rezolvate", value: "47", tone: "ok" }, { label: "Timp de răspuns", value: "14 min" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[1fr_1.4fr_1fr]">
        <Table title="Coada de solicitări" cols={["ID", "Subiect", "Stare"]} rows={tickets.map((t) => [t[0], t[1], c(t[3], t[3] === "Nou" ? "info" : "warn")])} tabs={["Toate", "Nou", "În lucru"]} tabCol={2} onSelect={setSel} selected={sel} />
        <Panel title={`${tickets[sel][0]} — ${tickets[sel][1]}`}>
          <ul className="max-h-72 space-y-2 overflow-y-auto" data-chat>{thread.map((m, i) => <li key={i} className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.me ? "ml-auto bg-emerald-100" : "bg-black/5"}`}>{m.t}</li>)}</ul>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return; setMsgs({ ...msgs, [sel]: [...thread, { me: true, t: draft.trim() }] }); setDraft(""); }}>
            <label className="sr-only" htmlFor="cc-reply">Răspuns către client</label>
            <input id="cc-reply" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Scrie un răspuns…" className="min-w-0 flex-1 rounded-lg border border-[var(--m-border)] bg-white px-2 py-1.5 text-sm" />
            <button type="submit" className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white">Răspunde</button>
          </form>
        </Panel>
        <Panel title="Comanda CMD-87234">
          <Fields fields={[["Lot", "LOT-A105"], ["Tip", c("Pui de vară", "ok")], ["Cantitate", "25 pui"], ["Stadiu", c("În creștere", "info")], ["Plată", c("Avans achitat", "ok")]]} />
          <p className="m-muted mt-2 text-xs">Anularea, rambursarea și modificarea comenzii sunt acțiuni sensibile: se execută doar cu mandat.</p>
          <Actions title="" items={["Urmărește livrarea", "Notă internă"]} />
        </Panel>
      </div>
    </div>
  );
}

// ─── M15 Marketing (temă luminoasă) ──────────────────────────────────────────
function M15() {
  const hot = ["CJ", "TM", "IS", "B"], cap = ["CT", "TL", "BR", "GL"];
  return (
    <div className="master-light space-y-3">
      <Head code="MK01" title="Marketing și dezvoltare comercială" sub="Estimări, date demo" light />
      <Kpis items={[{ label: "Clienți noi", value: "138" }, { label: "Kg comandate", value: "5.820 kg" }, { label: "Cost marketing/kg", value: "1,28 lei/kg" }, { label: "Conversie", value: "6,3%" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[3fr_2fr]">
        <MapRO title="Cerere / ofertă pe județe (estimări)" points={COUNTY_LABELS.map((x) => ({ at: x.at, tone: (hot.includes(x.county) ? "bad" : cap.includes(x.county) ? "ok" : "warn") as Tone, label: x.county }))} legend={[{ tone: "bad", label: "Cerere neacoperită" }, { tone: "warn", label: "Echilibru" }, { tone: "ok", label: "Capacitate disponibilă" }]} />
        <Table title="Campanii (estimări)" cols={["Campanie", "Obiectiv", "Rezultat", "Stare"]} rows={[["Pui de vară", "≈ 3.000 kg", "≈ 1.860 kg", c("Aprobată", "ok")], ["Pui de iarnă", "≈ 2.500 kg", "≈ 1.420 kg", c("Aprobată", "ok")], ["Program de recomandări", "≈ 60 clienți", "≈ 38 clienți", c("Ciornă", "warn")]]} />
      </div>
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 lg:grid-cols-2">
        <Pipeline title="Dezvoltare rețea (estimări)" steps={[{ label: "Prospectare", value: 76 }, { label: "Evaluare", value: 34 }, { label: "Negociere", value: 16 }, { label: "Extindere", value: 7 }]} />
        <Line title="Kg comandate pe lună (estimativ)" unit=" kg" labels={["Sep", "Oct", "Nov"]} series={[{ name: "Kg comandate", points: [1620, 1970, 2230], color: "#15803d" }]} />
      </div>
    </div>
  );
}

// ─── M16 Juridic (temă luminoasă) ────────────────────────────────────────────
function M16() {
  const rows: Cell[][] = [["CTR-0001", "Contract gospodărie", "Administrare G-001", "v1.2", "29.12.2026", c("În lucru", "info")], ["MAN-0003", "Mandat reprezentare", "Mandat G-001", "v1.0", "22.12.2026", c("Semnătură în așteptare", "warn")], ["CTR-0005", "Contract furnizor", "Servicii utilități", "v2.0", "05.12.2026", c("În validare", "info")], ["CTR-0006", "Contract gospodărie", "Administrare G-002", "v1.1", "12.12.2026", c("În lucru", "info")], ["MAN-0007", "Mandat reprezentare", "Mandat operațional G-002", "v1.0", "30.12.2026", c("Validat", "ok")], ["MAN-0010", "Mandat reprezentare", "Delegare G-003", "v1.1", "02.12.2026", c("Termen apropiat", "bad")]];
  const [sel, setSel] = useState(2);
  return (
    <div className="master-light space-y-3">
      <Head code="J01" title="Juridic și contracte" sub="Mediu de test, date fictive" light />
      <Kpis items={[{ label: "Contracte în lucru", value: "14" }, { label: "Semnături în așteptare", value: "6", tone: "warn" }, { label: "Termene apropiate", value: "5", tone: "bad", sub: "≤ 30 zile" }, { label: "Mandate active", value: "12" }]} />
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[3fr_2fr]">
        <Table title="Registrul contractelor" cols={["ID", "Tip", "Obiect", "Vers.", "Termen", "Stare"]} rows={rows} onSelect={setSel} selected={sel} />
        <Panel title="Previzualizare document" right={<span className={`m-chip ${TONE.bad}`}>CIORNĂ — NEAPROBAT</span>}>
          <Fields fields={[["ID", rows[sel][0]], ["Tip", rows[sel][1]], ["Obiect", rows[sel][2]], ["Versiune", rows[sel][3]], ["Termen", rows[sel][4]], ["Stare", rows[sel][5]]]} />
          <Actions title="" items={["Consultă", "Solicită completare", "Trimite spre validare"]} />
        </Panel>
      </div>
      <Calendar title="Obligații și termene" start="2026-12-01" events={{ "2026-12-02": "Termen mandat MAN-0010", "2026-12-05": "Validare contract furnizor CTR-0005", "2026-12-12": "Finalizare revizie CTR-0006", "2026-12-22": "Semnare MAN-0003" }} />
    </div>
  );
}

const HOMES: Partial<Record<ModuleId, () => ReactNode>> = { M03, M04, M05, M06, M07, M08, M09, M10, M11, M12, M13, M14, M15, M16 };
export const MODULE_HOMES = new Set(Object.keys(HOMES));

export function ModuleHome({ module }: { module: ModuleId }) {
  const C = HOMES[module];
  return C ? <div data-module-home={module}><C /></div> : null;
}
