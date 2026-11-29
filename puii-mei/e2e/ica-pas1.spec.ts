import { expect, test } from "@playwright/test";
import pg from "pg";

/**
 * ICA pas 1 (mandat #62, 28.11.2026): Admin › Loturi e pe pagini (20), iar întoarcerea la un lot (`?deschis=`)
 * deschide pagina lui, oricare ar fi aceasta.
 */
const url = process.env.DATABASE_URL;
test.describe.configure({ mode: "serial" });
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

const S = Date.now().toString(36).toUpperCase();

test("Admin › Loturi: paginare și lotul deschis pe pagina lui", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");

  const db = new pg.Client({ connectionString: url });
  await db.connect();
  // 45 de loturi, cu date de pornire în trecut (cele mai vechi ajung pe ultimele pagini).
  const codes: string[] = [];
  for (let i = 0; i < 45; i++) {
    const code = `PG${S}-${String(i).padStart(2, "0")}`;
    codes.push(code);
    const start = new Date(Date.UTC(1990, 0, 1 + i)).toISOString().slice(0, 10);
    const lot = { id: code, code, farmSlug: "gospodaria-hreniuc", breed: "test", startDate: start, growthDays: 60, totalBirds: 40, reservedBirds: 0, feed: "test", processor: "test", pens: 1, createdAt: new Date().toISOString(), closed: true };
    await db.query(`insert into documents (collection, id, data) values ('lots', $1, $2)`, [code, JSON.stringify(lot)]);
  }
  await db.end();

  await page.goto("/admin/loturi");
  const nav = page.getByRole("navigation", { name: "Paginile loturilor" });
  await expect(nav).toBeVisible();
  await expect(nav.locator("[data-pagina]")).toHaveAttribute("data-pagina", "1");
  // Cel mai vechi lot de test nu e pe prima pagină.
  await expect(page.locator(`#lot-${codes[0]}`)).toHaveCount(0);
  // A2: loturile închise vin doar cu rezumatul (fără formulare); deschiderea încarcă lotul.
  const lazy = page.locator("[data-lazy-lot]").first();
  const lazyId = (await lazy.getAttribute("id"))!;
  const lazyCode = lazyId.replace(/^lot-/, "");
  await expect(lazy.locator("form")).toHaveCount(0);
  await lazy.locator("summary").click();
  await page.waitForURL((u) => u.searchParams.get("deschis") === lazyCode);
  await expect(page.locator(`#${lazyId}`)).toHaveAttribute("open", "");
  await expect(page.locator(`#${lazyId} form`).first()).toBeAttached();

  // Întoarcerea la cel mai vechi lot îl deschide pe pagina lui.
  await page.goto(`/admin/loturi?deschis=${codes[0]}`);
  await expect(page.locator(`#lot-${codes[0]}`)).toHaveAttribute("open", "");
  const last = await nav.locator("[data-pagina]").getAttribute("data-pagina");
  expect(Number(last)).toBeGreaterThan(1);

  // „Mai noi” duce pe pagina anterioară.
  await nav.getByRole("link", { name: "← Mai noi" }).click();
  await expect(nav.locator("[data-pagina]")).toHaveAttribute("data-pagina", String(Number(last) - 1));
});
