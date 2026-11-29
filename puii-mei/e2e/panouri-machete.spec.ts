import { expect, test, type Browser } from "@playwright/test";

/** Panourile reale redesenate după machete (05 manager, 06 gospodar, 09 investitor) + Project Control. */
async function admin(browser: Browser) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

test("admin: legătura spre MASTER; gospodar: acțiuni rapide reale; manager și investitor: indicatori", async ({ browser }) => {
  const a = await admin(browser);
  await expect(a.locator("[data-master-link]")).toHaveAttribute("href", "/master");
  await a.goto("/cont/gospodar");
  const qa = a.locator("[data-quick-actions] a");
  if (await qa.count()) {
    await expect(qa.filter({ hasText: "Jurnal" }).first()).toHaveAttribute("href", /\/cont\/gospodar\/jurnal/);
    await expect(qa.filter({ hasText: "Documente" })).toHaveAttribute("href", /\/cont\/gospodar\/documente/);
  }
  await a.goto("/cont/manager");
  await expect(a.locator("[data-remote-header]")).toContainText("Astăzi");
  await expect(a.locator("[data-kpi-tiles] > div")).toHaveCount(4);
  await expect(a.locator("[data-priority-tasks]")).toBeVisible();
  await a.goto("/cont/investitor");
  await expect(a.locator("[data-kpi-tiles] > div")).toHaveCount(4);
  await expect(a.locator("[data-remote-header]")).toContainText("Portofoliu");
});

test("Project Control: porți L01–L08, teste neexecutate, fără „validat”", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/control");
  await expect(a.locator("[data-gates] tr")).toHaveCount(8);
  await expect(a.locator("[data-gates] [data-status=validat]")).toHaveCount(0);
  await expect(a.locator("[aria-label='Testare T001–T014'] [data-status=nedefinit]")).toHaveCount(14);
  await a.goto("/master/simulare");
  await expect(a.locator("[data-master-page=SIMULARE]")).toContainText("în pregătire");
});
