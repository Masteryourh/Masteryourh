import "server-only";
import { cookies } from "next/headers";
import { PREVIEW_COOKIE, siteOpenFor } from "@/server/site-mode";

/** Pentru acțiunile publice: refuză pe server când site-ul e protejat și cererea nu are acces. */
export async function publicFormsOpen() {
  return siteOpenFor((await cookies()).get(PREVIEW_COOKIE)?.value);
}
