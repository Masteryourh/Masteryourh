import Link from "next/link";
import { inboxOf } from "@/server/inbox";
import { unreadCount } from "@/lib/inbox";

/**
 * UI06 · Notification Center: clopoțelul din antet (doar contorul). Lista se deschide pe /notificari, la cerere, ca
 * paginile să nu poarte în DOM textul notificărilor (date ale altor ecrane, uneori personale).
 */
export async function InboxBell({ userId, href = "/notificari" }: { userId: string; href?: string }) {
  const unread = unreadCount(await inboxOf(userId));
  return (
    <Link href={href} data-inbox className="flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold" aria-label={`Notificări${unread ? `: ${unread} necitite` : ""}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" /></svg>
      {unread > 0 && <span data-inbox-unread className="rounded-full bg-red-600 px-1.5 text-[10px] leading-4 text-white">{unread > 99 ? "99+" : unread}</span>}
    </Link>
  );
}
