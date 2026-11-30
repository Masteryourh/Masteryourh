import type { Metadata } from "next";
import { requireUser } from "@/server/session";
import { inboxOf } from "@/server/inbox";
import { InboxList } from "@/components/panel/InboxList";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notificări", robots: { index: false, follow: false } };

/** UI06 · Notification Center al administratorului, în spațiul Admin. */
export default async function AdminNotificationsPage() {
  const user = await requireUser(["admin"], "/admin/notificari");
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
      <InboxList items={await inboxOf(user.id)} />
    </div>
  );
}
