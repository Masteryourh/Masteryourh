import { expect, test, type Browser } from "@playwright/test";
import { PAGES } from "../src/lib/ica/vama/pages";

/** MASTER: toate cele 150 de pagini au design unitar și sunt populate (date + documente demo); comutator PC/Telefon; machete. */
async function admin(browser: Browser, viewport = { width: 1440, height: 900 }) {
  const page = await (await browser.newContext({ viewport })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

const href = (p: (typeof PAGES)[number]) => (p.id === "A01" ? "/master" : `/master/${p.module.toLowerCase()}/${p.id.toLowerCase()}`);

test("toate paginile se deschid, cu DATE DEMO și conținut, fără erori", async ({ browser }) => {
  test.setTimeout(300_000);
  const a = await admin(browser);
  const errors: string[] = [];
  a.on("pageerror", (e) => errors.push(`${a.url()}: ${e.message}`));
  for (const p of PAGES) {
    const res = await a.goto(href(p));
    expect(res?.status(), p.id).toBeLessThan(400);
    await expect(a.locator("[data-demo-badge]").first(), p.id).toBeVisible();
    expect(await a.locator("main [data-widget], main [data-kpi], main [data-master-map], main [data-vama-board]").count(), `${p.id} gol`).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});

test("telefon (390 px): nicio pagină nu depășește pe orizontală", async ({ browser }) => {
  test.setTimeout(300_000);
  const m = await admin(browser, { width: 390, height: 844 });
  const bad: string[] = [];
  for (const p of PAGES) {
    await m.goto(href(p));
    await m.locator("[data-demo-badge]").first().waitFor();
    const over = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) bad.push(`${p.id} (+${over}px)`);
  }
  expect(bad).toEqual([]);
});

test("subpagină cu documente demo: actul se deschide", async ({ browser }) => {
  const a = await admin(browser);
  const withDocs = PAGES.find((p) => p.mufe.some((m) => m.socket.startsWith("V13")) && !["A01", "A07", "A19"].includes(p.id) && p.id !== "J01")!;
  await a.goto(href(withDocs));
  const link = a.locator("[data-doc-link]").first();
  await expect(link).toBeVisible();
  const res = await a.request.get((await link.getAttribute("href"))!);
  expect(res.status()).toBe(200);
});

test("comutator PC / Telefon: pagina mobilă pe PC, apoi în ramă; alegerea se păstrează", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m04/g01");
  await expect(a.locator("[data-phone=pc]")).toBeVisible();
  await expect(a.locator("[data-device-frame]")).toHaveCount(0);
  await a.locator("[data-device=telefon]").click();
  await expect(a.locator("[data-device-frame]")).toBeVisible();
  await expect(a.locator("[data-phone=telefon]")).toBeVisible();
  await a.goto("/master/m07/i01");
  await expect(a.locator("[data-device-frame]")).toBeVisible();
  await a.locator("[data-device=pc]").click();
  await expect(a.locator("[data-device-frame]")).toHaveCount(0);
});

test("macheta de referință se deschide pe fiecare modul", async ({ browser }) => {
  const a = await admin(browser);
  for (const path of ["/master", "/master/m09/ap01", "/master/m11/q02", "/master/audit", "/master/builder"]) {
    await a.goto(path);
    await a.locator("[data-show-ref]").click();
    const img = a.locator("[data-ref-dialog] img");
    await expect(img).toBeVisible();
    expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(100);
    await a.getByRole("button", { name: "Închide" }).click();
  }
});

test("Audit General: filtre, detalii, flux corelat, doar citire", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/audit");
  const rows = a.locator("[data-audit-table] tbody tr");
  await expect(rows).toHaveCount(10);
  await a.getByRole("button", { name: "Financiar", exact: true }).click();
  expect(await rows.count()).toBeLessThan(10);
  await rows.first().click();
  await expect(a.getByText("Responsabil financiar").first()).toBeVisible();
  await expect(a.getByRole("button", { name: "Export autorizat" })).toBeDisabled();
});

test("panourile reale pornesc în tema MASTER întunecată", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/admin");
  await expect(a.locator("html")).toHaveAttribute("data-theme", "dark");
  await a.screenshot({ path: "test-results/panou-admin-master.png" });
});
