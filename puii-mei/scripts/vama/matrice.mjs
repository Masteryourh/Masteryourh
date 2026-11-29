/**
 * Generează docs/architecture/VAMA-MATRICE.md din catalogul tipizat (src/lib/ica/vama): inventarul as-built,
 * catalogul prizelor, matricea celor 150 de pagini, lipsuri și contradicții. Documentul NU se editează de mână.
 *
 *   node scripts/vama/matrice.mjs > docs/architecture/VAMA-MATRICE.md
 */
import { CATEGORIES, SOCKETS, socketById } from "../../src/lib/ica/vama/sockets.ts";
import { MODULES, PAGES } from "../../src/lib/ica/vama/pages.ts";

const VERSION = "2026-11-29.1";
const out = [];
const p = (s = "") => out.push(s);
const opsShort = (ops) => ops.map((o) => ({ vizualizare: "V", introducere: "I", modificare: "M", descarcare: "D", export: "E", aprobare: "A", executare: "X" })[o]).join("");
const count = (arr, f) => arr.filter(f).length;

p(`# VAMA: inventar as-built, catalogul prizelor și matricea celor 150 de pagini`);
p();
p(`**Versiune:** ${VERSION}. **Generat** din \`src/lib/ica/vama/{sockets,pages}.ts\` cu \`scripts/vama/matrice.mjs\`; nu se editează de mână.`);
p();
p(`**Sursa:** specificația MASTER-ICA-VAMA-INTERFACES.md, increment 153 (#131); mandatul ChatGPT pentru Claude.`);
p();
p(`Mufele de mai jos sunt **șabloane pe rol**: punctul de pornire pentru Interface Builder, nu granturi. Accesul efectiv îl decide serverul (Librarian, gărzi de pagină / rută), cu implicit refuz.`);
p();
p(`**Operațiuni:** V vizualizare · I introducere · M modificare · D descărcare · E export · A aprobare · X executare.`);
p();
p(`## 1. Inventar: cât din specificație există azi`);
p();
p(`| Modul | Rol (as-built) | Pagini | as-built | parțial | lipsă |`);
p(`|---|---|---:|---:|---:|---:|`);
for (const [id, m] of Object.entries(MODULES)) {
  const ps = PAGES.filter((x) => x.module === id);
  p(`| ${id} ${m.name} | ${m.roleAsBuilt ?? "**lipsă**"} | ${ps.length} | ${count(ps, (x) => x.status === "as-built")} | ${count(ps, (x) => x.status === "parțial")} | ${count(ps, (x) => x.status === "lipsă")} |`);
}
p(`| **Total** | | **${PAGES.length}** | **${count(PAGES, (x) => x.status === "as-built")}** | **${count(PAGES, (x) => x.status === "parțial")}** | **${count(PAGES, (x) => x.status === "lipsă")}** |`);
p();
const missing = SOCKETS.filter((s) => !s.source);
p(`**Prize:** ${SOCKETS.length} în total; ${SOCKETS.length - missing.length} au sursă as-built în turn, iar **${missing.length} au SURSĂ LIPSĂ**. Acestea sunt definite de specificație, dar nu au încă date: nu se inventează.`);
p();
p(`## 2. Catalogul prizelor`);
for (const [cat, name] of Object.entries(CATEGORIES)) {
  const list = SOCKETS.filter((s) => s.id.startsWith(cat + "."));
  if (!list.length) continue;
  p();
  p(`### ${cat} ${name}`);
  p();
  p(`| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |`);
  p(`|---|---|---|---|---|---:|`);
  for (const s of list) {
    const used = PAGES.filter((pg) => pg.mufe.some((m) => m.socket === s.id)).length;
    p(`| ${s.id} | ${s.name}${s.note ? ` _(${s.note})_` : ""} | ${s.type} | ${s.source ? s.source.map((x) => `\`${x}\``).join(", ") : "**LIPSĂ**"} | ${s.classification} | ${used} |`);
  }
}
p();
p(`## 3. Matricea: pagină → element → priză → operațiuni → domeniu`);
for (const [id, m] of Object.entries(MODULES)) {
  p();
  p(`### ${id} ${m.name} (rol: ${m.role}${m.roleAsBuilt ? `; as-built: ${m.roleAsBuilt}` : "; **rol lipsă as-built**"})`);
  p();
  p(`| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |`);
  p(`|---|---|---|---|---|---|---|`);
  for (const pg of PAGES.filter((x) => x.module === id)) {
    pg.mufe.forEach((mf, i) => {
      const s = socketById.get(mf.socket);
      p(`| ${i ? "" : `**${pg.id}** ${pg.title}`} | ${i ? "" : pg.status} | ${i ? "" : pg.routes.map((r) => `\`${r}\``).join(" ")} | ${mf.element} | ${mf.socket}${s?.source ? "" : " ⚠️"} | ${opsShort(mf.ops)} | ${mf.domain} |`);
    });
  }
}
p();
p(`## 4. Lipsuri și contradicții față de as-built (de decis, nu de presupus)`);
p();
for (const pg of PAGES.filter((x) => x.issues?.length)) for (const i of pg.issues) p(`- **${pg.id}** ${pg.title}: ${i}`);
p();
p(`## 5. Criterii de acceptanță (pe pagină, înainte de publicare)`);
p();
p(`1. **Acces autorizat / refuzat** pe fiecare mufă: rol corect ⇒ datele domeniului; alt rol, alt domeniu sau fără mufă ⇒ refuz, pe server.`);
p(`2. **Compatibilitate:** operațiunile mufei ⊆ operațiunile tipului de priză (testat: \`vama.test.ts\`).`);
p(`3. **Fără scurgeri:** prizele personale / financiare / sensibile nu ajung pe domeniul public (testat).`);
p(`4. **Date reale ≠ estimate**, lipsurile marcate „necunoscut”, nu zero; stări de încărcare / eroare / gol clare.`);
p(`5. **Audit** pe fiecare acțiune; segregarea demo / producție (lumea \`simulare\`); fără regresie E2E.`);
p(`6. **Priză cu SURSĂ LIPSĂ** ⇒ widgetul nu se publică până nu există sursa (tabel în turn, migrare aprobată).`);
console.log(out.join("\n"));
