import { expect, test } from "@playwright/test";
import pg from "pg";

/**
 * Pasul 1 din review-ul de scalare (#62): căutările directe folosesc indexuri, nu citesc toată colecția.
 * Verifică pe baza reală (PostgreSQL) că indexurile există și că planul interogării le poate folosi.
 */
const url = process.env.DATABASE_URL;
test.skip(!url, "necesită DATABASE_URL (PostgreSQL)");

test("indexurile pentru căutările directe există și sunt folosite (turnul ICA)", async ({ page }) => {
  await page.goto("/precomanda"); // prima cerere creează turnul și indexurile
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  try {
    const names = (await db.query<{ indexname: string }>(`select indexname from pg_indexes where schemaname in ('comert', 'identitate', 'logistica', 'productie')`)).rows.map((r) => r.indexname);
    for (const n of ["preorders_number_idx", "preorders_lot_code_idx", "users_email_idx", "parcels_client_token_idx", "growth_entries_lot_code_idx"]) {
      expect(names).toContain(n);
    }
    // Planul depinde de volum: pe un tabel aproape gol orice index „merge”. Simulăm volumul (în tranzacție, anulat la final).
    await db.query("begin");
    await db.query(`insert into comert.preorders (id, number, extra, stored_at) select 'idx-test-' || g, 'PM9999-' || g, '{}'::jsonb, now() from generate_series(1, 20000) g`);
    await db.query("analyze comert.preorders");
    const plan = (
      await db.query<{ "QUERY PLAN": string }>(
        // Aceeași expresie ca findBy din pg-store (coloana tipizată sau `extra`, dacă valoarea n-a încăput în tip).
        `explain select t.id from comert.preorders t where coalesce(t.number, t.extra->>'number') = any($1::text[]) order by t.stored_at`,
        [["PM0000-XXXXX"]],
      )
    ).rows.map((r) => r["QUERY PLAN"]).join("\n");
    await db.query("rollback");
    expect(plan).toContain("preorders_number_idx");
  } finally {
    await db.end();
  }
});

test("Admin › Diagnostic tehnic: măsoară latența reală la baza de date", async ({ page }) => {
  await page.goto("/cont/autentificare?inapoi=/admin/diagnostic");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname === "/admin/diagnostic");
  const p50 = Number(await page.locator("[data-rtt-p50]").getAttribute("data-rtt-p50"));
  expect(p50).toBeGreaterThan(0);
  expect(p50).toBeLessThan(1000);
  await expect(page.locator("[data-ceiling]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Unde rulează" })).toBeVisible();
  await expect(page.getByText("Comandă după număr (index)")).toBeVisible();
  // Raportul trecerii pe turnul ICA (pe o bază nouă: catalogul demo).
  await expect(page.locator("[data-diagnostic=turn]")).toContainText("Turnul ICA");
  await expect(page.locator("[data-turn-tabele]")).toContainText("productie.farm_profiles");
});
