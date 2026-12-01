import { expect, test, type Browser } from "@playwright/test";

/** MASTER/A01 pe date demo (mandat #131): shell cu 16 module, hartă cu arce, straturi, filtre; doar admin. */
async function admin(browser: Browser, viewport = { width: 1440, height: 900 }) {
  const page = await (await browser.newContext({ viewport })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

test("vizitatorul neautentificat e trimis la autentificare", async ({ page }) => {
  await page.goto("/master");
  await expect(page).toHaveURL(/\/cont\/autentificare/);
});

test("admin: shell MASTER, 16 module, DATE DEMO, harta cu arce", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master");
  await expect(a.locator("[data-master-module-nav] [data-module-link]")).toHaveCount(16);
  await expect(a.locator("[data-master-breadcrumbs]")).toContainText("MASTER");
  await expect(a.locator("[data-demo-badge]")).toHaveText("DATE DEMO");
  await expect(a.getByText("PUII MEI").first()).toBeVisible();
  await expect(a.getByText("Administrator de gospodării").first()).toBeVisible();
  await expect.poll(() => a.locator("[data-master-map] [data-layer=arcuri]").count()).toBeGreaterThan(5);
  await expect(a.locator("[data-master-map] .leaflet-tile-pane")).toHaveCount(1);
  await a.screenshot({ path: "test-results/master-a01-desktop.png", fullPage: true });
});

test("stratul se ascunde; straturile fără sursă sunt dezactivate; filtrul de sezon reduce loturile", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master");
  const farms = a.locator("[data-master-map] [data-layer=gospodarii]");
  await expect.poll(() => farms.count()).toBeGreaterThan(0);
  await a.locator("[data-layer-toggle=gospodarii]").click();
  await expect(farms).toHaveCount(0);
  await expect(a.locator("[data-layer-toggle=curieri]")).toBeDisabled();
  const lots = a.locator("[data-master-map] [data-layer=loturi]");
  await expect.poll(() => lots.count()).toBeGreaterThan(0);
  const all = await lots.count();
  await a.getByLabel("Sezon").selectOption("vara");
  await expect.poll(() => lots.count()).toBeLessThan(all);
  await a.locator("[data-master-map] [data-layer=arcuri] text").first().click({ force: true });
  await expect(a.locator("[data-master-side]")).toContainText("Zile rămase");
  // Schema operațională rămâne disponibilă.
  await a.locator("[data-map-view=schema]").click();
  await expect.poll(() => a.locator("svg[data-master-map] [data-layer=arcuri]").count()).toBeGreaterThan(5);
  await a.locator("[data-master-map] [data-layer=arcuri] text").first().click({ force: true });
  await expect(a.locator("[data-master-side]")).toContainText("Zile rămase");
});

test("pagini de modul din registru și VAMA", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m02/a07");
  await expect(a.locator("[data-master-page=A07]")).toBeVisible();
  await expect(a.locator("[data-master-page-nav]")).toBeVisible();
  await a.goto("/master/vama");
  await expect(a.locator("[data-master-page=VAMA]")).toContainText("150");
});

test("bara paginilor modulului: fixă la derulare, toate paginile vizibile fără derulare; aceleași pagini ca ramură în stânga", async ({ browser }) => {
  const a = await admin(browser, { width: 1280, height: 800 });
  await a.goto("/master");
  const bar = a.locator("[data-master-page-nav]");
  const links = bar.locator("a");
  const n = await links.count();
  expect(n).toBeGreaterThan(5);
  // Fără derulare orizontală: conținutul încape în lățimea barei, iar fiecare legătură e în interiorul ei.
  expect(await bar.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  const box = (await bar.boundingBox())!;
  for (let i = 0; i < n; i++) {
    const b = (await links.nth(i).boundingBox())!;
    expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 1);
  }
  // Fixă: după derulare rămâne în partea de sus a ecranului.
  await a.mouse.wheel(0, 1500);
  await a.waitForTimeout(300);
  const after = (await bar.boundingBox())!;
  expect(after.y).toBeGreaterThanOrEqual(0);
  expect(after.y).toBeLessThan(200);
  // Ramura din stânga: aceleași pagini, sub modulul activ.
  await expect(a.locator("[data-master-page-tree] a")).toHaveCount(n);
  await expect(a.locator("[data-master-page-tree] a[aria-current=page]")).toHaveCount(1);
});

