import { expect, test, type Browser } from "@playwright/test";

/** E01–E10 (motorul economic, piața de finanțare) și Simulation Center (T01–T05), pe date demo. */
async function admin(browser: Browser) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

test("Financial Balance Engine: referința dă 4.757,96 lei disponibil; scenariul economic schimbă calculul", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m02/a07");
  await expect(a.locator("[data-balance-gross]")).toHaveText("11.988,00 lei");
  await expect(a.locator("[data-balance-available]")).toHaveText("4.757,96 lei");
  await a.locator("[data-scenario=economic]").click();
  await expect(a.locator("[data-balance-available]")).not.toHaveText("4.757,96 lei");
  await expect(a.locator("[data-break-even]")).toContainText("2.000 kg/lună");
});

test("Piața de finanțare: suprafinanțarea e refuzată; la 100% gospodăria se delistează", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m07/i01");
  const g = a.locator("[data-funding='G-021 Vama']");
  await g.locator("input").fill("7000");
  await g.getByRole("button", { name: "Simulează contribuția" }).click();
  await expect(a.locator("[data-funding-msg]")).toContainText("suprafinanțare refuzată");
  await g.locator("input").fill("6000");
  await g.getByRole("button", { name: "Simulează contribuția" }).click();
  await expect(a.locator("[data-funding-msg]")).toContainText("delistat");
  await expect(a.locator("[data-funding='G-021 Vama']")).toHaveCount(0);
  await expect(a.locator("[data-funding-done]")).toContainText("G-021 Vama");
});

test("Simulation Center: ceas virtual, circuitul complet, T012 blocat, excepții trecute, reset doar cu confirmare", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/simulare");
  await expect(a.locator("[data-sim-test=T011]")).toHaveAttribute("data-sim-status", "neexecutat");
  await a.getByRole("button", { name: "+7 zile" }).click();
  await expect(a.locator("[data-sim-day]")).toHaveText("Ziua 7");
  await a.getByRole("button", { name: "Salt la decont" }).click();
  for (const id of ["T001", "T002", "T005", "T009", "T011", "T013", "T014"]) await expect(a.locator(`[data-sim-test=${id}]`)).toHaveAttribute("data-sim-status", "trecut");
  await expect(a.locator("[data-sim-test=T012]")).toHaveAttribute("data-sim-status", "blocat");
  await expect(a.locator("[data-sim-reconciliation]")).toContainText("0 bani");
  await a.getByRole("button", { name: "Rulează excepțiile (T04)" }).click();
  await expect(a.locator("[data-sim-results='Excepții T04'] [data-sim-status=eșuat]")).toHaveCount(0);
  await a.getByRole("button", { name: "Resetează demo" }).click();
  await expect(a.locator("[data-sim-day]")).not.toHaveText("Ziua 0");
  await a.getByRole("button", { name: "Confirmă resetarea (doar DEMO)" }).click();
  await expect(a.locator("[data-sim-day]")).toHaveText("Ziua 0");
});
