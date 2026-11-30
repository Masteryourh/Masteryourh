import { expect, test, type Browser } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";

/**
 * Digital Order Passport: comanda făcută pe canalul public apare cu cronologia ei (precomandă → predare din gospodărie →
 * ridicare), aceeași în Admin › Comenzi și pe pagina comenzii, fără datele personale ale clientului în intrări.
 * Coletul de test se pune direct în baza de test. Rulează doar cu PostgreSQL.
 */
const url = process.env.DATABASE_URL;
test.describe.configure({ mode: "serial" });
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

let db: pg.Client;
const EMAIL = `pasaport.${Date.now()}@pilot.example.com`;
const PHONE = "0733 555 101";

async function admin(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname.startsWith("/admin"));
  return page;
}

test.beforeAll(async () => {
  db = new pg.Client({ connectionString: url });
  await db.connect();
});
test.afterAll(async () => db?.end());

test("pașaportul comenzii: cronologie din canalul public până la ridicare, în admin și pe pagina comenzii", async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await (await browser.newContext()).newPage();
  await page.goto("/precomanda?pui=2");
  await page.selectOption("#zoneId", "ridicare-personala");
  await page.fill("#name", "Client Pașaport");
  await page.fill("#phone", PHONE);
  await page.fill("#email", EMAIL);
  await page.check("#termsConsent");
  await page.click("button[type=submit]");
  await expect(page.getByText("Mulțumim").first()).toBeVisible({ timeout: 60_000 });

  const { rows } = await db.query(`select id, data from documents where collection = 'preorders' and data->'customer'->>'email' = $1`, [EMAIL]);
  expect(rows).toHaveLength(1);
  const order = rows[0].data;
  const at = (min: number) => new Date(Date.now() + min * 60_000).toISOString();
  await db.query(`insert into documents (collection, id, data) values ('parcels', $1, $2)`, [
    order.id,
    JSON.stringify({
      id: order.id, preorderNumber: order.number, farmSlug: "gospodaria-hreniuc", lotCode: null, birds: 2, version: 1,
      clientToken: randomBytes(24).toString("base64url"), courierToken: randomBytes(24).toString("base64url"), farmToken: randomBytes(24).toString("base64url"),
      replacedTokens: [], createdAt: at(1), createdBy: "test", expiresOn: "2026-12-31", weightGrams: 4200, weighedAt: at(1), weighedBy: "test",
      handover: { at: at(2), by: "test", photoId: "foto-test" }, loaded: { at: at(3), temp: 3, photoIds: ["a", "b", "c", "d"] },
    }),
  ]);

  const a = await admin(browser);
  for (const path of [`/admin/comenzi/${encodeURIComponent(order.number)}`, `/comanda/${order.trackingToken}`]) {
    await a.goto(path);
    const passport = a.locator("[data-order-passport]");
    await expect(passport).toBeVisible();
    for (const step of ["precomanda", "cantarire", "predare-gospodar", "ridicare"]) await expect(passport.locator(`[data-passport-step="${step}"]`)).toHaveCount(1);
    await expect(passport.locator('[data-step="gospodar"]')).toHaveAttribute("data-done", "da");
    await expect(passport.locator('[data-step="client"]')).toHaveAttribute("data-done", "nu");
    const text = await passport.innerText();
    expect(text).not.toContain(PHONE);
    expect(text).not.toContain(EMAIL);
  }
});
