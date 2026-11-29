import { requireUser } from "@/server/session";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { LotStatusBadge } from "@/components/lots/LotStatusBadge";
import { preorderRepository } from "@/server/repositories/preorders";
import { contactRepository } from "@/server/repositories/contact";
import { farmRepository, lotRepository, zoneRepository } from "@/server/repositories/catalog";
import { availableBirds, lotStatus } from "@/lib/lots";
import { sellableBirds } from "@/lib/growth";
import { formatDate, formatLei } from "@/lib/format";
import type { PreorderStatus } from "@/lib/domain";
import { confirmIbanAction, rejectIbanAction, updatePreorderLot, updatePreorderStatus } from "./actions";
import { storageKind } from "@/server/db/store";
import { seatViolations } from "@/server/seats";
import { FeedCell } from "@/components/orders/FeedCell";
import { CopyButton } from "@/components/orders/CopyButton";
import { feedAdvance } from "@/lib/pricing";
import { site } from "@/lib/site";
import { farmPaymentRepository } from "@/server/repositories/farm-payments";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Administrare", robots: { index: false, follow: false } };

const PAGE = 50;
const MESSAGES = 50;

const statusLabels: Record<PreorderStatus, string> = {
  noua: "Nouă",
  confirmata: "Confirmată",
  "alocata-lot": "Alocată pe lot",
  "in-livrare": "În livrare",
  livrata: "Livrată",
  anulata: "Anulată",
};

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  // Gardă proprie (defense in depth, P2 din CLAUDE-ICA-PAS0-5.md): nu doar layout-ul Admin.
  await requireUser(["admin"], "/admin");
  const sp = await searchParams;
  const after = typeof sp.dupa === "string" ? sp.dupa : null;
  const query = typeof sp.cauta === "string" ? sp.cauta.trim().slice(0, 80) : "";
  const [{ items: preorders, next }, totals, { items: messages }, messageCount, lots, farms, zones] = await Promise.all([
    // Pe pagini (cele mai noi întâi) și totaluri calculate în baza de date: fără citirea tuturor comenzilor.
    // Căutarea (număr, nume, telefon, e-mail) înlocuiește lista pe pagini; se face în baza de date.
    query ? preorderRepository.search(query).then((items) => ({ items, next: null })) : preorderRepository.page(PAGE, after),
    preorderRepository.activeTotals(),
    contactRepository.page(MESSAGES),
    contactRepository.count(),
    lotRepository.list(),
    farmRepository.listAll(),
    zoneRepository.listActive(),
  ]);
  const farmName = new Map(farms.map((f) => [f.slug, f.name]));
  const lotFarm = new Map(lots.map((l) => [l.code, l.farmSlug]));
  // A1 (CLAUDE-ICA-PAS0-5.md §6, decizia fondatorului 29.11): în selectul fiecărui rând apar doar loturile deschise cu
  // locuri libere, plus lotul actual al comenzii (înainte: toate loturile pe fiecare dintre cele 50 de rânduri).
  const assignable = lots.filter((l) => !l.closed && sellableBirds(l) > 0);
  const lotByCode = new Map(lots.map((l) => [l.code, l]));
  const lotOptions = (current: string | null) => {
    const extra = current && !assignable.some((l) => l.code === current) ? lotByCode.get(current) : undefined;
    return extra ? [extra, ...assignable] : assignable;
  };
  // O singură citire (înainte: una pe gospodărie); activarea IBAN-urilor ajunse la termen rămâne în `list()`.
  const farmSlugs = new Set(farms.map((f) => f.slug));
  const payments = new Map((await farmPaymentRepository.list()).filter((x) => farmSlugs.has(x.id)).map((x) => [x.id, x]));
  const zoneName = new Map(zones.map((z) => [z.id, z.name]));
  const seatProblems = await seatViolations();
  const ibanPending = [...payments.values()]
    .filter((p) => p.ibanChange && (p.ibanChange.status === "in-verificare" || p.ibanChange.status === "confirmat"))
    .map((p) => ({ farmSlug: p.id, change: p.ibanChange!, active: p.iban }));
  // Întoarcerea din detaliile comenzii revine pe aceeași pagină a listei.
  const here = query ? `/admin?cauta=${encodeURIComponent(query)}` : after ? `/admin?dupa=${encodeURIComponent(after)}` : "/admin";

  return (
    <Container className="py-8">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[var(--pd-muted,#64748b)] uppercase">PUII MEI · Administrator de gospodării · Administrator</p>
          <h1 className="text-3xl font-semibold">Precomenzi și mesaje</h1>
        </div>
        <Link href="/master" className="dash-glass px-4 py-2 text-sm font-semibold" data-master-link>Consola MASTER →</Link>
      </div>
      {storageKind === "temporar" && (
        <p role="alert" className="mt-6 rounded-2xl bg-grain-300/40 p-4 text-sm text-forest-900">
          <strong>Stocare temporară.</strong> Precomenzile se păstrează doar în memoria temporară a serverului și se pot
          pierde. Conectează o bază de date PostgreSQL (Vercel → Storage → Neon) ca să le salvezi permanent.
        </p>
      )}
      {seatProblems.length > 0 && (
        <p role="alert" className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-900">
          <strong>Loturi cu mai multe locuri ocupate decât au:</strong>{" "}
          {seatProblems.map((v) => `${v.lot} (${v.used} / ${v.capacity})`).join(", ")}. Mută sau anulează comenzi până la capacitate.
        </p>
      )}
      {(ibanPending.length > 0 || sp.eroareIban || sp.ibanConfirmat || sp.ibanRespins) && (
        <section id="iban" className="mt-6 scroll-mt-6 rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-300">
          <h2 className="text-lg font-semibold text-amber-950">Schimbări de cont bancar în verificare</h2>
          <p className="mt-1 text-sm text-amber-950">
            Sună gospodarul <strong>doar la un număr din listă</strong> (cunoscut dinainte de cerere), citește-i contul nou și
            confirmă numai dacă îl recunoaște. Confirmarea o face altă persoană decât cea care a cerut schimbarea. Contul nou
            devine vizibil clienților după confirmare și după 24 de ore de la cerere.
          </p>
          {typeof sp.eroareIban === "string" && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{sp.eroareIban}</p>}
          {typeof sp.ibanConfirmat === "string" && <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-900">Confirmarea telefonică pentru {farmName.get(sp.ibanConfirmat) ?? sp.ibanConfirmat} a fost înregistrată.</p>}
          {typeof sp.ibanRespins === "string" && <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-900">Cererea pentru {farmName.get(sp.ibanRespins) ?? sp.ibanRespins} a fost respinsă.</p>}
          {ibanPending.map(({ farmSlug, change, active }) => (
            <div key={change.id} className="mt-4 rounded-xl bg-white p-4 text-sm ring-1 ring-forest-900/10" data-iban-cerere={farmSlug}>
              <p className="font-semibold">{farmName.get(farmSlug) ?? farmSlug}</p>
              <p className="mt-1">
                Cont nou: <strong>{change.holder}</strong> · <span className="font-mono">{change.iban.replace(/(.{4})/g, "$1 ").trim()}</span>
                {change.bank ? ` · ${change.bank}` : ""}
              </p>
              <p className="text-muted">
                Contul activ acum: {active ? <span className="font-mono">{active.replace(/(.{4})/g, "$1 ").trim()}</span> : "niciunul (primul cont)"} · cerut de {change.requestedBy}, {formatDate(change.requestedAt)}
              </p>
              {change.status === "confirmat" ? (
                <p className="mt-2 font-medium text-forest-800">
                  Confirmat telefonic de {change.phoneCheck?.by} ({change.phoneCheck?.phone}); devine activ la{" "}
                  {new Date(change.activatesAfter).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest" })}.
                </p>
              ) : change.knownPhones.length === 0 ? (
                <p className="mt-2 font-medium text-red-800">Gospodăria nu are niciun număr de telefon cunoscut: completează-l la Utilizatori, apoi gospodarul trimite din nou cererea.</p>
              ) : (
                <form action={confirmIbanAction} className="mt-3 flex flex-wrap items-end gap-2">
                  <input type="hidden" name="farmSlug" value={farmSlug} />
                  <input type="hidden" name="changeId" value={change.id} />
                  <label className="text-xs font-semibold">
                    Numărul sunat
                    <select name="phone" className="mt-1 block rounded-lg border border-forest-900/15 px-2 py-1">
                      {change.knownPhones.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </label>
                  <label className="text-xs font-semibold">
                    Notă (opțional)
                    <input name="note" className="mt-1 block rounded-lg border border-forest-900/15 px-2 py-1" />
                  </label>
                  <button className="rounded-lg bg-forest-700 px-3 py-1.5 font-semibold text-white">Am sunat: gospodarul confirmă</button>
                </form>
              )}
              <form action={rejectIbanAction} className="mt-2 flex flex-wrap items-end gap-2">
                <input type="hidden" name="farmSlug" value={farmSlug} />
                <input type="hidden" name="changeId" value={change.id} />
                <label className="text-xs font-semibold">
                  Motivul respingerii
                  <input name="reason" required minLength={3} className="mt-1 block rounded-lg border border-forest-900/15 px-2 py-1" />
                </label>
                <button className="rounded-lg px-3 py-1.5 font-semibold text-red-800 ring-1 ring-red-300">Respinge</button>
              </form>
            </div>
          ))}
        </section>
      )}
      {storageKind === "postgres" && (
        <p className="mt-4 text-sm text-forest-700">Datele sunt salvate în baza de date PostgreSQL.</p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <Stat label="Precomenzi active" value={String(totals.count)} />
        <Stat label="Pui comandați" value={String(totals.birds)} />
        <Stat label="Valoare estimativă" value={formatLei(totals.value)} />
        <Stat label="Mesaje" value={String(messageCount)} />
      </div>

      <h2 id="precomenzi" className="mt-12 scroll-mt-6 text-2xl font-semibold">Precomenzi</h2>
      <form action="/admin#precomenzi" role="search" className="mt-3 flex flex-wrap items-end gap-2 text-sm">
        <label className="font-semibold">
          Caută o comandă
          <input
            name="cauta"
            type="search"
            defaultValue={query}
            minLength={2}
            placeholder="ex. PM2611-B83BD, Popescu, 0722 123 456"
            className="mt-1 block w-72 max-w-full rounded-lg border border-forest-900/15 px-3 py-1.5 font-normal"
          />
        </label>
        <button className="rounded-lg bg-forest-700 px-3 py-1.5 font-semibold text-white">Caută</button>
        {query && <Link href="/admin#precomenzi" className="px-2 py-1.5 font-semibold underline">Șterge căutarea</Link>}
      </form>
      <p className="mt-2 text-sm text-muted" data-precomenzi-info>
        {query
          ? `${preorders.length === 50 ? "Primele 50 de" : preorders.length} rezultate pentru „${query}” (număr, nume, telefon sau e-mail).`
          : `${after ? "Comenzi mai vechi" : "Cele mai noi comenzi"}, câte ${PAGE} pe pagină.`}
      </p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-forest-900/10 bg-white">
        <table className="w-full min-w-[1250px] text-left text-sm">
          <thead className="bg-cream-100 text-xs uppercase tracking-wider text-muted">
            <tr>
              {["Nr.", "Data", "Client", "Pui", "Lot", "Zonă", "Valoare", "Avans", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-forest-900/5">
            {preorders.length === 0 && (
              <tr><td colSpan={9} className="px-4 py-6 text-center text-muted">{query ? "Nicio comandă găsită. Verifică numărul sau încearcă doar o parte din nume / telefon." : after ? "Nicio comandă mai veche." : "Nicio precomandă încă."}</td></tr>
            )}
            {preorders.map((p) => (
              <tr key={p.id} id={`comanda-${p.number}`} className="scroll-mt-24 align-top target:bg-amber-50 target:ring-2 target:ring-amber-400">
                <td className="px-4 py-3 font-mono text-xs">
                  <Link href={`/admin/comenzi/${encodeURIComponent(p.number)}?inapoi=${encodeURIComponent(`${here}#comanda-${p.number}`)}`} className="font-semibold underline">{p.number}</Link>
                  {p.parentNumber && <div className="mt-1 text-[10px] text-slate-500">parte din {p.parentNumber}</div>}
                  {!p.lotCode && p.allocation?.status === "alegere" && <div className="mt-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">clientul alege</div>}
                  {!p.lotCode && p.allocation?.status === "asteapta" && <div className="mt-1 rounded bg-slate-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">în așteptare</div>}
                  {p.trackingToken && (
                    <div className="mt-1.5">
                      <CopyButton value={`${site.url}/comanda/${p.trackingToken}`} label="Link client" />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">{formatDate(p.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="font-medium">{p.customer.name}</div>
                  <div className="text-muted">{p.customer.phone} · {p.customer.email}</div>
                  {p.accessPin?.manual && manualPinActive(p.accessPin.expiresAt) && (
                    <div className="mt-1.5 rounded-lg bg-amber-100 p-2 text-xs text-amber-950">
                      Clientul a cerut PIN (SMS neconfigurat): <strong className="font-mono text-sm">{p.accessPin.manual}</strong>{" "}
                      <a
                        href={`https://wa.me/${p.customer.phone.replace(/\D/g, "").replace(/^0/, "40")}?text=${encodeURIComponent(`Puii mei: PIN-ul pentru comanda ${p.number} este ${p.accessPin.manual}. Valabil 24 de ore.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline"
                      >
                        Trimite pe WhatsApp
                      </a>
                    </div>
                  )}
                  {p.address && <div className="text-muted">{p.address}</div>}
                  {p.notes && <div className="mt-1 text-xs italic text-muted">„{p.notes}”</div>}
                </td>
                <td className="px-4 py-3">{p.birds}</td>
                <td className="px-4 py-3">
                  <form action={updatePreorderLot} className="flex flex-col gap-1.5">
                    <input type="hidden" name="id" value={p.id} />
                    <select name="lotCode" defaultValue={p.lotCode ?? ""} className="rounded-lg border border-forest-900/15 px-2 py-1 font-mono text-xs">
                      <option value="">primul disponibil</option>
                      {/* Lista arată loturile (aprobate), nu gospodăriile: o gospodărie apare aici după ce are suprafața confirmată și un lot. */}
                      {lotOptions(p.lotCode).map((l) => (
                        <option key={l.code} value={l.code}>{l.code} · {farmName.get(l.farmSlug)} · {sellableBirds(l)} locuri</option>
                      ))}
                    </select>
                    <button className="self-start rounded-lg px-2 py-0.5 text-xs font-semibold text-forest-800 ring-1 ring-forest-900/15">Alocă lotul</button>
                  </form>
                  {p.location ? (
                    <a href={`https://www.google.com/maps?q=${p.location.lat},${p.location.lng}`} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs font-semibold text-forest-700 underline">Pin pe hartă</a>
                  ) : (
                    !["ridicare-personala", "alta-zona"].includes(p.zoneId) && <span className="mt-1 block text-xs text-red-700">fără pin</span>
                  )}
                </td>
                <td className="px-4 py-3">{zoneName.get(p.zoneId) ?? p.zoneId}</td>
                <td className="px-4 py-3">{formatLei(p.estimate.total)}</td>
                <td className="px-4 py-3">
                  {p.lotCode ? (
                    <FeedCell
                      preorder={p}
                      amount={feedAdvance(p.birds, payments.get(lotFarm.get(p.lotCode) ?? "")?.feedPricePerKg, payments.get(lotFarm.get(p.lotCode) ?? "")?.chickPricePerBird).amount}
                      canConfirm
                    />
                  ) : (
                    <span className="text-xs text-muted">după alocarea lotului</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <form action={updatePreorderStatus} className="flex gap-2">
                    <input type="hidden" name="id" value={p.id} />
                    <select name="status" defaultValue={p.status} className="rounded-lg border border-forest-900/15 px-2 py-1">
                      {Object.entries(statusLabels).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                    <button className="rounded-lg bg-forest-700 px-3 py-1 text-white">Salvează</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <nav aria-label="Paginile cu precomenzi" className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
        {(after || query) && <Link href="/admin#precomenzi" className="rounded-lg px-3 py-1.5 ring-1 ring-forest-900/15">← Cele mai noi</Link>}
        {next && <Link href={`/admin?dupa=${encodeURIComponent(next)}#precomenzi`} className="rounded-lg px-3 py-1.5 ring-1 ring-forest-900/15">Mai vechi →</Link>}
      </nav>

      <h2 className="mt-12 text-2xl font-semibold">Loturi</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-forest-900/10 bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-cream-100 text-xs uppercase tracking-wider text-muted">
            <tr>
              {["Cod", "Gospodărie", "Start", "Status", "Rezervați / total", "Libere"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-forest-900/5">
            {lots.map((l) => (
              <tr key={l.code}>
                <td className="px-4 py-3 font-mono text-xs">{l.code}</td>
                <td className="px-4 py-3">{farmName.get(l.farmSlug)}</td>
                <td className="px-4 py-3">{formatDate(l.startDate)}</td>
                <td className="px-4 py-3"><LotStatusBadge status={lotStatus(l)} /></td>
                <td className="px-4 py-3">{l.reservedBirds} / {l.totalBirds}</td>
                <td className="px-4 py-3">{availableBirds(l)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 text-2xl font-semibold">Mesaje de contact</h2>
      {messageCount > messages.length && <p className="mt-1 text-sm text-muted">Ultimele {messages.length} din {messageCount}.</p>}
      <ul className="mt-4 space-y-3">
        {messages.length === 0 && <li className="text-muted">Niciun mesaj.</li>}
        {messages.map((m) => (
          <li key={m.id} className="rounded-2xl border border-forest-900/10 bg-white p-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-semibold">{m.subject}</span>
              <span className="text-muted">{formatDate(m.createdAt)}</span>
            </div>
            <p className="text-muted">{m.name} · {m.email}{m.phone ? ` · ${m.phone}` : ""}</p>
            <p className="mt-2 whitespace-pre-line">{m.message}</p>
          </li>
        ))}
      </ul>
    </Container>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-forest-900/10">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-forest-900">{value}</p>
    </div>
  );
}

/** PIN-ul de acces cerut de client, încă valabil (pentru trimiterea manuală). */
function manualPinActive(expiresAt: string) {
  return Date.parse(expiresAt) > Date.now();
}