test("mobil: fără depășire orizontală, selector de modul", async ({ browser }) => {
  const a = await admin(browser, { width: 390, height: 844 });
  await a.goto("/master");
  await expect(a.getByLabel("Modul", { exact: true })).toBeVisible();
  // Antet compact: cel mult ~1/5 din ecran; taburile modulului pe un singur rând, derulat lateral.
  const top = (await a.locator("[data-master-page-nav]").boundingBox())!;
  expect(top.y + top.height).toBeLessThan(844 / 5);
  // Fără comutator PC/Telefon și fără ramă de telefon pe un telefon real.
  await expect(a.locator("[data-device=telefon]")).toHaveCount(0);
  // Meniul modulelor: foaie de jos, cu legenda stadiilor.
  await a.getByLabel("Modul", { exact: true }).click();
  await expect(a.locator("[data-master-sheet]")).toBeVisible();
  await expect(a.locator("[data-status-legend]")).toContainText("parțial");
  await a.locator("[data-master-sheet]").getByRole("link", { name: "Asistent operațional local" }).click();
  await a.waitForURL(/\/master\/m08\/as01/);
  await expect(a.locator("[data-device-frame]")).toHaveCount(0);
  await expect(a.locator("[data-phone=telefon]")).toBeVisible();
  // Sarcini: butonul spune ce lipsește, bifele sunt ținte mari.
  await expect(a.getByRole("button", { name: "Făcut: Cântărire" })).toHaveText("Bifează pașii (0 din 3)");
  expect((await a.getByLabel("Echipament pregătit").boundingBox())!.height).toBeGreaterThanOrEqual(24);
  await a.goto("/master");
  const overflow = await a.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await a.screenshot({ path: "test-results/master-a01-mobil.png", fullPage: true });
});

test("A07 Financiar: tarife lei/kg, decontări, filtru tranzacții", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m02/a07");
  await expect(a.locator("[data-master-page=A07] [data-demo-badge]")).toBeVisible();
  await expect(a.locator("[data-a07-unit]")).toContainText("3 lei/kg");
  await expect(a.locator("[data-a07-unit]")).toContainText("1 leu/kg");
  await expect(a.locator("[data-a07-unit]")).not.toContainText("%");
  await expect(a.locator("[data-a07-lots] tbody tr")).toHaveCount(10);
  const rows = a.locator("[data-a07-tx] tbody tr");
  const all = await rows.count();
  await a.getByLabel("Categorie").selectOption("rambursare");
  expect(await rows.count()).toBeLessThan(all);
  await a.screenshot({ path: "test-results/master-a07-desktop.png", fullPage: true });
});

test("A19 VAMA: cabluri din registru, ciorna nu se publică, operații incompatibile blocate", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m02/a19");
  await expect(a.locator("[data-vama-board] [data-cable]")).toHaveCount(5);
  await expect(a.locator("[data-vama-mode]")).toContainText("as-built");
  await a.getByLabel("Export registru precomenzi").click();
  await expect(a.locator("[data-vama-mode]")).toContainText("ciornă");
  await expect(a.getByRole("button", { name: "Publică versiunea" })).toBeDisabled();
  await expect(a.getByLabel("Descărcare registru precomenzi")).toBeDisabled();
  await a.getByRole("button", { name: "Revino la as-built" }).click();
  await expect(a.locator("[data-vama-mode]")).toContainText("as-built");
  await a.screenshot({ path: "test-results/master-a19-desktop.png", fullPage: true });
});
