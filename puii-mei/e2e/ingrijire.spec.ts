import { expect, test, type Browser } from "@playwright/test";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import pg from "pg";

/**
 * Sarcinile zilnice de îngrijire (mandat #62 7244222987): gospodarul bifează „Făcut”, observația e opțională și o vede
 * managerul local; confirmarea e unică pe lot / zi / pas; alt gospodar nu poate confirma pe lotul altcuiva.
 */
const url = process.env.DATABASE_URL;
test.describe.configure({ mode: "serial" });
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

const S = Date.now().toString(36);
const PW = "Parola-Ingrijire-1";
const commune = `ComunaIngr${S}`;
const farmA = `ingr-a-${S}`;
const farmB = `ingr-b-${S}`;
const lotA = `IN${S.toUpperCase()}-01`;
const lotVara = `IN${S.toUpperCase()}-VARA`;
const lotIarna = `IN${S.toUpperCase()}-IARNA`;
const farmIarna = `ingr-iarna-${S}`;
let db: pg.Client;

const hash = () => {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64url")}$${scryptSync(PW, salt, 64).toString("base64url")}`;
};
const put = (c: string, data: { id: string } & Record<string, unknown>) =>
  db.query(`insert into documents (collection, id, data) values ($1, $2, $3)`, [c, data.id, JSON.stringify(data)]);

test.beforeAll(async ({ browser }) => {
  await (await (await browser.newContext()).newPage()).goto("/precomanda");
  db = new pg.Client({ connectionString: url });
  await db.connect();
  for (const slug of [farmA, farmB, farmIarna]) {
    await put("farms", { id: slug, slug, name: `Gospodăria ${slug}`, owner: "Test", village: commune, county: "Suceava", commune, since: 2026, capacityPerLot: 300, shortDescription: "", description: "", practices: [], photos: [], veterinaryRegistration: "x", active: true });
  }
  // Lot în creștere, ziua 3 (în adăpost).
  const start = new Date(Date.now() - 3 * 86400_000).toISOString().slice(0, 10);
  await put("lots", { id: lotA, code: lotA, farmSlug: farmA, breed: "test", startDate: start, growthDays: 60, season: "vara", totalBirds: 40, reservedBirds: 0, feed: "test", processor: "test", pens: 1, createdAt: new Date().toISOString() });
  const older = new Date(Date.now() - 24 * 86400_000).toISOString().slice(0, 10);
  for (const [code, farmSlug, season] of [[lotVara, farmA, "vara"], [lotIarna, farmIarna, "iarna"]]) {
    const at = new Date().toISOString();
    await put("lots", { id: code, code, farmSlug, season, breed: "test", startDate: older, growthDays: 70, totalBirds: 80, reservedBirds: 0, feed: "test", processor: "test", pens: 2, penStarts: [1, 2].map((n) => ({ n, date: older, at, by: "test" })), createdAt: at });
  }
  const user = (username: string, role: string, extra: Record<string, unknown>) =>
    put("users", { id: randomUUID(), email: `${username}@test.ro`, username, name: username, phone: "0700 000 555", role, status: "activ", sessionVersion: 1, passwordHash: hash(), createdAt: new Date().toISOString(), ...extra });
  await user(`gospa${S}`, "gospodar", { farmSlug: farmA });
  await user(`gospb${S}`, "gospodar", { farmSlug: farmB });
  await user(`gospiarna${S}`, "gospodar", { farmSlug: farmIarna });
  await user(`mgri${S}`, "manager-local", { communes: [commune] });
});
test.afterAll(async () => db?.end());

async function login(browser: Browser, username: string, mobile = false) {
  const page = await (await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, permissions: ["geolocation"], geolocation: { latitude: 47.65, longitude: 26.25 } } : {})).newPage();
  await page.goto("/cont/autentificare");
  await page.fill("input[name=email]", username);
  await page.fill("input[name=password]", PW);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/cont/autentificare"));
  return page;
}

