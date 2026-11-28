import { expect, test, type Page } from "@playwright/test";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import pg from "pg";

/**
 * Izolarea simulării (P0, 28.11.2026, src/lib/sandbox.ts): o precomandă reală nu intră niciodată într-un lot din
 * „rădăcina temp”, iar o precomandă trimisă dintr-un cont demonstrativ intră doar în simulare și poartă `_temp`.
 */
const url = process.env.DATABASE_URL;
test.describe.configure({ mode: "serial" });
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

const TEMP = "simulare-2026-11";
const S = Date.now().toString(36);
const PW = "Parola-Demo-1";
let db: pg.Client;
let seq = 0;

const hash = () => {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64url")}$${scryptSync(PW, salt, 64).toString("base64url")}`;
};

/** Închide toate loturile, apoi adaugă unul deschis (din simulare dacă `temp`). */
async function openLot(temp: boolean, closeOthers = true) {
  const code = `XS-2099-${String(Date.now()).slice(-5)}${++seq}`;
  const start = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);
  const lot = {
    id: code, code, farmSlug: "gospodaria-hreniuc", breed: "test", startDate: start, growthDays: 60,
    totalBirds: 80, reservedBirds: 0, feed: "test", processor: "test", pens: 2, createdAt: new Date().toISOString(),
    ...(temp ? { _temp: TEMP } : {}),
  };
  if (closeOthers) await db.query(`update documents set data = data || '{"closed": true}' where collection = 'lots'`);
  await db.query(`insert into documents (collection, id, data) values ('lots', $1, $2)`, [code, JSON.stringify(lot)]);
  return code;
}

async function submit(page: Page) {
  const i = ++seq;
  await page.goto("/precomanda?pui=10");
  await page.selectOption("#zoneId", "ridicare-personala");
  await page.fill("#name", `Client Izolare ${S}-${i}`);
  await page.fill("#phone", `0733 ${String(100000 + i).slice(-6)}`);
  await page.fill("#email", `izolare${S}${i}@test.ro`);
  await page.check("#termsConsent");
  await page.locator("input[type=number]").first().fill("10");
  await page.click("button[type=submit]");
  await expect(page.getByText("Mulțumim").first()).toBeVisible({ timeout: 90_000 });
  const number = (await page.locator("body").innerText()).match(/PM\d{4}-[A-Z0-9]{5}/)?.[0] ?? "";
  const row = await db.query<{ lot: string | null; temp: string | null }>(
    `select data->>'lotCode' as lot, data->>'_temp' as temp from documents where collection = 'preorders' and data->>'number' = $1`,
    [number],
  );
  return row.rows[0];
}

test.beforeAll(async ({ browser }) => {
  await (await (await browser.newContext()).newPage()).goto("/precomanda");
  db = new pg.Client({ connectionString: url });
  await db.connect();
});
test.afterAll(async () => db?.end());

test("precomanda unui vizitator nu intră în lotul din simulare", async ({ browser }) => {
  await openLot(true);
  const r = await submit(await (await browser.newContext()).newPage());
  expect(r.lot).toBeNull();
  expect(r.temp).toBeNull();
});

test("cu un lot real deschis, vizitatorul ajunge în lotul real, nu în simulare", async ({ browser }) => {
  const demo = await openLot(true);
  const real = await openLot(false, false);
  const r = await submit(await (await browser.newContext()).newPage());
  expect(r.lot).toBe(real);
  expect(r.lot).not.toBe(demo);
});

test("precomanda din contul demonstrativ intră doar în simulare și poartă _temp", async ({ browser }) => {
  const demo = await openLot(true);
  await openLot(false, false);
  const username = `demo${S}`;
  const id = randomUUID();
  await db.query(`insert into documents (collection, id, data) values ('users', $1, $2)`, [
    id,
    JSON.stringify({ id, email: `${username}@demo.puiimei.ro`, username, name: username, phone: "0700 000 333", role: "client", status: "activ", sessionVersion: 1, passwordHash: hash(), demo: true, _temp: TEMP, createdAt: new Date().toISOString() }),
  ]);
  const page = await (await browser.newContext()).newPage();
  await page.goto("/cont/autentificare");
  await page.fill("input[name=email]", username);
  await page.fill("input[name=password]", PW);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/cont\/client/);
  const r = await submit(page);
  expect(r.temp).toBe(TEMP);
  expect(r.lot).toBe(demo);
});

test("managerul demo nu vede gospodăria reală din aceeași comună", async ({ browser }) => {
  const commune = `ComunaSim${S}`;
  const farm = (slug: string, temp: boolean) =>
    db.query(`insert into documents (collection, id, data) values ('farms', $1, $2)`, [
      slug,
      JSON.stringify({ id: slug, slug, name: `Gospodăria ${slug}`, owner: "Test", village: commune, county: "Suceava", commune, since: 2026, capacityPerLot: 300, shortDescription: "", description: "", practices: [], photos: [], veterinaryRegistration: "x", active: true, ...(temp ? { _temp: TEMP } : {}) }),
    ]);
  await farm(`sim-demo-${S}`, true);
  await farm(`sim-reala-${S}`, false);
  const username = `mgrdemo${S}`;
  const id = randomUUID();
  await db.query(`insert into documents (collection, id, data) values ('users', $1, $2)`, [
    id,
    JSON.stringify({ id, email: `${username}@demo.puiimei.ro`, username, name: username, phone: "0700 000 444", role: "manager-local", communes: [commune], status: "activ", sessionVersion: 1, passwordHash: hash(), demo: true, _temp: TEMP, createdAt: new Date().toISOString() }),
  ]);
  const page = await (await browser.newContext()).newPage();
  await page.goto("/cont/autentificare");
  await page.fill("input[name=email]", username);
  await page.fill("input[name=password]", PW);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/cont\/manager/);
  await expect(page.getByText(`Gospodăria sim-demo-${S}`).first()).toBeVisible();
  await expect(page.getByText(`Gospodăria sim-reala-${S}`)).toHaveCount(0);
});
