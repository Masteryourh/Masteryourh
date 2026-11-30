import { expect, test, type Browser } from "@playwright/test";

/** Documentation Center în MASTER și „Ajutor” pe fiecare cont (manualul profilului, D05). */
async function admin(browser: Browser) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

test("Documentation Center: index, dosare D01–D17, manual și dicționar as-built", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/docs");
  await expect(a.locator("[data-doc]")).toContainText("Documentation Center");
  await expect(a.locator("nav[aria-label=Dosare]")).toContainText("D17 Changelog Decisions");
  await a.goto("/master/docs/D05_User_Manuals/M04_Gospodar.md");
  await expect(a.locator("[data-doc] h2").first()).toBeVisible();
  await a.goto("/master/docs/D09_Database_Documentation/AS_BUILT_Dictionar_DB.md");
  await expect(a.locator("[data-doc]")).toContainText("productie.lots");
  expect((await a.request.get("/master/docs/..%2F..%2Fpackage.json")).status()).toBe(404);
});

test("Ajutor: manualul profilului în fiecare spațiu; curierul fără cont", async ({ browser }) => {
  const a = await admin(browser);
  for (const [path, text] of [["/cont/gospodar/ajutor", "Gospodar"], ["/cont/manager/ajutor", "Manager local"], ["/cont/investitor/ajutor", "Investitor"], ["/cont/client/ajutor", "Client"]]) {
    await a.goto(path);
    await expect(a.locator("[data-role-help] [data-doc]")).toContainText(text);
  }
  const c = await (await browser.newContext()).newPage();
  await c.goto("/livrare/ajutor");
  await expect(c.locator("[data-doc]")).toContainText("Curier");
});