test("gospodarul vede pașii zilei și bifează „Făcut”, cu observație opțională", async ({ browser }) => {
  const page = await login(browser, `gospa${S}`);
  await page.goto("/cont/gospodar");
  const lot = page.locator(`[data-care-lot="${lotA}"]`);
  await expect(lot).toBeVisible();
  await expect(lot.locator("[data-care-task]")).toHaveCount(4);
  await expect(lot.locator("[data-care-progress]")).toHaveAttribute("data-care-progress", "0/4");

  // Fără observație.
  await lot.locator('[data-care-task="hrana-dimineata"] button[type=submit]').click();
  await expect(lot.locator('[data-care-task="hrana-dimineata"]')).toHaveAttribute("data-done", "1");

  // Cu observație.
  const stare = lot.locator('[data-care-task="stare"]');
  await stare.getByText("Am ceva de spus").click();
  await stare.locator("textarea[name=note]").fill(`Doi pui mai slabi ${S}`);
  await stare.locator("button[type=submit]").click();
  await expect(stare).toHaveAttribute("data-done", "1");
  await expect(stare).toContainText(`Doi pui mai slabi ${S}`);
  await expect(lot.locator("[data-care-progress]")).toHaveAttribute("data-care-progress", "2/4");

  const rows = await db.query(`select data from documents where collection = 'care-checks' and data->>'lotCode' = $1`, [lotA]);
  expect(rows.rows.length).toBe(2);
});

test("managerul local vede progresul și observația", async ({ browser }) => {
  const page = await login(browser, `mgri${S}`);
  await page.goto("/cont/manager");
  // Ecranul compact (ICA Mobile Remote): cifrele, fără textul observației.
  const row = page.locator(`[data-gospodarie="${farmA}"]`);
  await expect(row.locator(`[data-care-farm="${farmA}"]`).filter({ hasText: "2/4 făcute" })).toHaveCount(1);
  await expect(row.locator("[data-care-notes]")).toHaveAttribute("data-care-notes", "1");
  await expect(row).not.toContainText(`Doi pui mai slabi ${S}`);
  // AI-1: ieri nu s-a confirmat niciun pas pe lot → semnal urgent, cu legătură spre gospodărie.
  await expect(page.locator('[data-signal="urgent"]', { hasText: lotA })).toBeVisible();
  // Detaliul, la cerere: observația.
  await row.getByRole("link").click();
  await page.waitForURL(`**/cont/manager/gospodarii/${farmA}`);
  await expect(page.locator("[data-care-note]")).toContainText(`Doi pui mai slabi ${S}`);
});

test("detaliul unei gospodării din afara teritoriului: 404", async ({ browser }) => {
  await db.query(`insert into documents (collection, id, data) values ('farms', $1, $2)`, [
    `ingr-afara-${S}`,
    JSON.stringify({ id: `ingr-afara-${S}`, slug: `ingr-afara-${S}`, name: "Afară", owner: "Test", village: "Altundeva", county: "Suceava", commune: `Alta${S}`, since: 2026, capacityPerLot: 300, shortDescription: "", description: "", practices: [], photos: [], veterinaryRegistration: "x", active: true }),
  ]);
  const page = await login(browser, `mgri${S}`);
  const res = await page.goto(`/cont/manager/gospodarii/ingr-afara-${S}`);
  expect(res?.status()).toBe(404);
});

test("alt gospodar nu poate confirma pe lotul altcuiva", async ({ browser }) => {
  // Gospodarul B trimite formularul cu lotul lui A (ca un atacator care schimbă câmpul ascuns).
  const page = await login(browser, `gospb${S}`);
  await page.goto("/cont/gospodar");
  const before = (await db.query(`select count(*)::int as n from documents where collection = 'care-checks' and data->>'lotCode' = $1`, [lotA])).rows[0].n;
  // B nu are loturi, deci nu are niciun formular: îl construim din formularul lui A, trimis din sesiunea lui B.
  const a = await login(browser, `gospa${S}`);
  await a.goto("/cont/gospodar");
  const form = a.locator(`[data-care-lot="${lotA}"] [data-care-task="hrana-seara"] form`);
  await expect(form).toBeVisible();
  const cookiesB = await page.context().cookies();
  await a.context().clearCookies();
  await a.context().addCookies(cookiesB);
  await form.locator("button[type=submit]").click();
  await expect(a.locator(`[data-care-lot="${lotA}"] [data-care-task="hrana-seara"] [role=alert]`)).toContainText("Neautorizat");
  const after = (await db.query(`select count(*)::int as n from documents where collection = 'care-checks' and data->>'lotCode' = $1`, [lotA])).rows[0].n;
  expect(after).toBe(before);
});

