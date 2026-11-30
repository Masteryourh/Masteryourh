import type { ImpactMonth } from "@/lib/impact";
import { formatNumber } from "@/lib/format";

/** Grafice SVG randate pe server (fără JavaScript), după macheta 21 „Impactul nostru”. */
const MONTHS = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "noi", "dec"];
const label = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(2, 4)}`;

function Empty({ text }: { text: string }) {
  return <p className="flex h-44 items-center justify-center rounded-xl bg-cream-50 px-4 text-center text-sm text-muted">{text}</p>;
}

export function FarmsLine({ months }: { months: ImpactMonth[] }) {
  if (months.length < 2) return <Empty text="Evoluția apare după prima lună cu gospodării integrate." />;
  const W = 320, H = 170, P = 26;
  const max = Math.max(1, ...months.map((m) => m.activeFarms));
  const x = (i: number) => P + (i * (W - P * 1.4)) / (months.length - 1);
  const y = (v: number) => H - P - (v / max) * (H - P * 2);
  const pts = months.map((m, i) => `${x(i)},${y(m.activeFarms)}`).join(" ");
  const first = months[0].activeFarms, last = months.at(-1)!.activeFarms;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Gospodării integrate: de la ${first} la ${last}`}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={P} x2={W - 6} y1={y(max * t)} y2={y(max * t)} className="stroke-cream-300" strokeDasharray="3 3" />
            <text x={P - 6} y={y(max * t) + 3} textAnchor="end" className="fill-muted text-[9px]">{formatNumber(Math.round(max * t))}</text>
          </g>
        ))}
        <polygon points={`${x(0)},${H - P} ${pts} ${x(months.length - 1)},${H - P}`} className="fill-forest-100" opacity="0.7" />
        <polyline points={pts} fill="none" className="stroke-forest-700" strokeWidth="2.5" />
        {months.map((m, i) => (
          <g key={m.month}>
            <circle cx={x(i)} cy={y(m.activeFarms)} r="3.5" className="fill-white stroke-forest-700" strokeWidth="2" />
            <text x={x(i)} y={H - 8} textAnchor="middle" className="fill-muted text-[8px]">{label(m.month)}</text>
          </g>
        ))}
      </svg>
      {last > first && (
        <figcaption className="mt-1 inline-flex rounded-lg bg-grain-300/40 px-2 py-1 text-xs font-semibold text-wood-700">+{formatNumber(last - first)} gospodării față de începutul perioadei</figcaption>
      )}
    </figure>
  );
}

export function MoneyBars({ months, hidden }: { months: ImpactMonth[]; hidden: boolean }) {
  if (hidden) return <Empty text="Sumele lunare se publică de la 3 gospodării cu livrări decontate (prag de publicare)." />;
  const shown = months.filter((m) => m.revenueLei || m.toFarmsLei || m.taxesLei);
  if (!shown.length) return <Empty text="Încă nicio livrare decontată." />;
  const W = 320, H = 170, P = 30;
  const max = Math.max(1, ...shown.flatMap((m) => [m.revenueLei, m.toFarmsLei, m.taxesLei]));
  const slot = (W - P - 6) / shown.length;
  const bw = Math.min(10, slot / 4);
  const h = (v: number) => (v / max) * (H - P * 2);
  const series = [
    { key: "revenueLei" as const, cls: "fill-forest-800", name: "Încasări gospodării" },
    { key: "toFarmsLei" as const, cls: "fill-grain-500", name: "Transferuri nete către gospodari" },
    { key: "taxesLei" as const, cls: "fill-forest-300", name: "Contribuții achitate statului" },
  ];
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Încasări, transferuri nete și contribuții pe luni">
        <line x1={P} x2={W - 6} y1={H - P} y2={H - P} className="stroke-cream-300" />
        <text x={P - 6} y={P + 3} textAnchor="end" className="fill-muted text-[9px]">{formatNumber(Math.round(max))}</text>
        {shown.map((m, i) => (
          <g key={m.month}>
            {series.map((s, j) => (
              <rect key={s.key} x={P + i * slot + slot / 2 - 1.5 * bw + j * bw} y={H - P - h(m[s.key])} width={bw - 1} height={h(m[s.key])} rx="1.5" className={s.cls}>
                <title>{`${s.name}: ${formatNumber(m[s.key])} lei`}</title>
              </rect>
            ))}
            <text x={P + i * slot + slot / 2} y={H - 12} textAnchor="middle" className="fill-muted text-[8px]">{label(m.month)}</text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1">
            <svg aria-hidden viewBox="0 0 10 10" className="h-2.5 w-2.5"><rect width="10" height="10" rx="2" className={s.cls} /></svg>
            {s.name} (lei)
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** Schema regiunilor de dezvoltare, așezate aproximativ geografic (nu o hartă la scară). */
const GRID: [string, string][] = [
  ["Nord-Vest", "col-start-1 row-start-1"], ["Centru", "col-start-2 row-start-2"], ["Nord-Est", "col-start-3 row-start-1"],
  ["Vest", "col-start-1 row-start-2"], ["Sud-Est", "col-start-3 row-start-2"], ["Sud-Vest Oltenia", "col-start-1 row-start-3"],
  ["Sud-Muntenia", "col-start-2 row-start-3"], ["București-Ilfov", "col-start-3 row-start-3"],
];

export function RegionTiles({ regions, total }: { regions: { region: string; farms: number }[]; total: number }) {
  const max = Math.max(1, ...regions.map((r) => r.farms));
  const n = new Map(regions.map((r) => [r.region, r.farms]));
  return (
    <div className="flex items-start gap-3">
      <div className="grid flex-1 grid-cols-3 grid-rows-3 gap-1.5" role="list" aria-label="Gospodării integrate pe regiuni de dezvoltare">
        {GRID.map(([region, pos]) => {
          const v = n.get(region) ?? 0;
          const tone = v === 0 ? "bg-cream-100 text-muted" : v / max > 0.66 ? "bg-forest-700 text-white" : v / max > 0.33 ? "bg-forest-500 text-white" : "bg-forest-100 text-forest-900";
          return (
            <div key={region} role="listitem" data-region={region} className={`${pos} rounded-xl px-1.5 py-2 text-center ${tone}`}>
              <p className="text-[10px] leading-tight font-semibold">{region}</p>
              <p className="text-lg leading-tight font-semibold tabular-nums">{formatNumber(v)}</p>
            </div>
          );
        })}
      </div>
      <div className="w-24 shrink-0 rounded-xl bg-grain-300/40 p-2 text-center">
        <p className="text-xs font-semibold text-wood-700">Total național</p>
        <p className="text-2xl font-semibold text-forest-900 tabular-nums">{formatNumber(total)}</p>
        <p className="text-[11px] text-muted">gospodării</p>
      </div>
    </div>
  );
}
