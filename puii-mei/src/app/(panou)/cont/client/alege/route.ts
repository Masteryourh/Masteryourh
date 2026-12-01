import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/server/session";
import { preorderRepository } from "@/server/repositories/preorders";
import { CLIENT_ORDER_COOKIE } from "@/server/client-remote";
import { safeInternalPath } from "@/lib/safe-return";

/**
 * Selectorul de comenzi: ține minte comanda aleasă (doar dacă e a clientului) și întoarce în aceeași secțiune.
 * Paginile de țarc / gospodărie ale comenzii vechi nu mai sunt valabile, așa că o adresă de detaliu revine la listă.
 */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL("/cont/autentificare?inapoi=/cont/client", req.url));
  const nr = (req.nextUrl.searchParams.get("c") ?? "").trim().toUpperCase();
  let back = safeInternalPath(req.nextUrl.searchParams.get("inapoi"), "/cont/client") ?? "/cont/client";
  if (/^\/cont\/client\/crestere\/(tarc|gospodarie)\//.test(back)) back = "/cont/client/crestere";
  const res = NextResponse.redirect(new URL(back, req.url));
  const mine = user.role === "client" ? await preorderRepository.byCustomerUser(user.id) : [];
  if (nr && mine.some((o) => o.number.toUpperCase() === nr)) {
    res.cookies.set(CLIENT_ORDER_COOKIE, nr, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/cont/client", maxAge: 60 * 60 * 24 * 180 });
  }
  return res;
}