test("mobil: vara fiecare țarc se confirmă separat și Managerul vede progresul", async ({ browser }) => {
  const page = await login(browser, `gospa${S}`, true);
  await page.goto("/cont/gospodar");
  const lot = page.locator(`[data-care-lot="${lotVara}"]`);
  const carePen = (n: number) => lot.locator(`[data-care-task="mutare"][data-care-pen="${n}"]`);
  await expect(carePen(1)).toHaveAttribute("data-done", "0");
  await expect(carePen(2)).toHaveAttribute("data-done", "0");
  await carePen(1).getByRole("link", { name: "Deschide jurnalul" }).click();
  const journal = page.locator(`[data-journal-lot="${lotVara}"]`);
  const pen = (n: number) => journal.locator(`[data-journal-pen="${n}"]`);
  await pen(1).getByRole("button", { name: "Am mutat țarcul" }).click();
  await expect(pen(1).getByRole("status")).toContainText("notată azi");
  await expect(pen(2).getByRole("button", { name: "Am mutat țarcul" })).toBeVisible();

  await page.goto("/cont/gospodar");
  await expect(carePen(1)).toHaveAttribute("data-done", "1");
  await expect(carePen(2)).toHaveAttribute("data-done", "0");
  const manager = await login(browser, `mgri${S}`, true);
  await manager.goto(`/cont/manager/gospodarii/${farmA}`);
  const managerLot = manager.locator(`[data-manager-care-lot="${lotVara}"]`);
  await expect(managerLot.locator('[data-manager-care-pen="1"]')).toContainText("Făcut");
  await expect(managerLot.locator('[data-manager-care-pen="2"]')).toContainText("În așteptare");
  await carePen(2).getByRole("link").click();
  await pen(2).getByRole("button", { name: "Am mutat țarcul" }).click();
  await expect(pen(2).getByRole("status")).toContainText("notată azi");
  await manager.reload();
  await expect(managerLot.locator('[data-manager-care-pen="2"]')).toContainText("Făcut");
});

test("mobil: iarna se notează așternutul pe țarc, fără mutare sau GPS", async ({ browser }) => {
  const page = await login(browser, `gospiarna${S}`, true);
  await page.goto("/cont/gospodar");
  const lot = page.locator(`[data-care-lot="${lotIarna}"]`);
  await expect(lot.locator('[data-care-task="mutare"]')).toHaveCount(0);
  await lot.locator('[data-care-task="asternut"][data-care-pen="1"]').getByRole("link").click();
  const journal = page.locator(`[data-journal-lot="${lotIarna}"]`);
  await expect(journal.getByText("Traseul țarcurilor pe pășune")).toHaveCount(0);
  await expect(journal.getByRole("button", { name: "Am mutat țarcul" })).toHaveCount(0);
  const pen = journal.locator('[data-journal-pen="1"]');
  await pen.getByRole("button", { name: "Am schimbat așternutul" }).click();
  await expect(pen.getByRole("status")).toContainText("notată azi");
  const row = (await db.query(`select data from documents where collection = 'growth-log' and data->>'lotCode' = $1`, [lotIarna])).rows[0].data;
  expect(row).toMatchObject({ type: "asternut", pen: 1 });
  expect(row.lat).toBeUndefined();
  expect(row.lng).toBeUndefined();
  const manager = await login(browser, `mgri${S}`, true);
  await manager.goto(`/cont/manager/gospodarii/${farmIarna}`);
  const managerLot = manager.locator(`[data-manager-care-lot="${lotIarna}"]`);
  await expect(managerLot.locator('[data-manager-care-pen="1"]')).toContainText("Făcut");
  await expect(managerLot.locator('[data-manager-care-pen="2"]')).toContainText("În așteptare");
});
