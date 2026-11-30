import type { Metadata } from "next";
import { requireUser } from "@/server/session";
import { store, type StoredAuditEvent } from "@/server/db/store";
import { userRepository } from "@/server/repositories/users";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Proveniența înregistrărilor", robots: { index: false, follow: false } };

/** Tipurile de pași din circuitul-pilot (înregistrare → evaluare → aprobare → finanțare → loturi → comenzi). */
const CIRCUIT = /^(public\.|admin\.(parteneri|utilizatori|investitii|loturi|regim|gospodarii)|household\.(loturi|teren|documente)|manager\.|customer\.|admin\.partner)/;

const fmt = (iso: string) => new Date(iso).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/**
 * MASTER · Proveniența: pentru fiecare înregistrare din circuit, din jurnalul de audit (append-only): pe ce canal s-a
 * creat, de cine (rol și cont), din ce spațiu de lucru, când, și cine a aprobat / validat apoi. Doar citire.
 */
export default async function ProvenancePage() {
  await requireUser(["admin"], "/master/trasabilitate");
  const [events, users] = await Promise.all([store.auditList({ limit: 1000 }), userRepository.list()]);
  const name = new Map(users.map((u) => [u.id, `${u.name}${u.username ? ` (${u.username})` : ""}`]));
  const who = (e: StoredAuditEvent) => (e.actorId ? (name.get(e.actorId) ?? (e.actorRole === "admin" ? "Administrator" : e.actorId.slice(0, 8))) : e.actorType === "client" ? "vizitator (public)" : "sistem");
  const rows = events.filter((e) => e.result === "ok" && CIRCUIT.test(e.action) && e.resourceId).reverse();
  const groups = new Map<string, StoredAuditEvent[]>();
  for (const e of rows) {
    const key = String(e.resourceId);
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  const list = [...groups.entries()].reverse();

  return (
    <div className="space-y-3">
      <header>
        <h1 className="text-xl font-semibold text-[var(--m-text-strong)]">Proveniența înregistrărilor</h1>
        <p className="m-muted text-sm">
          Din jurnalul de audit (doar adăugare): canalul, cine a creat, din ce spațiu, când și cine a validat / aprobat după. Fără parole, fără date
          sensibile. {list.length} înregistrări, {rows.length} pași.
        </p>
      </header>
      {!list.length && <p className="m-panel p-3 text-sm">Niciun pas încă. După golirea bazei, circuitul începe din formularele publice.</p>}
      {list.map(([key, evs]) => (
        <section key={key} className="m-panel min-w-0 overflow-x-auto p-3" data-provenance={key}>
          <h2 className="text-sm font-semibold text-[var(--m-text-strong)]">{key}</h2>
          <ol className="mt-2 space-y-1 text-sm">
            {evs.map((e) => (
              <li key={e.id} className="grid min-w-0 grid-cols-1 gap-1 sm:grid-cols-[110px_220px_1fr]">
                <span className="m-muted">{fmt(e.occurredAt)}</span>
                <span>
                  <strong>{who(e)}</strong> <span className="m-muted">· {e.actorRole ?? e.actorType} · {e.workspace}</span>
                </span>
                <span className="break-words">
                  {e.action} <span className="m-muted">({e.resourceType ?? "—"})</span>
                  {e.changes && <span className="m-muted"> — {Object.entries(e.changes).map(([k, v]) => `${k}: ${String(v)}`).join(" · ")}</span>}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
