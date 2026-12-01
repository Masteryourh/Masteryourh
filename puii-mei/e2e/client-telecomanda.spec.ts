import { expect, test, type Browser } from "@playwright/test";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import pg from "pg";

/**
 * Telecomanda clientului (PR #62, 01.12.2026): Comanda mea · Creștere · Ajutor; schimbarea comenzii; comanda alocată în
 * două țarcuri; factura de avans neemisă / emisă; doar documentele proprii; VAMA la acces direct. Mobil și PC.
 */
const url = process.env.DATABASE_URL;
test.describe.configure({ mode: "serial" });
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

const S = Date.now().toString(36);
const PW = "Parola-Client-1";
const farm = `gosp-tc-${S}`;
const lot = `TC-${S}`.toUpperCase();
const nr = { a: `PM-TA-${S}`.toUpperCase(), b: `PM-TB-${S}`.toUpperCase(), other: `PM-TO-${S}`.toUpperCase() };
const ids = { client: randomUUID(), client2: randomUUID(), a: randomUUID(), b: randomUUID(), other: randomUUID(), inv: randomUUID(), otherInv: randomUUID(), farmInv: randomUUID() };
let db: pg.Client;
const put = (c: string, data: { id: string } & Record<string, unknown>) => db.query(`insert into documents (collection, id, data) values ($1, $2, $3)`, [c, data.id, JSON.stringify(data)]);
const hash = () => {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64url")}$${scryptSync(PW, salt, 64).toString("base64url")}`;
};
const PDF = Buffer.from("%PDF-1.4\n% test telecomanda\n%%EOF\n");
async function doc(id: string, extra: Record<string, unknown>) {
  const fileId = randomUUID();
  await put("files", { id: fileId, name: "act.pdf", mime: "application/pdf", size: PDF.length, sha256: "", data: PDF.toString("base64"), uploadedAt: new Date().toISOString(), uploadedBy: "test" });
  await put("documents", { id, farmSlug: farm, title: "Act test", date: "2026-11-20", fileId, fileName: "act.pdf", mime: "application/pdf", size: PDF.length, sha256: "", uploadedAt: new Date().toISOString(), uploadedBy: "test", ...extra });
}

test.beforeAll(async ({ browser }) => {
  await (await (await browser.newContext()).newPage()).goto("/precomanda");
  db = new pg.Client({ connectionString: url });
  await db.connect();
  await put("farms", { id: farm, slug: farm, name: `Gospodăria TC ${S}`, owner: "Ion Test", village: "Vatra", county: "Suceava", commune: "Vatra", since: 2026, capacityPerLot: 300, shortDescription: "Pui crescuți pe iarbă.", description: "", practices: [], photos: [], veterinaryRegistration: "RO-SV-TEST", active: true });
  await put("lots", { id: lot, code: lot, farmSlug: farm, breed: "test", startDate: "2026-11-01", growthDays: 60, totalBirds: 120, reservedBirds: 0, feed: "f", processor: "p", pens: 3, createdAt: new Date().toISOString() });
  for (const [id, username] of [[ids.client, `tc${S}`], [ids.client2, `tc2${S}`]]) {
    await put("users", { id, email: `${username}@test.ro`, username, name: username, phone: "0700 000 333", role: "client", status: "activ", sessionVersion: 1, passwordHash: hash(), createdAt: new Date().toISOString() });
  }
  const order = (id: string, number: string, owner: string, birds: number, createdAt: string, lotCode: string | null) =>
    put("preorders", { id, number, createdAt, status: lotCode ? "alocata-lot" : "confirmata", customer: { name: "Client Test", phone: "0700 000 444", email: "" }, birds, lotCode, zoneId: "suceava", address: "x", notes: "", estimate: { birds, avgWeightKg: 4.8, pricePerKg: 36, estimatedKg: birds * 4.8, productValue: 1000, deliveryFee: 0, total: 1000 }, marketingConsent: false, trackingToken: randomBytes(24).toString("base64url"), customerUserId: owner });
  // Comanda altui client ocupă primii 30 de pui din țarcul 1; comanda A (30 de pui) ajunge în țarcurile 1 și 2.
  await order(ids.other, nr.other, ids.client2, 30, "2026-10-01T08:00:00Z", lot);
  await order(ids.a, nr.a, ids.client, 30, "2026-10-02T08:00:00Z", lot);
  await order(ids.b, nr.b, ids.client, 12, "2026-11-25T08:00:00Z", null);
  await put("growth-log", { id: randomUUID(), lotCode: lot, farmSlug: farm, pen: 2, type: "mutare", date: "2026-11-28", at: "2026-11-28T09:00:00Z", note: `Mutat pe iarbă nouă ${S}`, by: "test" });
  await put("growth-log", { id: randomUUID(), lotCode: lot, farmSlug: farm, pen: 3, type: "altele", date: "2026-11-29", at: "2026-11-29T09:00:00Z", note: `Nota țarcului 3 ${S}`, by: "test" });
  // Factura de avans a celuilalt client și o factură internă a gospodăriei: clientul nostru nu le vede.
  await doc(ids.otherInv, { category: "factura", invoiceKind: "avans", preorderId: ids.other, number: "OTHER-1" });
  await doc(ids.farmInv, { category: "factura", number: "FURAJ-1" });
});
test.afterAll(async () => db?.end());

