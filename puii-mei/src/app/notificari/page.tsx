import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { inboxOf } from "@/server/inbox";
import { roleHome } from "@/lib/roles";
import { InboxList } from "@/components/panel/InboxList";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notificări", robots: { index: false, follow: false } };

/** UI06 · Notification Center pentru conturile din afara Admin (adminul are /admin/notificari, în spațiul lui). */
export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/cont/autentificare?inapoi=/notificari");
  if (user.role === "admin") redirect("/admin/notificari");
  return (
    <main id="continut" className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-6">
      <Link href={roleHome[user.role]} className="text-sm font-semibold underline">← Înapoi la panou</Link>
      <InboxList items={await inboxOf(user.id)} />
    </main>
  );
}
