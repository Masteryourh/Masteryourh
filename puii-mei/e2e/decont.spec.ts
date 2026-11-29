import { expect, test, type Browser } from "@playwright/test";
import pg from "pg";
import { randomUUID } from "node:crypto";

/**
 * Decontul lotului în lei/kg (ADR-002): cântărire → greutatea coletului → decont (o singură dată) → reconciliere.
 * 10 kg × 30 lei = 300 lei; companie 3 lei/kg = 30; manager local 1 leu/kg = 10; fără investiție ⇒ disponibil 260.
 * Cost confirmat 100 lei ⇒ rezultatul lotului 160 lei.
 */
const url = process.env.DATABASE_URL ?? "";
test.skip(!url, "doar cu PostgreSQL");
test.describe.configure({ mode: "serial" });

const FARM = "gospodaria-bodnar";
const LOT = `DC-${Date.now().toString(36).toUpperCase()}`;
const NUMBER = `PM-DC-${randomUUID().slice(0, 6)}`;
let parcelId = "";

async function admin(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

test.beforeAll(async ({ request }) => {
  await request.get("/precomanda"); // creează turnul pe o bază nouă
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  const now = new Date().toISOString();
  const put = (collection: string, id: string, data: object) => db.query(`insert into documents (collection, id, data) values ($1, $2, $3)`, [collection, id, JSON.stringify({ id, ...data })]);
  try {
    await put("lots", LOT, { code: LOT, farmSlug: FARM, season: "iarna", breed: "test", startDate: "2026-11-01", growthDays: 70, totalBirds: 40, reservedBirds: 2, feed: "f", processor: "p", closed: true, createdAt: now });
    await put("preorders", randomUUID(), { number: NUMBER, lotCode: LOT, status: "confirmata", birds: 2, createdAt: now, customer: { name: "Client decont", phone: "0700 000 333", email: "" }, zoneId: "suceava", address: "x", notes: "", marketingConsent: false, trackingToken: randomUUID(), estimate: { birds: 2, avgWeightKg: 4.8, pricePerKg: 30, estimatedKg: 9.6, productValue: 288, deliveryFee: 0, total: 288 } });
    parcelId = randomUUID();
    await put("parcels", parcelId, {
      preorderNumber: NUMBER, farmSlug: FARM, lotCode: LOT, birds: 2, version: 1, clientToken: randomUUID(), courierToken: randomUUID(), replacedTokens: [],
      createdAt: now, createdBy: "test", expiresOn: "2026-12-31",
      delivered: { at: now, temp: 3, tempPhotoId: "x", signaturePhotoId: "y" }, submittedAt: now,
    });
    await put("expenses", randomUUID(), { kind: "cheltuiala", farmSlug: FARM, lotCode: LOT, date: "2026-11-02", category: "pui", supplier: "Test", description: "pui de o zi", amount: 100, createdAt: now, createdBy: "test", confirmedAt: now, confirmedBy: "test", invoiceNumber: "F1" });
  } finally {
    await db.end();
  }
});

test("cântărire, kg colet, decont o singură dată, reconciliere", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto(`/admin/loturi/${LOT}/decont`);
  await expect(a.getByRole("heading", { name: `Decontul lotului ${LOT}` })).toBeVisible();
  await expect(a.getByText("Pui de iarnă")).toBeVisible();

  await a.fill("input[name=carcassKg]", "10");
  await a.getByRole("button", { name: "Salvează cântărirea" }).click();
  await a.waitForURL(/salvat=cantarire/);
  await expect(a.locator("[data-cost-kg]")).toContainText("10,00");

  await a.getByLabel(`Kg coletul ${NUMBER}`).fill("10");
  await a.locator(`[data-colet="${NUMBER}"] button`).click();
  await a.waitForURL(/salvat=colet/);

  await a.getByRole("button", { name: "Decontează livrările acceptate și cântărite" }).click();
  await a.waitForURL(/decontate=1/);
  await expect(a.locator("[data-disponibil]")).toHaveAttribute("data-disponibil", "26000");
  await expect(a.locator("[data-rezultat]")).toHaveAttribute("data-rezultat", "16000");

  // Reîncercarea nu dublează: 0 colete noi, aceleași sume.
  await a.getByRole("button", { name: "Decontează livrările acceptate și cântărite" }).click();
  await a.waitForURL(/decontate=0/);
  await expect(a.locator("[data-disponibil]")).toHaveAttribute("data-disponibil", "26000");
  // Linia decontată nu se mai recântărește.
  await expect(a.getByLabel(`Kg coletul ${NUMBER}`)).toHaveCount(0);
});

test("pagina de decont e doar pentru admin", async ({ page }) => {
  await page.goto(`/admin/loturi/${LOT}/decont`);
  await expect(page).toHaveURL(/autentificare/);
});
