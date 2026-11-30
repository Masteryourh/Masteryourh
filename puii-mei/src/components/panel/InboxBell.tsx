import Link from "next/link";
import { inboxOf } from "@/server/inbox";
import { unreadCount } from "@/lib/inbox";
import { markInboxReadAction } from "@/app/inbox-actions";

const when = (iso: string) => new Date(iso).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/** UI06 · Notification Center: clopoțelul din antet cu ultimele notificări din aplicație (fără JavaScript în plus). */
export async function InboxBell({ userId }: { userId: string }) {
  const items = await inboxOf(userId);
  const unread = unreadCount(items);
  const recent = items.slice(0, 12);
  return (
    <details className="relative" data-inbox>
      <summary className="flex h-8 cursor-pointer list-none items-center gap-1 rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold" aria-label={`Notificări${unread ? `: ${unread} necitite` : ""}`}>
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" /></svg>
        {unread > 0 && <span data-inbox-unread className="rounded-full bg-red-600 px-1.5 text-[10px] leading-4 text-white">{unread > 99 ? "99+" : unread}</span>}
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-[min(22rem,90vw)] rounded-xl bg-white p-3 text-slate-900 shadow-lg ring-1 ring-slate-200">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">Notificări</p>
          {unread > 0 && (
            <form action={markInboxReadAction}>
              <button className="text-xs font-semibold text-slate-600 underline">Marchează toate citite</button>
            </form>
          )}
        </div>
        {!recent.length && <p className="mt-2 text-sm text-slate-500">Nicio notificare.</p>}
        <ul className="mt-2 max-h-96 space-y-1 overflow-y-auto">
          {recent.map((i) => (
            <li key={i.id} data-inbox-item data-read={i.readAt ? "da" : "nu"} className={`rounded-lg p-2 text-sm ${i.readAt ? "" : "bg-slate-50"}`}>
              <p className="flex items-start gap-1.5">
                {i.priority === "ridicata" && <span className="mt-0.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-900">ATENȚIE</span>}
                {i.href ? <Link href={i.href} className="font-semibold underline">{i.title}</Link> : <span className="font-semibold">{i.title}</span>}
              </p>
              {i.body && <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{i.body}</p>}
              <p className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                {when(i.at)}
                {!i.readAt && (
                  <form action={markInboxReadAction}>
                    <input type="hidden" name="id" value={i.id} />
                    <button className="underline">citită</button>
                  </form>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
