import { expect, test, type Browser, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

/**
 * Documentele de afișat (decizia fondatorului, 29.11.2026): avizele și actele DSV, bifate de admin, se văd pe fișa
 * publică a gospodăriei și în panoul clientului, ca la orice comerciant. 🔒 Facturile nu se pot afișa.
 */
test.describe.configure({ mode: "serial" });

const FARM = "gospodaria-bodnar";
// PNG 1×1 valid.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

async function admin(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin");
  return page;
}

async function upload(a: Page, category: string, title: string) {
  await a.goto(`/cont/gospodar/documente?gospodarie=${FARM}`);
  await a.locator("summary", { hasText: "Încarcă un document" }).click(); // formularul stă într-un <details> închis
  const form = a.locator("form:has(select[name=category] option[value=dsv])").first();
  await form.locator("select[name=category]").selectOption(category);
  await form.locator("input[name=title]").fill(title);
  await form.locator("input[name=file]").setInputFiles({ name: `${category}.png`, mimeType: "image/png", buffer: PNG });
  await form.locator("button:has-text('Încarcă')").click();
  await a.waitForURL(/salvat=document|eroare=/);
  expect(a.url()).toContain("salvat=document");
}

test("adminul afișează public actul DSV; oricine îl vede pe fișa gospodăriei; retras, dispare", async ({ browser }) => {
  const a = await admin(browser);
  const dsv = `Înregistrare DSV ${randomUUID().slice(0, 6)}`;
  const factura = `Factură furaj ${randomUUID().slice(0, 6)}`;
  await upload(a, "dsv", dsv);
  await upload(a, "factura", factura);

  await a.goto(`/admin/gospodarii/${FARM}/documente`);
  const dsvRow = a.locator("tr", { hasText: dsv });
  const facturaRow = a.locator("tr", { hasText: factura });
  // 🔒 Factura nu are buton de afișare.
  await expect(facturaRow.getByRole("button", { name: "Afișează public" })).toHaveCount(0);
  const docId = (await dsvRow.locator("a", { hasText: "Deschide" }).getAttribute("href"))!.match(/fisiere\/([^?]+)/)![1];

  const anon = (await browser.newContext()).request;
  expect((await anon.get(`/fisiere/${docId}?vezi=1`)).status()).toBe(401);

  await dsvRow.getByRole("button", { name: "Afișează public" }).click();
  await expect(a.locator("tr", { hasText: dsv }).locator("[data-afisat-public]")).toBeVisible();

  // Vizitatorul fără cont: documentul se deschide, iar fișa publică îl arată.
  const res = await anon.get(`/fisiere/${docId}?vezi=1`);
  expect(res.status()).toBe(200);
  expect(Buffer.from(await res.body()).equals(PNG)).toBe(true);
  const pub = await (await browser.newContext()).newPage();
  await pub.goto(`/gospodarii/${FARM}`);
  await expect(pub.locator("[data-documente-afisate]")).toContainText(dsv);
  await expect(pub.locator("[data-documente-afisate]")).not.toContainText(factura);

  // Retras: nu mai e public.
  await a.locator("tr", { hasText: dsv }).getByRole("button", { name: "Retrage de pe site" }).click();
  await expect(a.locator("tr", { hasText: dsv }).locator("[data-afisat-public]")).toHaveCount(0);
  expect((await anon.get(`/fisiere/${docId}?vezi=1`)).status()).toBe(401);
});

test("🔒 o factură nu devine publică nici dacă formularul e trimis cu mâna", async ({ browser }) => {
  const a = await admin(browser);
  const factura = `Factură manuală ${randomUUID().slice(0, 6)}`;
  await upload(a, "factura", factura);
  await a.goto(`/admin/gospodarii/${FARM}/documente`);
  const docId = (await a.locator("tr", { hasText: factura }).locator("a", { hasText: "Deschide" }).getAttribute("href"))!.match(/fisiere\/([^?]+)/)![1];
  // Injectează formularul de afișare pe rândul facturii și îl trimite: serverul trebuie să refuze.
  await a.evaluate((id) => {
    const tpl = document.querySelector<HTMLFormElement>("form:has(input[name=afiseaza])");
    const row = [...document.querySelectorAll("tr")].find((tr) => tr.querySelector(`a[href*="${id}"]`))!;
    const f = (tpl?.cloneNode(true) as HTMLFormElement) ?? null;
    if (!f) throw new Error("nu există niciun formular de afișare pe pagină");
    f.querySelector<HTMLInputElement>("input[name=id]")!.value = id;
    f.querySelector<HTMLInputElement>("input[name=afiseaza]")!.value = "1";
    f.setAttribute("data-injectat", "1");
    row.appendChild(f);
  }, docId);
  await a.locator("form[data-injectat] button").click();
  await a.waitForLoadState("load");
  expect((await (await browser.newContext()).request.get(`/fisiere/${docId}?vezi=1`)).status()).toBe(401);
});
