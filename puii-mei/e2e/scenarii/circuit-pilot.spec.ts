import { expect, test, type Browser, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import path from "node:path";
import pg from "pg";

/**
 * Circuitul-pilot (fondator, 30.11.2026): totul prin canalele reale, fiecare pas din contul responsabil.
 *
 *  public  → 8 cereri de gospodărie (/devino-partener) + 2 cereri de investitor
 *  admin   → creează managerul local (invitație) ─ managerul își activează contul
 *  manager → vizita de evaluare: recomandă fiecare cerere (/cont/manager/cereri)
 *  admin   → aprobă: creează gospodăria din cerere; invită gospodarul ─ gospodarul se activează
 *  gospodar→ declară suprafața, cu actul (machetă) ─ manager: o măsoară în teren ─ admin: o confirmă
 *  admin   → investitori (invitație), investiții semnate, deviz + contribuții: G1–G6 100%, G7–G8 parțial
 *  manager → pornește implementarea G1–G6; lucrări gata G1–G5 ─ admin: activează G1–G5
 *  gospodar→ propune lotul (G1–G5) ─ admin: aprobă; G6 e refuzat (modernizare neactivată)
 *  public  → 1200 de pui comandați (/precomanda); peste capacitatea activă ⇒ listă de așteptare
 *  admin   → conturi de client (comenzile cu același e-mail se leagă) ─ clientul se activează și își vede comanda
 *  MASTER  → proveniența fiecărei înregistrări (canal, cine, de unde, cine a aprobat)
 *
 * Parolele se generează aleator, doar în memorie. Cu CIRCUIT_WIPE=1 (și DEMO activ), baza se golește întâi din MASTER.
 */
test.use({ actionTimeout: 20_000, navigationTimeout: 45_000 });
test.describe.configure({ mode: "serial", retries: 0 }); // o reluare ar dubla înregistrările

const S = process.env.CIRCUIT_TAG ?? Date.now().toString(36).slice(-5);
const COMMUNE = `Pilot${S}`;
const PENS = [4, 5, 6, 7, 4, 5, 6, 7]; // 160–280 de pui / lot (40 / țarc)
const FUNDED = 6; // G1–G6 finanțate 100%; G7–G8 parțial
const ACTIVE = 5; // G1–G5 activate; G6 în implementare
const DEVIZ = 30000;
const OWN = 5000;
const ORDERS = 12; // × 100 = 1200 de pui
const pw = () => `Pilot-9a-${randomBytes(12).toString("base64url")}`; // literă + cifră garantate
const mock = path.join(process.cwd(), "public/master/acte/17-contract-investitie.pdf");

type Farm = { i: number; name: string; appId?: string; slug?: string; email: string; password?: string; page?: Page };
const farms: Farm[] = PENS.map((_, i) => ({ i, name: `Gospodăria Pilot ${i + 1} ${S}`, email: `gospodar${i + 1}.${S}@pilot.example.com` }));
const manager = { email: `manager.${S}@pilot.example.com`, password: pw() };
const investors = [0, 1].map((i) => ({ name: `Investitor Pilot ${i + 1} ${S}`, email: `investitor${i + 1}.${S}@pilot.example.com`, password: pw() }));
const clients = [0, 1].map((i) => ({ name: `Client Pilot ${i + 1}`, email: `client${i + 1}.${S}@pilot.example.com`, password: pw() }));
let admin: Page;
let mgr: Page;

async function newPage(browser: Browser) {
  return (await browser.newContext()).newPage();
}
async function loginAdmin(browser: Browser) {
  const page = await newPage(browser);
  await page.goto("/cont/autentificare?inapoi=/admin");
  await page.fill("input[name=email]", process.env.ADMIN_USER ?? "admin@test.ro");
  await page.fill("input[name=password]", process.env.ADMIN_PASSWORD ?? "Parola12345");
  await page.click("button[type=submit]");
  await page.waitForURL((u) => u.pathname.startsWith("/admin"));
  return page;
}
/** Adminul invită un cont; titularul își alege parola din linkul de activare (o singură dată). */
async function invite(browser: Browser, d: { name: string; email: string; role: string; password: string; farmSlug?: string; communes?: string }) {
  await admin.goto("/admin/utilizatori");
  await admin.fill("#name", d.name);
  await admin.fill("#email", d.email);
  await admin.fill("#phone", "0722 000 000");
  await admin.selectOption("#role", d.role);
  if (d.farmSlug) await admin.selectOption("#farmSlug", d.farmSlug);
  if (d.communes) await admin.fill("#communes", d.communes);
  await admin.getByRole("button", { name: "Creează contul" }).click();
  await expect(admin.getByRole("status")).toContainText("a fost creat");
  await admin.reload();
  const link = await admin.locator(`li[data-user-email="${d.email}"] [data-copy-link]`).getAttribute("data-copy-link");
  expect(link, `link de activare pentru ${d.email}`).toBeTruthy();
  const page = await newPage(browser);
  await page.goto(new URL(link!).pathname);
  await page.fill("#password", d.password);
  await page.fill("#confirm", d.password);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/cont/activare"));
  return page;
}
const regim = (slug: string) => `/admin/gospodarii/${encodeURIComponent(slug)}/regim`;

test("circuitul-pilot complet, fiecare pas din contul responsabil", async ({ browser }) => {
  test.setTimeout(30 * 60_000);
  admin = await loginAdmin(browser);

  if (process.env.CIRCUIT_WIPE === "1") {
    await test.step("MASTER: golirea bazei (DEMO activ, confirmare scrisă)", async () => {
      await admin.goto("/master/demo");
      await expect(admin.locator("[data-demo-badge]"), "golirea cere DEMO pornit din MASTER").toHaveAttribute("data-demo-state", "activ");
      await admin.fill("[data-demo-wipe] input[name=confirm]", "GOLESC BAZA");
      await admin.locator("[data-demo-wipe] button").click();
      await expect(admin.locator("[data-demo-golit]")).toBeVisible();
    });
  }

  await test.step("public: 8 cereri de gospodărie și 2 de investitor", async () => {
    for (const f of farms) {
      const page = await newPage(browser);
      await page.goto("/devino-partener");
      await expect(page.locator("#farmName")).toBeVisible();
      await page.fill("#name", `Gospodar Pilot ${f.i + 1}`);
      await page.fill("#phone", `0722 ${String(100100 + f.i)}`);
      await page.fill("#email", f.email);
      await page.fill("#farmName", f.name);
      await page.fill("#village", COMMUNE);
      await page.selectOption("#county", "Suceava");
      await page.fill("#capacity", String(PENS[f.i] * 40));
      await page.fill("#experienceYears", "5");
      await page.selectOption("#dsvStatus", "inregistrat");
      await page.check("#hasShelter");
      await page.check("#hasOutdoorArea");
      await page.check("#termsConsent");
      await page.getByRole("button", { name: "Trimite solicitarea" }).click();
      await expect(page.getByText("Am primit solicitarea ta")).toBeVisible();
      await page.context().close();
    }
    for (const inv of investors) {
      const page = await newPage(browser);
      await page.goto("/devino-partener");
      await page.getByRole("tab", { name: "Vreau să investesc" }).click();
      const f = page.locator("form:has([name=investorType])");
      await expect(f.locator("[name=investorType]")).toBeVisible();
      await f.locator("[name=name]").fill(inv.name);
      await f.locator("[name=phone]").fill("0722 200 200");
      await f.locator("[name=email]").fill(inv.email);
      await f.locator("[name=investorType]").selectOption("persoana-fizica");
      await f.locator("[name=amountRange]").selectOption("50k-200k");
      await f.locator("[name=region]").fill("Suceava");
      await f.locator("[name=interestInfrastructure]").check();
      await f.locator("[name=termsConsent]").check();
      await f.locator("button[type=submit]").click();
      await expect(page.getByText("Mulțumim").first()).toBeVisible();
      await page.context().close();
    }
  });

  await test.step("admin invită managerul local; managerul evaluează cererile în teren", async () => {
    mgr = await invite(browser, { name: `Manager Pilot ${S}`, email: manager.email, role: "manager-local", password: manager.password, communes: COMMUNE });
    await mgr.goto("/cont/manager/cereri");
    for (const f of farms) {
      const card = mgr.locator("li[data-cerere]", { hasText: f.name });
      f.appId = (await card.getAttribute("data-cerere")) ?? undefined;
      expect(f.appId, f.name).toBeTruthy();
      await card.locator("input[name=note]").fill(`Vizită ${S}: pășune îngrădită, adăpost bun`);
      await card.getByRole("button", { name: "Trimite evaluarea" }).click();
      await expect(mgr.getByText("Evaluarea a fost trimisă adminului.")).toBeVisible();
    }
  });

  await test.step("admin aprobă: gospodăria din cerere + invitația gospodarului; gospodarul declară suprafața", async () => {
    for (const f of farms) {
      await admin.goto("/admin/parteneri");
      await admin.locator(`form:has(input[name=id][value="${f.appId}"]):not(:has(select))`).locator("button").click();
      await admin.waitForURL(/\/admin\/gospodarii\/[^/?]+\?nou=1/);
      f.slug = decodeURIComponent(new URL(admin.url()).pathname.split("/").pop()!);
      f.password = pw();
      f.page = await invite(browser, { name: `Gospodar Pilot ${f.i + 1}`, email: f.email, role: "gospodar", password: f.password, farmSlug: f.slug });
      await f.page.goto("/cont/gospodar");
      await f.page.fill("input[name=declaredM2]", String(PENS[f.i] * 170 + 30));
      await f.page.setInputFiles("input[name=file]", mock);
      await f.page.getByRole("button", { name: "Trimite spre confirmare" }).click();
      await f.page.waitForURL(/salvatTeren=1/);
    }
  });

  await test.step("managerul măsoară suprafața în teren; adminul o confirmă", async () => {
    for (const f of farms) {
      await mgr.goto(`/cont/manager/gospodarii/${f.slug}`);
      await mgr.fill("input[name=fieldM2]", String(PENS[f.i] * 170 + 10));
      await mgr.getByRole("button", { name: "Trimite măsurătoarea" }).click();
      await mgr.waitForURL(/salvat=teren/);
      await admin.goto(regim(f.slug!));
      await expect(admin.getByText("Măsurată în teren de managerul local")).toBeVisible();
      await admin.getByRole("button", { name: "Confirmă suprafața" }).click();
      await admin.waitForURL(/salvat=1/);
    }
  });

  await test.step("finanțare: investitori, investiții semnate, deviz și contribuții (G1–G6 100%, G7–G8 parțial)", async () => {
    for (const inv of investors) await invite(browser, { name: inv.name, email: inv.email, role: "investitor", password: inv.password });
    for (const f of farms) {
      const target = DEVIZ - OWN;
      const amount = f.i < FUNDED ? target : Math.round(target * 0.4);
      await admin.goto("/admin/investitii");
      const investorId = await admin.locator("select[name=investorId] option", { hasText: investors[f.i % 2].email }).getAttribute("value");
      await admin.selectOption("select[name=investorId]", investorId!);
      await admin.selectOption("select[name=farmSlug]", f.slug!);
      await admin.fill("input[name=title]", `Modernizare ${f.name}`);
      await admin.fill("input[name=amount]", String(amount));
      await admin.selectOption("select[name=status]", "semnata");
      await admin.getByRole("button", { name: "Înregistrează investiția" }).click();
      await admin.waitForLoadState("networkidle");
      await admin.goto(regim(f.slug!));
      await admin.fill("input[name=devizLei]", String(DEVIZ));
      await admin.fill("input[name=ownLei]", String(OWN));
      await admin.getByRole("button", { name: "Salvează devizul" }).click();
      await expect(admin.locator("[data-admin-finantare] [data-funding-status]")).toHaveAttribute("data-funding-status", "disponibil");
      await admin.fill("input[name=amountLei]", String(amount));
      await admin.getByRole("button", { name: "Confirmă contribuția" }).click();
      await expect(admin.locator("[data-admin-finantare] [data-funding-status]")).toHaveAttribute("data-funding-status", f.i < FUNDED ? "finantat" : "partial");
    }
  });

  await test.step("managerul: implementare G1–G6, lucrări gata G1–G5; adminul activează G1–G5", async () => {
    for (const f of farms.slice(0, FUNDED)) {
      await mgr.goto(`/cont/manager/gospodarii/${f.slug}`);
      const status = mgr.locator("[data-manager-finantare] [data-funding-status]");
      await mgr.getByRole("button", { name: "Pornește implementarea" }).click();
      await expect(status).toHaveAttribute("data-funding-status", "implementare");
      if (f.i >= ACTIVE) continue;
      await mgr.getByRole("button", { name: "Lucrări gata: cer activarea" }).click();
      await expect(status).toHaveAttribute("data-funding-status", "verificare");
      await admin.goto(regim(f.slug!));
      await admin.getByRole("button", { name: "Activează gospodăria" }).click();
      await expect(admin.locator("[data-admin-finantare] [data-funding-status]")).toHaveAttribute("data-funding-status", "activat");
    }
  });

  await test.step("gospodarii G1–G5 propun loturi, adminul le aprobă; G6 e refuzat", async () => {
    const start = new Date(Date.now() + 21 * 86_400_000).toISOString().slice(0, 10);
    for (const f of farms.slice(0, ACTIVE + 1)) {
      const p = f.page!;
      await p.goto("/cont/gospodar");
      await p.getByText("Administrează loturile: lot nou, modificare, închidere").click();
      const form = p.locator("form:has(input[name=startDate])").last();
      await form.locator("select[name=season]").selectOption("vara");
      await form.locator("input[name=startDate]").fill(start);
      await form.locator("input[name=pens]").fill(String(PENS[f.i]));
      await form.getByRole("button", { name: /spre aprobare|Creează lotul/ }).click();
      await p.waitForLoadState("networkidle");
      if (f.i >= ACTIVE) {
        expect(decodeURIComponent(p.url())).toContain("Modernizarea nu e activată");
        continue;
      }
      const code = new URL(p.url()).searchParams.get("lotPropus");
      expect(code, `lot propus de ${f.name}`).toBeTruthy();
      await admin.goto(`/admin/loturi?deschis=${encodeURIComponent(code!)}`);
      await admin.locator(`form:has(input[name=code][value="${code}"]):has(input[name=decision][value=aproba]) button`).click();
      await expect(admin.locator(`form:has(input[name=code][value="${code}"]):has(input[name=decision][value=aproba])`)).toHaveCount(0);
    }
  });

  await test.step("public: 1200 de pui comandați (12 × 100)", async () => {
    for (let i = 0; i < ORDERS; i++) {
      const page = await newPage(browser);
      await page.goto("/precomanda?pui=100");
      await page.selectOption("#zoneId", "ridicare-personala");
      await page.fill("#name", `Client Pilot ${i + 1}`);
      await page.fill("#phone", `0733 ${String(300100 + i)}`);
      await page.fill("#email", i < clients.length ? clients[i].email : `comanda${i + 1}.${S}@pilot.example.com`);
      await page.check("#termsConsent");
      await page.locator("input[type=number]").first().fill("100");
      await page.click("button[type=submit]");
      await expect(page.getByText("Mulțumim").first()).toBeVisible({ timeout: 60_000 });
      await page.context().close();
    }
  });

  if (process.env.DATABASE_URL) {
    await test.step("suprapopulare: comenzile peste capacitatea activă stau în așteptare", async () => {
      const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
      await db.connect();
      const { rows } = await db.query<{ waiting: string; placed: string }>(
        `select coalesce(sum((data->>'birds')::int) filter (where data->>'lotCode' is null), 0) as waiting,
                coalesce(sum((data->>'birds')::int) filter (where data->>'lotCode' is not null), 0) as placed
           from documents where collection = 'preorders' and data->'customer'->>'email' like $1`,
        [`%.${S}@pilot.example.com`],
      );
      await db.end();
      const capacity = PENS.slice(0, ACTIVE).reduce((a, p) => a + p * 40, 0);
      expect(Number(rows[0].placed)).toBeLessThanOrEqual(capacity);
      expect(Number(rows[0].waiting) + Number(rows[0].placed)).toBe(ORDERS * 100);
      expect(Number(rows[0].waiting)).toBeGreaterThan(0);
    });
  }

  await test.step("admin invită clienții; comenzile se leagă de cont; clientul își vede comanda", async () => {
    for (const c of clients) {
      const page = await invite(browser, { name: c.name, email: c.email, role: "client", password: c.password });
      await page.goto("/cont/client");
      await expect(page.locator("[data-comanda]")).toHaveCount(1);
    }
  });

  await test.step("MASTER: proveniența (canal, cine, de unde, cine a aprobat)", async () => {
    await admin.goto("/master/trasabilitate");
    for (const f of farms.slice(0, 2)) {
      const box = admin.locator(`[data-provenance*="${f.slug}"]`).first();
      await expect(box).toContainText("manager.teren.measure");
      await expect(box).toContainText("admin.regim.verifyLand");
    }
    await expect(admin.getByText("formular public /devino-partener (gospodărie)").first()).toBeVisible();
    await expect(admin.getByText("formular public /precomanda").first()).toBeVisible();
  });
});
