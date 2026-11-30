"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/server/session";
import { markInboxRead } from "@/server/inbox";

/** Marchează notificările din aplicație ca citite (toate sau una), doar pentru utilizatorul curent. */
export async function markInboxReadAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  const id = String(formData.get("id") ?? "");
  await markInboxRead(user.id, id ? [id] : undefined);
  revalidatePath("/", "layout");
}
