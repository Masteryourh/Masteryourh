"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/** Comutatorul PC / Telefon al consolei MASTER: același conținut, două machete de afișare. Ține minte alegerea. */
export type Device = "pc" | "telefon";
const Ctx = createContext<{ device: Device; setDevice: (d: Device) => void }>({ device: "pc", setDevice: () => {} });
const KEY = "master-device";

export function DeviceProvider({ children }: { children: ReactNode }) {
  const [device, set] = useState<Device>("pc");
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { saved = null; }
    if (saved === "telefon" || saved === "pc") { const t = setTimeout(() => set(saved as Device), 0); return () => clearTimeout(t); }
  }, []);
  const setDevice = (d: Device) => { set(d); try { localStorage.setItem(KEY, d); } catch { /* browserul nu permite */ } };
  return <Ctx.Provider value={{ device, setDevice }}>{children}</Ctx.Provider>;
}

export const useDevice = () => useContext(Ctx);

export function DeviceSwitch() {
  const { device, setDevice } = useDevice();
  return (
    <div className="flex overflow-hidden rounded-lg border border-[var(--m-border)] text-xs" role="group" aria-label="Afișare">
      {(["pc", "telefon"] as const).map((d) => (
        <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} data-device={d}
          className={`px-2.5 py-1 font-semibold ${device === d ? "bg-[rgb(34_211_238_/_0.2)] text-[var(--m-text-strong)]" : "m-muted"}`}>
          {d === "pc" ? "PC" : "Telefon"}
        </button>
      ))}
    </div>
  );
}

/** Conținutul paginii: pe „Telefon” se afișează într-o ramă de telefon (≈ 400 px), pe „PC” pe toată lățimea. */
export function DeviceFrame({ children }: { children: ReactNode }) {
  const { device } = useDevice();
  if (device === "pc") return <>{children}</>;
  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[2rem] border-4 border-slate-600 shadow-2xl" data-device-frame>
      <div className="max-h-[82dvh] overflow-y-auto p-2">{children}</div>
    </div>
  );
}
