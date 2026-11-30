import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { buttonClasses } from "@/components/ui/Button";
import { LotStatusBadge } from "@/components/lots/LotStatusBadge";
import { LotTimeline } from "@/components/lots/LotTimeline";
import { CopyButton } from "@/components/orders/CopyButton";
import { availabilityDate, growthProgress, lotStatus } from "@/lib/lots";
import { formatDate, formatLei, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";
import { tourStatusLabels } from "@/lib/delivery";
import { feedFor, feedStatusOf, orderFarm } from "@/server/orders";
import { preorderRepository } from "@/server/repositories/preorders";
import { zoneRepository } from "@/server/repositories/catalog";
import { parcelRepository, tourRepository } from "@/server/repositories/delivery";
import { allocationChoiceAction, cancelOrderAction, declarePaymentAction } from "@/app/(site)/comanda/actions";
import { lotRepository as lotsRepo } from "@/server/repositories/catalog";
import { lotPens, sellableBirds } from "@/lib/growth";
import { penAgeDays } from "@/lib/growth-log";
import { pricing } from "@/lib/pricing";
import { growthLogRepository } from "@/server/repositories/growth-log";
import { GrowthTimeline } from "@/components/growth/GrowthTimeline";
import { PenTrackMap } from "@/components/maps/PenTrackMap";
import { OrderDashboard } from "@/components/orders/OrderDashboard";
import { ClientShell } from "@/components/orders/ClientShell";
import { canViewOrder, orderAccessUntil } from "@/server/order-access";
import { orderPens } from "@/lib/order-pens";
import { StepTrack } from "@/components/panel/Remote";
import { seasonLabels, seasonOf } from "@/lib/economy-v2";
import { lotDay } from "@/lib/lots";
import { passportFrom } from "@/server/passport";
import { OrderPassport } from "@/components/orders/OrderPassport";
import { LocalityPreview } from "@/components/maps/LocalityPreview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Comanda mea", robots: { index: false, follow: false } };

const time = new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" });

