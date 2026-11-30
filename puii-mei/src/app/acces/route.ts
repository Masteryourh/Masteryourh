import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, isValidPreviewKey, maintenanceEnabled, previewCookieDomain, previewToken } from "@/server/site-mode";

/**
 * POST /acces (formularul de pe /in-constructie, câmpul „parola”) → cookie de acces și site-ul complet.
 * GET  /acces?cheie=<PREVIEW_KEY>  → același lucru (compatibilitate; preferă formularul, cheia ajunge în istoric).
 * GET  /acces?iesire=1             → șterge accesul (vezi site-ul ca un vizitator).
 */
async function grant(request: NextRequest, key: string | null) {
  if (!isValidPreviewKey(key)) {
    return NextResponse.redirect(new URL(maintenanceEnabled() ? "/in-constructie?gresit=1" : "/", request.url), 303);
  }
  const res = NextResponse.redirect(new URL("/", request.url), 303);
  res.cookies.set(PREVIEW_COOKIE, await previewToken(key!), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    domain: previewCookieDomain(request.headers.get("host")),
    maxAge: 60 * 60 * 24 * 30,
  });
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  if (url.searchParams.has("iesire")) {
    const res = NextResponse.redirect(new URL("/", request.url));
    res.cookies.set(PREVIEW_COOKIE, "", { path: "/", maxAge: 0, domain: previewCookieDomain(request.headers.get("host")) });
    return res;
  }
  if (!url.searchParams.has("cheie")) return NextResponse.redirect(new URL(maintenanceEnabled() ? "/in-constructie" : "/", request.url));
  return grant(request, url.searchParams.get("cheie"));
}

export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const value = form?.get("parola");
  return grant(request, typeof value === "string" ? value.trim() : null);
}