async function login(browser: Browser, username: string, viewport = { width: 390, height: 844 }) {
  const page = await (await browser.newContext({ viewport })).newPage();
  await page.goto("/cont/autentificare");
  await page.fill("input[name=email]", username);
  await page.fill("input[name=password]", PW);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/cont\/client/);
  return page;
}

test("mobil: Comanda mea, factura neemisă, două țarcuri, schimbarea comenzii", async ({ browser }) => {
  const page = await login(browser, `tc${S}`);
  // Intrarea: cea mai nouă comandă activă (B, nealocată).
  await page.goto("/cont/client");
  await expect(page.locator(`[data-comanda="${nr.b}"]`)).toBeVisible();
  await expect(page.getByRole("navigation").getByRole("link", { name: "Creștere" }).first()).toBeVisible();
  await expect(page.getByText(/MASTER|VAMA|Machetă|PUII MEI · Administrator/)).toHaveCount(0);
  await page.goto("/cont/client/crestere");
  await expect(page.locator("[data-pen-empty]")).toHaveText("Țarcul va apărea după alocare.");
  await page.screenshot({ path: "test-results/client-mobil-nealocata.png", fullPage: true });

  // Schimbarea comenzii reîncarcă proiecțiile (A: alocată în două țarcuri).
  await page.getByLabel("Alege comanda").selectOption(nr.a);
  await page.waitForURL(/\/cont\/client\/crestere$/);
  await expect(page.locator("[data-pen]")).toHaveCount(2);
  await expect(page.locator('[data-pen="1"]')).toContainText("10 pui ai tăi");
  await expect(page.locator('[data-pen="2"]')).toContainText("20 pui ai tăi");
  await expect(page.locator('[data-pen="2"]')).toContainText(`Mutat pe iarbă nouă ${S}`);
  await page.screenshot({ path: "test-results/client-mobil-tarcuri.png", fullPage: true });

  // Comanda A: factura de avans încă neemisă; facturile altora nu apar.
  await page.goto("/cont/client");
  await expect(page.locator(`[data-comanda="${nr.a}"]`)).toBeVisible();
  await expect(page.locator("[data-invoice]")).toHaveAttribute("data-invoice", "neemisa");
  await expect(page.getByText("OTHER-1")).toHaveCount(0);
  await expect(page.getByText("FURAJ-1")).toHaveCount(0);
  await page.screenshot({ path: "test-results/client-mobil-comanda.png", fullPage: true });

  // Țarcul 2: jurnalul; de aici gospodăria, cu contextul comenzii.
  await page.locator("[data-go-growth]").click();
  await page.locator('[data-pen="2"]').click();
  await expect(page.locator("[data-pen-journal]")).toContainText(`Mutat pe iarbă nouă ${S}`);
  await expect(page.locator("[data-pen-journal]")).not.toContainText(`Nota țarcului 3 ${S}`);
  await page.locator("[data-farm-link]").click();
  await expect(page.locator(`[data-client-farm="${farm}"]`)).toContainText("RO-SV-TEST");
  await expect(page.getByRole("link", { name: `‹ Comanda ${nr.a}` })).toBeVisible();
});

test("factura de avans emisă apare; documentele altora și țarcurile străine sunt refuzate (VAMA)", async ({ browser }) => {
  await doc(ids.inv, { category: "factura", invoiceKind: "avans", preorderId: ids.a, number: "AV-77" });
  const page = await login(browser, `tc${S}`);
  await page.goto(`/cont/client?c=${nr.a}`);
  await expect(page.locator("[data-invoice]")).toHaveAttribute("data-invoice", "emisa");
  await expect(page.locator("[data-invoice]")).toContainText("AV-77");
  // Descărcare directă: actul propriu se deschide, al altuia → 401.
  expect((await page.request.get(`/fisiere/${ids.inv}`)).status()).toBe(200);
  expect((await page.request.get(`/fisiere/${ids.otherInv}`)).status()).toBe(401);
  expect((await page.request.get(`/fisiere/${ids.farmInv}`)).status()).toBe(401);
  // Țarcul 3 nu e al comenzii A; nici gospodăria altei comenzi.
  expect((await page.request.get(`/cont/client/crestere/tarc/${lot}/3`)).status()).toBe(404);
  expect((await page.request.get(`/cont/client/crestere/gospodarie/gospodaria-strainului`)).status()).toBe(404);
  // Celălalt client vede același jurnal al țarcului 1, dar nu și factura comenzii A.
  const other = await login(browser, `tc2${S}`);
  expect((await other.request.get(`/cont/client/crestere/tarc/${lot}/1`)).status()).toBe(200);
  expect((await other.request.get(`/fisiere/${ids.inv}`)).status()).toBe(401);
  // Comanda altcuiva în ?c= se ignoră.
  await other.goto(`/cont/client?c=${nr.a}`);
  await expect(other.locator(`[data-comanda="${nr.other}"]`)).toBeVisible();
});

test("PC: comanda și documentele în stânga, țarcurile în dreapta", async ({ browser }) => {
  const page = await login(browser, `tc${S}`, { width: 1366, height: 900 });
  await page.goto(`/cont/client?c=${nr.a}`);
  const left = (await page.locator(`[data-comanda="${nr.a}"]`).boundingBox())!;
  const right = (await page.locator("[data-pen-cards]").boundingBox())!;
  expect(right.x).toBeGreaterThan(left.x + left.width - 1);
  await page.screenshot({ path: "test-results/client-pc.png", fullPage: true });
});
