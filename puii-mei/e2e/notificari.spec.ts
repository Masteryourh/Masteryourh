import { expect, test } from "@playwright/test";

/**
 * UI06 Notification Center: o cerere publică de gospodărie ajunge ca notificare în aplicație la administrator (clopoțelul
 * din antet), cu legătura contextuală; „Marchează toate citite” golește contorul.
 */
test("notificare în aplicație pentru admin, cu legătură și marcare ca citită", async ({ browser }) => {
  test.setTimeout(90_000);
  const name = `Gospodar Notificare ${Date.now().toString(36)}`;
  const pub = await (await browser.newContext()).newPage();
  await pub.goto("/devino-partener");
  await expect(pub.locator("#farmName")).toBeVisible();
  await pub.fill("#name", name);
  await pub.fill("#phone", "0722 100 900");
  await pub.fill("#email", `notif.${Date.now()}@pilot.example.com`);
  await pub.fill("#farmName", `${name} SRL`);
  await pub.fill("#village", "Vama");
  await pub.selectOption("#county", "Suceava");
  await pub.fill("#capacity", "200");
  await pub.fill("#experienceYears", "3");
  await pub.selectOption("#dsvStatus", "inregistrat");
  await pub.check("#termsConsent");
  await pub.getByRole("button", { name: "Trimite solicitarea" }).click();
  await expect(pub.getByText("Am primit solicitarea ta")).toBeVisible();

  const admin = await (await browser.newContext()).newPage();
  await admin.goto("/cont/autentificare?inapoi=/admin");
  await admin.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await admin.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await admin.click("button[type=submit]");
  await admin.waitForURL((u) => u.pathname.startsWith("/admin"));
  const bell = admin.locator("[data-inbox]").first();
  await expect(bell.locator("[data-inbox-unread]")).toBeVisible();
  await bell.click();
  await admin.waitForURL("**/admin/notificari");
  const item = admin.locator("[data-inbox-item]", { hasText: name }).first();
  await expect(item).toHaveAttribute("data-read", "nu");
  await expect(item.locator("a")).toHaveAttribute("href", "/admin/parteneri");
  await admin.getByRole("button", { name: "Marchează toate citite" }).click();
  await expect(admin.getByText("Toate sunt citite.")).toBeVisible();
  await admin.goto("/admin");
  await expect(admin.locator("[data-inbox]").first().locator("[data-inbox-unread]")).toHaveCount(0);
});
