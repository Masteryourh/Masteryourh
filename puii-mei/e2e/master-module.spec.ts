import { expect, test, type Browser } from "@playwright/test";

/** MASTER: paginile „Home” ale modulelor M03–M16 (machetele #131) și Interface Builder, pe date demo. */
async function admin(browser: Browser, viewport = { width: 1440, height: 900 }) {
  const page = await (await browser.newContext({ viewport })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

const HOMES: [string, string][] = [
  ["m03/ml01", "M03"], ["m04/g01", "M04"], ["m05/c01", "M05"], ["m06/cu01", "M06"], ["m07/i01", "M07"], ["m08/as01", "M08"], ["m09/ap01", "M09"],
  ["m10/ct01", "M10"], ["m11/q01", "M11"], ["m12/ai01", "M12"], ["m13/r01", "M13"], ["m14/cc01", "M14"], ["m15/mk01", "M15"], ["m16/j01", "M16"],
];

test("toate cele 14 pagini Home se deschid, cu DATE DEMO și fără erori în consolă", async ({ browser }) => {
  const a = await admin(browser);
  const errors: string[] = [];
  a.on("pageerror", (e) => errors.push(e.message));
  for (const [path, mod] of HOMES) {
    await a.goto(`/master/${path}`);
    await expect(a.locator(`[data-module-home=${mod}]`)).toBeVisible();
    await expect(a.locator(`[data-module-home=${mod}] [data-demo-badge]`).first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("sarcini: „Făcut” scade numărul; la asistent cere toate punctele bifate", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m03/ml01");
  await expect(a.locator("[data-tasks-left]")).toHaveText("3 rămase");
  await a.getByRole("button", { name: "Făcut: Verificare gospodărie G-012" }).click();
  await expect(a.locator("[data-tasks-left]")).toHaveText("2 rămase");
  await a.goto("/master/m08/as01");
  const done = a.getByRole("button", { name: "Făcut: Cântărire" });
  await expect(done).toBeDisabled();
  for (const ch of ["Echipament pregătit", "Cantități verificate", "Cântărire finalizată"]) await a.getByLabel(ch).check();
  await expect(done).toBeEnabled();
});

test("curier, agenți AI, customer care: acțiuni locale funcționale", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/m06/cu01");
  await expect(a.locator("[data-next-stop]")).toHaveText("Preluare G-012");
  await a.getByRole("button", { name: "Confirmă preluarea" }).click();
  await expect(a.locator("[data-next-stop]")).toHaveText("Livrare G-013");
  await a.goto("/master/m12/ai01");
  await a.locator("[data-queue-item=q1]").getByRole("button", { name: "Aprobă" }).click();
  await expect(a.locator("[data-queue-item=q1]")).toContainText("aprobat");
  await a.goto("/master/m14/cc01");
  await a.getByLabel("Răspuns către client").fill("Revenim azi cu data livrării.");
  await a.getByRole("button", { name: "Răspunde" }).click();
  await expect(a.locator("[data-chat]")).toContainText("Revenim azi cu data livrării.");
});

test("Interface Builder: adaugă, validează priza, anulează, ciorna rămâne după reîncărcare", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/builder");
  const placed = a.locator("[data-builder-canvas] [data-placed]");
  await expect(placed).toHaveCount(2);
  await a.getByRole("button", { name: "Adaugă Tabel" }).click();
  await expect(placed).toHaveCount(3);
  await expect(a.locator("[data-builder-validation]")).toContainText("Valid");
  await a.getByLabel("Domeniu").selectOption("public");
  await expect(a.locator("[data-builder-validation]")).toContainText("domeniul public");
  await a.getByRole("button", { name: "Anulează" }).click();
  await expect(a.locator("[data-builder-validation]")).toContainText("Valid");
  await expect(a.getByRole("button", { name: "Publică după validare" })).toBeDisabled();
  await a.getByRole("button", { name: "Salvează ciorna" }).click();
  await a.reload();
  await expect(placed).toHaveCount(3);
  await expect(a.locator("[data-builder-status]")).toContainText("ciornă încărcată");
  await a.screenshot({ path: "test-results/master-builder.png", fullPage: true });
});

test("capturi: module desktop și mobil, fără depășire orizontală pe telefon", async ({ browser }) => {
  const a = await admin(browser);
  for (const [path, mod] of HOMES) {
    await a.goto(`/master/${path}`);
    await expect(a.locator(`[data-module-home=${mod}]`)).toBeVisible();
    await a.screenshot({ path: `test-results/master-${mod.toLowerCase()}.png`, fullPage: true });
  }
  const m = await admin(browser, { width: 390, height: 844 });
  for (const [path, mod] of HOMES) {
    await m.goto(`/master/${path}`);
    await expect(m.locator(`[data-module-home=${mod}]`)).toBeVisible();
    const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${mod} depășește pe orizontală`).toBeLessThanOrEqual(1);
  }
});