/** Pagina comenzii (link secret, fără cont): plata hranei, lotul, livrarea. */
export default async function OrderPage({ params, searchParams }: PageProps<"/comanda/[token]">) {
  const { token } = await params;
  const sp = await searchParams;
  const order = await preorderRepository.byTrackingToken(token);
  if (!order) notFound();
  if (!(await canViewOrder(order))) redirect(`/comanda?nr=${encodeURIComponent(order.number)}`);
  const accessUntil = await orderAccessUntil(order);

  const [{ lot, farm, payment }, zone, parcel] = await Promise.all([
    orderFarm(order),
    zoneRepository.byId(order.zoneId, { includeInactive: true }),
    parcelRepository.byId(order.id),
  ]);
  const tour = parcel?.tourId ? await tourRepository.byId(parcel.tourId) : null;
  const feed = feedFor(order, payment);
  // Alocare: locurile disponibile acum și părțile comenzii (dacă a fost împărțită).
  const roomLots = (await lotsRepo.openForPreorder()).filter((l) => sellableBirds(l) > 0);
  const maxSingle = Math.max(0, ...roomLots.map((l) => sellableBirds(l)));
  const totalFree = roomLots.reduce((s, l) => s + sellableBirds(l), 0);
  const rootNumber = order.parentNumber ?? order.number;
  const [siblings, lotOrders] = await Promise.all([preorderRepository.family(rootNumber), lot ? preorderRepository.byLots([lot.code]) : []]);
  const journal = lot ? await growthLogRepository.byLot(lot.code) : [];
  const tracks = lot
    ? Array.from({ length: lotPens(lot) }, (_, i) => ({
        pen: i + 1,
        points: journal
          .filter((e) => e.type === "mutare" && e.pen === i + 1 && e.lat && e.lng)
          .sort((a, b) => a.at.localeCompare(b.at))
          .map((e) => ({ lat: e.lat!, lng: e.lng!, date: e.date })),
      }))
    : [];
  const myPens = lot ? orderPens(order, lot, lotOrders) : [];
  const myStart = lot?.penStarts?.find((s) => s.n === myPens[0]);
  const feedStatus = feedStatusOf(order);
  const passport = await passportFrom(order, lot, parcel);
  const cancelled = order.status === "anulata";
  const delivered = order.status === "livrata" || Boolean(parcel?.delivered);
  const status = lot ? lotStatus(lot) : null;

  const steps = [
    { label: "Precomandă primită", done: true, note: formatDate(order.createdAt) },
    { label: "Confirmată de Puii mei", done: order.status !== "noua" },
    { label: "Alocată pe lot și gospodărie", done: Boolean(lot), note: lot ? `${lot.code} · ${farm?.name ?? ""}` : undefined },
    {
      label: "Avansul (pui de o zi + furaj)",
      done: feedStatus === "primita",
      note: feedStatus === "declarata" ? "plată anunțată, se verifică" : feedStatus === "primita" ? "primit" : undefined,
    },
    { label: "Puii cresc în gospodărie", done: status === "in-procesare" || status === "disponibil" || status === "livrat" || delivered },
    { label: "Sacrificare și pregătire", done: status === "disponibil" || status === "livrat" || delivered },
    { label: "Livrare", done: delivered, note: tour && !delivered ? tourStatusLabels[tour.status] : undefined },
  ];
  const current = steps.findIndex((s) => !s.done);
  const trackStep = delivered ? 5 : status === "in-procesare" || status === "disponibil" ? 3 : status === "in-crestere" ? 2 : lot ? 1 : order.status !== "noua" ? 1 : 0;

  return (
    <ClientShell number={order.number} token={token}>
      {/* Macheta 07 (Client / Comanda mea): tipul, puii, ziua din ciclu și cele 5 etape, sus. */}
      <Container className="max-w-3xl pt-6">
        <section className="dash-glass p-5" aria-label="Rezumatul comenzii" data-order-summary>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">Comanda mea #{order.number}</h1>
            {cancelled && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">anulată</span>}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-lg font-semibold">{(lot && seasonOf(lot) ? seasonLabels[seasonOf(lot)!] : "Pui crescuți în gospodărie")}</p>
              <p className="text-sm">{order.birds} pui</p>
            </div>
            {lot && status === "in-crestere" ? (
              <div>
                <p className="text-lg font-semibold">Ziua {Math.max(0, Math.min(lot.growthDays, lotDay(lot)))} din {lot.growthDays}</p>
                <p className="text-sm text-muted">{Math.max(0, lot.growthDays - lotDay(lot))} zile rămase</p>
              </div>
            ) : (
              <p className="text-sm text-muted">{lot ? `Disponibil estimat: ${formatDate(availabilityDate(lot))}` : "Lotul se alocă în curând."}</p>
            )}
          </div>
          {lot && status === "in-crestere" && (
            <div className="mt-3 h-3 rounded-full bg-black/10"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${growthProgress(lot)}%` }} /></div>
          )}
          <div className="mt-4">
            <StepTrack steps={["Comandă confirmată", "Lot alocat", "În creștere", "Cântărire", "Livrare"]} current={trackStep} />
          </div>
          <p className="mt-3 text-xs text-muted">Prețul pe kg e cel din contract; valoarea finală se stabilește după cântărire.</p>
        </section>
      </Container>
      <OrderDashboard
        order={order}
        lot={lot}
        farm={farm}
        myPens={myPens}
        journal={journal}
        steps={steps}
        advance={feed.amount}
        advanceStatus={feedStatus}
        token={token}
        availableOn={lot ? availabilityDate(lot) : undefined}
      />
      <Container className="max-w-3xl pt-6">
        <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
          <div><dt className="text-muted">Cantitate</dt><dd className="font-semibold">{order.birds} pui (~{formatNumber(order.estimate.estimatedKg)} kg)</dd></div>
          <div><dt className="text-muted">Livrare</dt><dd className="font-semibold">{zone?.name ?? order.zoneId}</dd></div>
          <div><dt className="text-muted">Gospodăria</dt><dd className="font-semibold">{farm ? `${farm.name}, ${farm.village}` : "Se alocă în curând"}</dd></div>
        </dl>
        {farm && (
          <div className="mt-4" data-order-farm-map>
            <LocalityPreview village={farm.village} commune={farm.commune} county={farm.county} coordinates={farm.coordinates} label={`${farm.name}: aici cresc puii tăi`} height="h-48" layer="satelit" />
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">
            {accessUntil ? `Acces cu PIN valabil până la ${time.format(accessUntil)}. ` : ""}Data viitoare intri cu numărul precomenzii și un PIN nou.
          </span>
          <CopyButton value={`${site.url}/comanda/${token}`} label="Copiază linkul" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link href={`/comanda/${token}/contract`} className={buttonClasses("secondary", "md")}>Contractul de creștere</Link>
          {lot && <a href="#trasabilitate" className={buttonClasses("ghost", "md")}>Trasabilitatea lotului</a>}
          {lot && journal.length > 0 && <a href="#jurnal" className={buttonClasses("ghost", "md")}>Jurnal și poze</a>}
          <a href="#cifre" className={buttonClasses("ghost", "md")}>Cifrele comenzii</a>
        </div>
      </Container>

      <Container className="max-w-3xl space-y-8 py-10">
        {cancelled && (
          <p role="alert" className="rounded-2xl bg-red-50 p-4 font-semibold text-red-800">
            Comanda a fost anulată. Pentru întrebări, scrie-ne la {site.company.email}.
          </p>
        )}

        {/* Alocarea: comanda nu încape într-o singură gospodărie */}
        {!cancelled && !order.lotCode && (order.allocation?.status === "alegere" || order.allocation?.status === "asteapta") && (
          <section id="alocare" className="scroll-mt-28 rounded-3xl bg-grain-300/40 p-6 sm:p-8">
            {order.allocation.status === "alegere" ? (
              <>
                <h2 className="text-2xl font-semibold">Alege cum continuăm</h2>
                <p className="mt-2">
                  Acum nu există o gospodărie cu loc pentru toți cei {order.birds} pui (încap cel mult {maxSingle} într-una). Alegi:
                </p>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-semibold">Comanda ta e în așteptare</h2>
                <p className="mt-2">
                  Așteptăm o gospodărie în care să încapă toți cei {order.birds} pui; o alocăm automat și te anunțăm. Avansul se
                  plătește abia după alocare.{totalFree > 0 ? ` Dacă te grăbești, o poți împărți acum (sunt ${totalFree} locuri libere în total).` : ""}
                </p>
              </>
            )}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {totalFree > 0 && (
                <form action={allocationChoiceAction} className="rounded-2xl bg-white p-4">
                  <input type="hidden" name="token" value={token} />
                  <input type="hidden" name="choice" value="imparte" />
                  <p className="font-semibold">Împarte comanda</p>
                  <p className="mt-1 text-sm text-muted">În mai multe gospodării: fiecare parte are livrarea, avansul și pagina ei.</p>
                  <button className={buttonClasses("primary", "md", "mt-3")}>Împarte</button>
                </form>
              )}
              {order.allocation.status === "alegere" && (
                <form action={allocationChoiceAction} className="rounded-2xl bg-white p-4">
                  <input type="hidden" name="token" value={token} />
                  <input type="hidden" name="choice" value="asteapta" />
                  <p className="font-semibold">Aștept o gospodărie pentru toți</p>
                  <p className="mt-1 text-sm text-muted">Comanda rămâne întreagă; o alocăm automat când apare loc.</p>
                  <button className={buttonClasses("secondary", "md", "mt-3")}>Aștept</button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* Părțile unei comenzi împărțite */}
        {siblings.length > 1 && (
          <section className="rounded-3xl bg-white p-6 ring-1 ring-forest-900/10 sm:p-8">
            <h2 className="text-2xl font-semibold">Comanda e împărțită în {siblings.length} părți</h2>
            <p className="mt-1 text-sm text-muted">Fiecare parte are gospodăria, avansul și livrarea ei.</p>
            <ul className="mt-4 divide-y divide-forest-900/8">
              {siblings.map((x) => (
                <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    <span className="font-mono font-semibold">{x.number}</span> · {x.birds} pui ·{" "}
                    {x.lotCode ? `lot ${x.lotCode}` : "în așteptare"}
                  </span>
                  {x.id === order.id ? (
                    <span className="text-muted">(aceasta)</span>
                  ) : (
                    x.trackingToken && <Link href={`/comanda/${x.trackingToken}`} className="font-semibold text-forest-700 underline">Deschide</Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Plata hranei */}
        {!cancelled && (
          <section id="plata" className="scroll-mt-28 rounded-3xl bg-white p-6 ring-1 ring-forest-900/10 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold">Avansul: puii de o zi + furajul</h2>
                <p className="mt-1 text-sm text-muted">
                  Plătit direct în contul gospodăriei. Nu e un cost în plus: se scade din prețul total, la livrare.
                </p>
              </div>
              <FeedBadge status={feedStatus} />
            </div>

            {typeof sp.eroare === "string" && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-800">{sp.eroare}</p>}

            {!farm && (
              <p className="mt-5 rounded-2xl bg-cream-100 p-4 text-sm">
                Comanda ta urmează să fie alocată unui lot. Imediat după, aici apar <strong>datele de plată ale gospodăriei</strong>{" "}
                și suma exactă. Te anunțăm și telefonic.
              </p>
            )}
            {farm && !payment?.iban && (
              <p className="mt-5 rounded-2xl bg-cream-100 p-4 text-sm">
                Gospodăria {farm.name} își completează datele de plată (contul se verifică de PUII MEI înainte să apară aici). Revino pe această pagină în curând; te anunțăm și telefonic.
              </p>
            )}

            {farm && payment?.iban && (
              <>
                <p className="mt-6 text-sm text-muted">Suma de plătit</p>
                <p className="font-display text-4xl font-semibold text-forest-900">{formatLei(feed.amount)}</p>
                <dl className="mt-2 max-w-sm space-y-1 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-muted">Pui de o zi: {order.birds} × {formatLei(feed.chickPrice)}</dt><dd className="font-semibold">{formatLei(feed.chickAmount)}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted">Furaj: ~{formatNumber(feed.kg)} kg × {formatLei(feed.pricePerKg)}</dt><dd className="font-semibold">{formatLei(feed.feedAmount)}</dd></div>
                </dl>

                <dl className="mt-6 divide-y divide-forest-900/8 rounded-2xl ring-1 ring-forest-900/10">
                  <PayRow label="Titularul contului" value={payment.holder} />
                  <PayRow label="IBAN" value={<span className="font-mono">{payment.iban.replace(/(.{4})/g, "$1 ").trim()}</span>} copy={payment.iban} />
                  {payment.bank && <PayRow label="Banca" value={payment.bank} />}
                  <PayRow label="Suma" value={formatLei(feed.amount)} copy={feed.amount.toFixed(2)} />
                  <PayRow label="Detalii plată (obligatoriu)" value={<span className="font-mono">Avans {order.number}</span>} copy={`Avans ${order.number}`} />
                </dl>

                {feedStatus === "de-platit" && (
                  <div className="mt-6 rounded-2xl bg-forest-50 p-5">
                    <p className="text-sm">
                      Fă transferul din aplicația băncii tale, cu datele de mai sus. După ce ai plătit, apasă butonul de mai jos.
                      Gospodăria confirmă primirea banilor, iar statusul se actualizează aici.
                    </p>
                    <form action={declarePaymentAction} className="mt-4">
                      <input type="hidden" name="token" value={token} />
                      <button className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>Am făcut plata</button>
                    </form>
                  </div>
                )}
                {feedStatus === "declarata" && (
                  <p className="mt-6 rounded-2xl bg-grain-300/40 p-4 text-sm">
                    {sp.platit ? "Mulțumim! " : ""}Ai anunțat plata pe {time.format(new Date(order.feedPayment!.declaredAt!))}.
                    Gospodăria verifică primirea banilor (de obicei în 1–2 zile lucrătoare, cât durează transferul).
                  </p>
                )}
                {feedStatus === "primita" && (
                  <p className="mt-6 flex items-center gap-2 rounded-2xl bg-forest-50 p-4 text-sm font-semibold text-forest-800">
                    <Icon name="check" className="h-5 w-5" /> Plata a fost primită
                    {order.feedPayment?.confirmedAt ? ` pe ${formatDate(order.feedPayment.confirmedAt)}` : ""}. Mulțumim!
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {/* Etape */}
        <section className="rounded-3xl bg-white p-6 ring-1 ring-forest-900/10 sm:p-8">
          <h2 className="text-2xl font-semibold">Stadiul comenzii</h2>
          <ol className="mt-5 space-y-3">
            {steps.map((s, i) => (
              <li key={s.label} className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    s.done ? "bg-forest-700 text-white" : i === current && !cancelled ? "bg-grain-400 text-forest-900" : "bg-cream-200 text-muted",
                  )}
                >
                  {s.done ? "✓" : i + 1}
                </span>
                <span>
                  <span className={cn("font-medium", !s.done && i !== current && "text-muted")}>{s.label}</span>
                  {s.note && <span className="block text-sm text-muted">{s.note}</span>}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Lotul */}
        {lot && status && (
          <section id="trasabilitate" className="scroll-mt-32 rounded-3xl bg-white p-6 ring-1 ring-forest-900/10 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="text-2xl font-semibold">Trasabilitatea lotului <span className="font-mono">{lot.code}</span></h2>
              <LotStatusBadge status={status} />
            </div>
            <p className="mt-2 text-muted">
              {farm ? `${farm.name}, ${farm.village}. ` : ""}Disponibil estimat: <strong className="text-forest-900">{formatDate(availabilityDate(lot))}</strong>
            </p>
            {status === "in-crestere" && (
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-forest-50">
                <div className="h-full rounded-full bg-forest-500" style={{ width: `${growthProgress(lot)}%` }} />
              </div>
            )}
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              {[
                ["Gospodăria", farm ? `${farm.name}, ${farm.village}, jud. ${farm.county}` : "—"],
                ["Înregistrare sanitar-veterinară", farm?.veterinaryRegistration ?? "—"],
                ["Începutul creșterii", formatDate(lot.startDate)],
                ["Durata creșterii", `${lot.growthDays} de zile`],
                ["Tip pasăre", lot.breed],
                ["Hrana", lot.feed],
                ["Sacrificare", lot.processor],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium text-forest-900">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6"><LotTimeline lot={lot} /></div>
          </section>
        )}

        {/* Cifrele comenzii: ce se poate măsura până acum */}
        {!cancelled && (
          <section id="cifre" className="scroll-mt-28 rounded-3xl bg-white p-6 ring-1 ring-forest-900/10 sm:p-8">
            <h2 className="text-2xl font-semibold">Cifrele comenzii</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
              {[
                ["Pui comandați", `${order.birds}`],
                ["Greutate estimată", `~${formatNumber(order.estimate.estimatedKg)} kg pui curățat`],
                ["Preț", `${formatLei(order.estimate.pricePerKg)} / kg`],
                ["Total estimat", formatLei(order.estimate.total)],
                ["Furaj pentru puii tăi", `~${formatNumber(Math.round(order.birds * pricing.feedKgPerBird))} kg`],
                ["Ziua creșterii", myStart ? `${Math.max(0, penAgeDays(myStart.date))} din ${lot?.growthDays ?? 60}` : "țarcul nu a pornit"],
                ["Mutări ale țarcului notate", `${journal.filter((e) => e.type === "mutare" && myPens.includes(e.pen ?? 0)).length}`],
                ["Poze în jurnal", `${journal.filter((e) => e.photoId).length}`],
                ["Verificări veterinare", `${journal.filter((e) => e.type === "veterinar").length}`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-cream-100 p-4">
                  <dt className="text-muted">{k}</dt>
                  <dd className="mt-1 font-semibold text-forest-900">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {lot && journal.length > 0 && (
          <section id="jurnal" className="scroll-mt-28 rounded-3xl bg-white p-6 ring-1 ring-forest-900/10 sm:p-8">
            <h2 className="text-2xl font-semibold">Jurnalul de creștere</h2>
            <p className="mt-1 text-sm text-muted">
              Ce notează gospodarul: mutările zilnice ale țarcurilor pe pășune, poza săptămânii, hrănirea, verificările veterinare.
            </p>
            {tracks.some((t) => t.points.length) && (
              <div className="mt-4"><PenTrackMap tracks={tracks} height="h-64" /></div>
            )}
            <div className="mt-4"><GrowthTimeline entries={journal} photoQuery={`?o=${token}`} limit={30} /></div>
          </section>
        )}

        {order.status === "noua" && feedStatus === "de-platit" && (
          <form action={cancelOrderAction} className="rounded-3xl bg-cream-100 p-6 text-sm">
            <input type="hidden" name="token" value={token} />
            <p className="text-muted">Te-ai răzgândit? Poți anula gratuit precomanda până la confirmare.</p>
            <button className="mt-3 font-semibold text-red-800 underline">Anulează precomanda</button>
          </form>
        )}

        {/* Livrarea */}
        {!cancelled && (
          <section id="livrare" className="scroll-mt-32 rounded-3xl bg-white p-6 ring-1 ring-forest-900/10 sm:p-8">
            <h2 className="text-2xl font-semibold">Livrarea</h2>
            {!parcel && (
              <p className="mt-2 text-muted">
                Se programează după sacrificare{zone?.deliveryDay ? `, de regulă ${zone.deliveryDay.toLowerCase()}` : ""}. Te sunăm înainte cu data
                și intervalul orar.
              </p>
            )}
            {parcel && !delivered && (
              <>
                <p className="mt-2 text-muted">
                  {tour && tour.status !== "anulata"
                    ? `Livrare planificată pe ${formatDate(tour.date)} · ${tourStatusLabels[tour.status]}.`
                    : "Coletul e pregătit. Livrarea se programează în curând."}
                </p>
                <Link href={`/confirmare/${parcel.clientToken}`} className={buttonClasses("primary", "md", "mt-5")}>
                  Urmărește livrarea
                </Link>
              </>
            )}
            {parcel && delivered && (
              <>
                <p className="mt-2 text-muted">Comanda a fost livrată. Confirmă primirea și spune-ne cum a fost.</p>
                <Link href={`/confirmare/${parcel.clientToken}`} className={buttonClasses("primary", "md", "mt-5")}>
                  Confirmarea primirii
                </Link>
              </>
            )}
            <dl className="mt-6 grid gap-2 border-t border-forest-900/8 pt-5 text-sm sm:grid-cols-2">
              <div><dt className="text-muted">Preț total estimat</dt><dd className="font-semibold">{formatLei(order.estimate.total)}</dd></div>
              <div><dt className="text-muted">Minus avansul</dt><dd className="font-semibold">− {formatLei(feed.amount)}</dd></div>
              <div><dt className="text-muted">Rest de plată la livrare (estimativ)</dt><dd className="font-semibold">{formatLei(Math.max(0, order.estimate.total - feed.amount))}</dd></div>
              <div><dt className="text-muted">Prețul final</dt><dd className="font-semibold">după greutatea reală, la cântărire</dd></div>
            </dl>
          </section>
        )}
        <div className="mt-8">
          <OrderPassport passport={passport} number={order.number} />
        </div>
      </Container>
    </ClientShell>
  );
}

function PayRow({ label, value, copy }: { label: string; value: React.ReactNode; copy?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
      <div className="min-w-0">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="break-all font-semibold text-forest-900">{value}</dd>
      </div>
      {copy && <CopyButton value={copy} />}
    </div>
  );
}

function FeedBadge({ status }: { status: "de-platit" | "declarata" | "primita" }) {
  const map = {
    "de-platit": ["De plătit", "bg-grain-300/60 text-forest-900"],
    declarata: ["Se verifică", "bg-cream-200 text-forest-900"],
    primita: ["Plătit", "bg-forest-700 text-white"],
  } as const;
  const [label, cls] = map[status];
  return <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", cls)}>{label}</span>;
}
