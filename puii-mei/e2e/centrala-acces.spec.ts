import { expect, test, type Browser } from "@playwright/test";

/**
 * Admin › Setări › Acces (centrala telefonică, fondator 29.11.2026), pasul 1: harta as-built doar citire și prototipul
 * cu date sintetice. Prototipul respectă lacătele și nu schimbă accesul nimănui.
 */
async function admin(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

test("harta as-built: mufele existente, lacătele, fără butoane", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/admin/setari/acces");
  const board = a.locator("[data-centrala=as-built]");
  await expect(board.locator("[data-mufa='lot.overview/gospodar']")).toBeVisible();
  await expect(board.locator("[data-mufa='money.account/manager-local']")).toHaveCount(0);
  await expect(board.locator("button")).toHaveCount(0);
});

test("prototip: lacătul refuză mufa, o mufă permisă apare ca widget, „Revino” anulează", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/admin/setari/acces");
  const proto = a.locator("[data-centrala=prototip]");
  // 🔒 contul Producător Local nu ajunge la managerul local.
  await proto.getByRole("button", { name: "Contul Producător Local, Manager local" }).click();
  await a.getByRole("button", { name: "Bagă mufa" }).click();
  await expect(a.locator("[data-refuz]")).toContainText("zona financiară");
  // Mufă permisă: îngrijirea de azi, la client, doar citire.
  await proto.getByRole("button", { name: "Îngrijirea de azi (pași bifați), Client" }).click();
  await a.getByRole("button", { name: "Bagă mufa" }).click();
  await a.getByLabel("Vezi panoul ca").selectOption("client");
  await expect(a.locator("[data-panou=client] [data-widget='care.today']")).toBeVisible();
  await a.getByRole("button", { name: "Revino la as-built" }).click();
  await expect(a.locator("[data-panou=client] [data-widget='care.today']")).toHaveCount(0);
  // Harta as-built a rămas neschimbată (prototipul nu salvează nimic).
  await a.reload();
  await expect(a.locator("[data-centrala=as-built] [data-mufa='care.today/client']")).toHaveCount(0);
});

test("pagina e doar pentru admin", async ({ page }) => {
  await page.goto("/admin/setari/acces");
  await expect(page).toHaveURL(/autentificare/);
});
