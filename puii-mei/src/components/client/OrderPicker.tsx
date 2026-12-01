"use client";

import { usePathname } from "next/navigation";

/** Selectorul pentru comenzi multiple: schimbă comanda și reîncarcă proiecțiile ei (VAMA verifică pe server). */
export function OrderPicker({ orders, current }: { orders: { number: string; label: string }[]; current: string }) {
  const pathname = usePathname();
  if (orders.length < 2) return null;
  return (
    <label className="block text-sm" data-order-picker>
      <span className="mb-1 block text-xs text-slate-500">Ai {orders.length} comenzi · alege</span>
      <select
        className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm font-semibold"
        value={current}
        aria-label="Alege comanda"
        onChange={(e) => {
          // Navigare completă: ruta /alege setează cookie-ul comenzii și redirecționează (nu e o pagină RSC).
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign(`/cont/client/alege?c=${encodeURIComponent(e.target.value)}&inapoi=${encodeURIComponent(pathname)}`);
        }}
      >
        {orders.map((o) => (
          <option key={o.number} value={o.number}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
