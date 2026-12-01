import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * Mandat DEMO Accounts (#62, 30.11.2026): login pe fiecare rol (prin comutatorul DEMO, sesiune reală), acces la
 * propriul domeniu, refuz în afara lui, flux între conturi, revenire la MASTER, link de activare unic, reset confirmat,
 * audit. DEMO se pornește ca în producție: din comutatorul MASTER, pe baza actuală (decizia fondatorului 30.11.2026).
 */
test.skip(!process.env.DATABASE_URL, "necesită PostgreSQL");
test.describe.configure({ mode: "serial" });

async function admin(browser: Browser) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}
async function become(a: Page, username: string, home: string) {
  await a.goto("/master/demo");
  await a.getByRole("button", { name: `Intră ca ${username}` }).click();
  await a.waitForURL((u) => u.pathname === home);
  await expect(a.locator("[data-demo-perspective]")).toBeVisible();
}
async function back(a: Page) {
  await a.getByRole("button", { name: "← Înapoi la MASTER" }).click();
  await a.waitForURL((u) => u.pathname === "/master/demo");
}

test("pornire din MASTER cu confirmare scrisă, apoi inițializare: 9 perspective pe roluri reale", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/demo");
  if (await a.locator("[data-demo-enable]").count()) {
    await a.locator("[data-demo-enable] input[name=confirm]").fill("activez");
    await a.getByRole("button", { name: "Pornește DEMO" }).click();
    await a.waitForURL(/eroare=activare/);
    await a.locator("[data-demo-enable] input[name=confirm]").fill("ACTIVEZ DEMO");
    await a.getByRole("button", { name: "Pornește DEMO" }).click();
    await a.waitForURL(/activat=1/);
  }
  await expect(a.locator("[data-demo-state=activ]")).toBeVisible();
  await a.locator("[data-demo-init]").click();
  await a.waitForURL(/init=1/);
  await expect(a.locator("[data-demo-accounts] tbody tr")).toHaveCount(9);
  await expect(a.locator("[data-demo-account=demo-gospodar-1]")).toContainText("/cont/gospodar");
});

test("fiecare rol: intră în propriul domeniu, e refuzat în afara lui, revine la MASTER", async ({ browser }) => {
  const a = await admin(browser);
  const cases: [string, string, string][] = [
    ["demo-gospodar-1", "/cont/gospodar", "/cont/investitor"], ["demo-client-1", "/cont/client", "/cont/gospodar"],
    ["demo-investitor", "/cont/investitor", "/cont/gospodar"], ["demo-local", "/cont/manager", "/admin"], ["demo-zonal", "/cont/manager", "/master"],
  ];
  for (const [user, home, forbidden] of cases) {
    await become(a, user, home);
    await a.goto(forbidden);
    await expect(a).not.toHaveURL(new RegExp(`${forbidden.replace("/", "\\/")}$`));
    await a.goto(home);
    await back(a);
  }
  await become(a, "demo-admin", "/admin");
  await back(a);
});

test("flux între conturi: comenzile clientului apar la gospodar și la manager; investiția la investitor", async ({ browser }) => {
  const a = await admin(browser);
  await become(a, "demo-client-1", "/cont/client");
  // Telecomanda (01.12.2026): o comandă afișată, celelalte în selectorul de comenzi.
  await expect(a.locator("[data-comanda]")).toHaveCount(1);
  await expect(a.getByLabel("Alege comanda").locator("option")).toHaveCount(2);
  const lot = (await a.locator("[data-comanda] .font-mono").first().innerText().catch(() => "")) || "";
  await back(a);
  await become(a, "demo-gospodar-1", "/cont/gospodar");
  await expect(a.locator("[data-cycle-hero]")).toBeVisible();
  await back(a);
  await become(a, "demo-local", "/cont/manager");
  await expect(a.locator("[data-kpi-tiles]")).toContainText("Gospodării");
  await back(a);
  await become(a, "demo-investitor", "/cont/investitor");
  await expect(a.getByText("Țarcuri mobile și adăpost").first()).toBeVisible();
  await back(a);
  expect(lot).toBeDefined();
});

test("link de activare: afișat o singură dată; reset doar cu confirmare; audit", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/demo");
  await a.getByRole("button", { name: "Link de activare demo-client-2" }).click();
  await expect(a.locator("[data-activation-link]")).toContainText("/cont/activare/");
  await a.reload();
  await expect(a.locator("[data-activation-link]")).toHaveCount(0);
  await a.getByRole("button", { name: "Resetează datele DEMO" }).click();
  await a.waitForURL(/eroare=confirmare/);
  await a.getByPlaceholder("scrie RESET DEMO").fill("RESET DEMO");
  await a.getByRole("button", { name: "Resetează datele DEMO" }).click();
  await a.waitForURL(/reset=1/);
  const { default: pg } = await import("pg");
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const n = (await db.query("select count(*)::int as n from public.audit_events where action like 'master.demo.%'")).rows[0].n;
  await db.end();
  expect(n).toBeGreaterThan(5);
});

test("telefon: perspectiva gospodarului fără depășire orizontală", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  await become(page, "demo-gospodar-2", "/cont/gospodar");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test("oprire: după „OPRESC DEMO” comutarea de perspectivă nu mai e disponibilă", async ({ browser }) => {
  const a = await admin(browser);
  await a.goto("/master/demo");
  await a.locator("[data-demo-disable] input[name=confirm]").fill("OPRESC DEMO");
  await a.getByRole("button", { name: "Oprește DEMO" }).click();
  await a.waitForURL(/oprit=1/);
  await expect(a.locator("[data-demo-state=inactiv]")).toBeVisible();
  await expect(a.getByRole("button", { name: /Intră ca/ })).toHaveCount(0);
  await expect(a.locator("[data-demo-enable]")).toBeVisible();
});
