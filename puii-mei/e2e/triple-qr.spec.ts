import { expect, test, type Browser, type Page } from "@playwright/test";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import path from "node:path";
import pg from "pg";

/**
 * UI11 Triple QR + Dual Photo: QR-ul „Gospodar” deschide predarea coletului doar pentru gospodarul gospodăriei, cu codul
 * etichetei curente; predarea cere fotografie, e auditată și apare în starea coletului. Un cod greșit sau al altei
 * gospodării nu dă acces. Rulează doar cu PostgreSQL (coletele de test se pun direct în baza de test).
 */
const url = process.env.DATABASE_URL;
test.describe.configure({ mode: "serial" });
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

const FARM = "gospodaria-hreniuc";
const OTHER = "gospodaria-cojocaru";
const PASSWORD = "Parola-Gospodar-Q3";
const photo = path.join(process.cwd(), "public/images/poveste/hero.webp");
let db: pg.Client;
let farmer: Page;
let stranger: Page;

async function user(farmSlug: string) {
  const id = randomUUID();
  const email = `qr.${id.slice(0, 8)}@test.ro`;
  const salt = randomBytes(16);
  const hash = `scrypt$${salt.toString("base64url")}$${scryptSync(PASSWORD, salt, 64).toString("base64url")}`;
  await db.query(`insert into documents (collection, id, data) values ('users', $1, $2)`, [
    id,
    JSON.stringify({ id, email, name: `Gospodar QR ${farmSlug}`, phone: "0722 121 212", role: "gospodar", farmSlug, status: "activ", sessionVersion: 1, passwordHash: hash, createdAt: new Date().toISOString() }),
  ]);
  return email;
}
async function login(browser: Browser, email: string) {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/cont/autentificare?inapoi=${encodeURIComponent("/cont/gospodar")}`);
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/cont/gospodar");
  return page;
}
async function parcel() {
  const id = randomUUID();
  const farmToken = randomBytes(24).toString("base64url");
  await db.query(`insert into documents (collection, id, data) values ('parcels', $1, $2)`, [
    id,
    JSON.stringify({
      id, preorderNumber: `PM-QR-${id.slice(0, 5)}`, farmSlug: FARM, lotCode: null, birds: 2, version: 1,
      clientToken: randomBytes(24).toString("base64url"), courierToken: randomBytes(24).toString("base64url"), farmToken,
      replacedTokens: [], createdAt: new Date().toISOString(), createdBy: "test", expiresOn: "2026-12-31", weightGrams: 4200,
    }),
  ]);
  return { id, farmToken };
}
const row = async (id: string) => (await db.query(`select data from documents where collection = 'parcels' and id = $1`, [id])).rows[0].data;

test.beforeAll(async ({ browser }) => {
  await (await (await browser.newContext()).newPage()).goto("/precomanda");
  db = new pg.Client({ connectionString: url });
  await db.connect();
  farmer = await login(browser, await user(FARM));
  stranger = await login(browser, await user(OTHER));
});
test.afterAll(async () => db?.end());

test("QR Gospodar: predare cu fotografie, auditată, vizibilă în starea coletului", async () => {
  const p = await parcel();
  await farmer.goto(`/cont/gospodar/colet/${p.id}?t=${p.farmToken}`);
  await expect(farmer.locator('[data-step="gospodar"]')).toHaveAttribute("data-done", "nu");
  // Fără fotografie: browserul nu trimite (required); serverul refuză oricum un fișier gol.
  await farmer.setInputFiles("input[name=photo]", photo);
  await farmer.getByRole("button", { name: "Confirm predarea coletului" }).click();
  await expect(farmer.locator("[data-handover-ok]")).toBeVisible();
  await expect(farmer.locator('[data-step="gospodar"]')).toHaveAttribute("data-done", "da");
  const d = await row(p.id);
  expect(d.handover.photoId).toBeTruthy();
  const ev = await db.query(`select data from audit_events where action = 'household.livrari.handover' and data->>'resourceId' = $1 and result = 'ok'`, [p.id]);
  expect(ev.rowCount).toBe(1);
  // A doua oară: deja confirmată, fără formular.
  await farmer.reload();
  await expect(farmer.locator("[data-handover-form]")).toHaveCount(0);
});

test("QR Gospodar: cod greșit → fără formular; altă gospodărie → 404", async () => {
  const p = await parcel();
  await farmer.goto(`/cont/gospodar/colet/${p.id}?t=cod-gresit`);
  await expect(farmer.getByText("Codul QR nu mai este valabil")).toBeVisible();
  await expect(farmer.locator("[data-handover-form]")).toHaveCount(0);
  const res = await stranger.goto(`/cont/gospodar/colet/${p.id}?t=${p.farmToken}`);
  expect(res?.status()).toBe(404);
  expect((await row(p.id)).handover).toBeUndefined();
});
