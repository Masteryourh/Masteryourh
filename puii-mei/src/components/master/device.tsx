"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/** Comutatorul PC / Telefon al consolei MASTER: același conținut, două machete de afișare. Ține minte alegerea. */
export type Device = "pc" | "telefon";
const Ctx = createContext<{ device: Device; setDevice: (d: Device) => void; narrow: boolean }>({ device: "pc", setDevice: () => {}, narrow: false });
const KEY = "master-device";
/** Ecran îngust (telefon real): sub 768 px. */
const NARROW = "(max-width: 767px)";

export function DeviceProvider({ children }: { children: ReactNode }) {
  const [device, set] = useState<Device>("pc");
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { saved = null; }
    if (saved === "telefon" || saved === "pc") { const t = setTimeout(() => set(saved as Device), 0); return () => clearTimeout(t); }
  }, []);
  const setDevice = (d: Device) => { set(d); try { localStorage.setItem(KEY, d); } catch { /* browserul nu permite */ } };
  // Pe un telefon adevărat afișarea e mereu „Telefon”, fără ramă (rama e doar previzualizarea de pe PC).
  return <Ctx.Provider value={{ device: narrow ? "telefon" : device, setDevice, narrow }}>{children}</Ctx.Provider>;
}

export const useDevice = () => useContext(Ctx);

export function DeviceSwitch() {
  const { device, setDevice, narrow } = useDevice();
  if (narrow) return null;
  return (
    <div className="flex overflow-hidden rounded-lg border border-[var(--m-border)] text-xs" role="group" aria-label="Afișare">
      {(["pc", "telefon"] as const).map((d) => (
        <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} data-device={d}
          className={`px-2.5 py-1 font-semibold ${device === d ? "bg-[color-mix(in_srgb,var(--m-accent)_20%,transparent)] text-[var(--m-text-strong)]" : "m-muted"}`}>
          {d === "pc" ? "PC" : "Telefon"}
        </button>
      ))}
    </div>
  );
}

/**
 * Conținutul paginii: pe „Telefon” se afișează într-o ramă de telefon (≈ 400 px), pe „PC” pe toată lățimea.
 * Pe un telefon real nu se pune rama: ar ieși „telefon în telefon”, cu două scrolluri.
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  const { device, narrow } = useDevice();
  if (device === "pc" || narrow) return <>{children}</>;
  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[2rem] border-4 border-slate-600 shadow-2xl" data-device-frame>
      <div className="max-h-[82dvh] overflow-y-auto p-2">{children}</div>
    </div>
  );
}
