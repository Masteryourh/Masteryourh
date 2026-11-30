import Link from "next/link";
import type { InboxItem } from "@/lib/inbox";
import { unreadCount } from "@/lib/inbox";
import { markInboxReadAction } from "@/app/inbox-actions";

const when = (iso: string) => new Date(iso).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/** UI06 · lista notificărilor din aplicație (cele mai noi 100), cu marcarea ca citite. */
export function InboxList({ items }: { items: InboxItem[] }) {
  const unread = unreadCount(items);
  return (
    <>
      <div className="mt-3 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Notificări</h1>
        {unread > 0 && (
          <form action={markInboxReadAction}>
            <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold">Marchează toate citite</button>
          </form>
        )}
      </div>
      <p className="text-sm text-slate-500">{unread ? `${unread} necitite` : "Toate sunt citite."} Mesajele importante vin și pe e-mail (nu în DEMO).</p>
      {!items.length && <p className="dash-glass mt-6 p-4 text-sm">Nicio notificare.</p>}
      <ul className="mt-4 space-y-2">
        {items.slice(0, 100).map((i) => (
          <li key={i.id} data-inbox-item data-read={i.readAt ? "da" : "nu"} className={`dash-glass p-3 text-sm ${i.readAt ? "opacity-80" : "border-l-4 border-l-green-600"}`}>
            <p className="flex items-start gap-2">
              {i.priority === "ridicata" && <span className="mt-0.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-900">ATENȚIE</span>}
              {i.href ? <Link href={i.href} className="font-semibold underline">{i.title}</Link> : <span className="font-semibold">{i.title}</span>}
            </p>
            {i.body && <p className="mt-1 whitespace-pre-line text-slate-600">{i.body}</p>}
            <p className="mt-1 flex items-center justify-between text-xs text-slate-400">
              {when(i.at)}
              {!i.readAt && (
                <form action={markInboxReadAction}>
                  <input type="hidden" name="id" value={i.id} />
                  <button className="underline">Marchează citită</button>
                </form>
              )}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
