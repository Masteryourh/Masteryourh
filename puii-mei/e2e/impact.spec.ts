import { expect, test } from "@playwright/test";

/**
 * UI15 „Impactul nostru”: pagină publică cu indicatori agregați, fără date personale, cu metodologia și pragul de
 * publicare explicate; legată din subsol. Funcționează și pe o bază fără livrări (cifrele mici nu se publică).
 */
test("Impactul nostru: indicatori, metodologie, fără date personale", async ({ page }) => {
  const res = await page.goto("/impact");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: /Impactul nostru/ })).toBeVisible();
  for (const id of ["gospodarii", "incasari", "gospodari", "contributii", "investitii", "profit", "kg"]) await expect(page.locator(`[data-impact="${id}"]`)).toBeVisible();
  await expect(page.getByRole("region", { name: "Metodologie" })).toContainText("Prag de publicare");
  for (const panel of ["Evoluția gospodăriilor", "Încasări / transferuri nete / contribuții", "Impact regional în România"]) await expect(page.getByRole("region", { name: panel })).toBeVisible();
  await expect(page.locator("[data-region]")).toHaveCount(8);
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/07\d{2}\s?\d{3}\s?\d{3}|@/);
  await page.goto("/");
  await expect(page.locator('footer a[href="/impact"]')).toBeVisible();
});
