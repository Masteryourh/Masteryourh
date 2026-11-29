import { expect, test, type Browser } from "@playwright/test";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import pg from "pg";

/**
 * Contul gospodăriei, după decizia fondatorului (29.11.2026): contul entității „Producător Local Gospodăria …” e deschis
 * și gestionat de COMPANIE. Îl setează adminul (activ imediat, auditat cu IBAN-ul mascat), iar gospodarul doar îl vede.
 * Compania confirmă și primirea avansului. Înlocuiește CG-03 (schimbarea contului de către gospodar, cu apel + 24 h).
 */
const url = process.env.DATABASE_URL;
test.describe.configure({ mode: "serial" });
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

const FARM = "gospodaria-ciornei";
const PASSWORD = "Parola-Gospodar-1";
const EMAIL = `gospodar.iban.${Date.now()}@test.ro`;
let db: pg.Client;

/** IBAN românesc valid (cifra de control calculată, mod 97). */
function iban(bban: string) {
  const digits = (bban + "RO00").replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let r = 0;
  for (const d of digits) r = (r * 10 + Number(d)) % 97;
  return `RO${String(98 - r).padStart(2, "0")}${bban}`;
}
const A = iban("BTRL0000000000000001");
const B = iban("RNCB0000000000000002");

const payment = async () => (await db.query(`select data from documents where collection = 'farm-payments' and id = $1`, [FARM])).rows[0]?.data ?? null;

test.beforeAll(async ({ browser }) => {
  await (await (await browser.newContext()).newPage()).goto("/precomanda");
  db = new pg.Client({ connectionString: url });
  await db.connect();
  const salt = randomBytes(16);
  const hash = `scrypt$${salt.toString("base64url")}$${scryptSync(PASSWORD, salt, 64).toString("base64url")}`;
  const id = randomUUID();
  await db.query(`insert into documents (collection, id, data) values ('users', $1, $2)`, [
    id,
    JSON.stringify({ id, email: EMAIL, name: "Gospodar IBAN", phone: "0722 555 111", role: "gospodar", farmSlug: FARM, status: "activ", sessionVersion: 1, passwordHash: hash, createdAt: new Date().toISOString() }),
  ]);
  await db.query(`delete from documents where collection = 'farm-payments' and id = $1`, [FARM]);
});
test.afterAll(async () => db?.end());

async function login(browser: Browser, email: string, password: string, to: string) {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/cont/autentificare?inapoi=${encodeURIComponent(to)}`);
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === to);
  return page;
}
const admin = (b: Browser) => login(b, process.env.ADMIN_USER ?? "admin@test.ro", process.env.ADMIN_PASSWORD ?? "Parola12345", "/admin");

async function saveAccount(page: Awaited<ReturnType<typeof admin>>, value: string, feed = "2.5", chick = "6") {
  await page.goto(`/admin/gospodarii/${FARM}#cont`);
  const form = page.locator("#cont form");
  await form.locator("input[name=holder]").fill("Producător Local Gospodăria Ciornei");
  await form.locator("input[name=iban]").fill(value);
  await form.locator("input[name=feedPricePerKg]").fill(feed);
  await form.locator("input[name=chickPricePerBird]").fill(chick);
  await form.locator("button:has-text('Salvează contul și prețurile')").click();
  await page.waitForURL(/contSalvat|eroareCont/);
}

test("adminul setează contul Producător Local: activ imediat, cu prețurile; jurnalul are IBAN-ul mascat", async ({ browser }) => {
  const a = await admin(browser);
  await saveAccount(a, A);
  await expect(a.locator("[data-cont-activ]")).toBeVisible();
  const p = await payment();
  expect(p.iban).toBe(A);
  expect(p.holder).toBe("Producător Local Gospodăria Ciornei");
  expect(p.feedPricePerKg).toBe(2.5);
  expect(p.chickPricePerBird).toBe(6);
  const log = (await db.query(`select data from documents where collection = 'iban-audit' and data->>'farmSlug' = $1`, [FARM])).rows.map((r) => r.data);
  expect(log.some((e) => e.note === "setat de companie")).toBe(true);
  expect(JSON.stringify(log)).not.toContain(A);
});

test("o cerere veche a gospodarului, încă deschisă, se închide ca anulată când compania setează contul", async ({ browser }) => {
  await db.query(`update documents set data = data || $2 where collection = 'farm-payments' and id = $1`, [
    FARM,
    JSON.stringify({ ibanChange: { id: "veche", holder: "X", iban: B, bank: "", status: "in-verificare", requestedAt: new Date().toISOString(), requestedBy: "x", requestedById: "x", activatesAfter: new Date().toISOString(), knownPhones: [] } }),
  ]);
  await saveAccount(await admin(browser), A, "2.6", "6");
  const p = await payment();
  expect(p.ibanChange.status).toBe("anulat");
  expect(p.iban).toBe(A);
});

test("IBAN cu cifră de control greșită → refuzat, contul activ rămâne", async ({ browser }) => {
  const a = await admin(browser);
  await saveAccount(a, A.slice(0, -1) + (A.endsWith("9") ? "8" : "9"));
  await expect(a.getByText("IBAN invalid")).toBeVisible();
  expect((await payment()).iban).toBe(A);
});

test("gospodarul vede contul și prețurile, fără formular și fără confirmarea avansului", async ({ browser }) => {
  const f = await login(browser, EMAIL, PASSWORD, "/cont/gospodar");
  await expect(f.locator("[data-cont-companie]")).toContainText("Producător Local Gospodăria Ciornei");
  await expect(f.locator("input[name=iban]")).toHaveCount(0);
  await expect(f.getByRole("button", { name: "Confirm primirea" })).toHaveCount(0);
});
