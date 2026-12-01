import { test } from "node:test";
import assert from "node:assert/strict";
import { ROLE_THEMES, contrast, masterTokens, pageBg, panelTokens, themeKeyForRole, type ThemeKey } from "./role-themes.ts";

/** Culoarea efectivă a unui rgba(...) peste un fundal opac. */
function over(rgba: string, bg: string) {
  const [r, g, b, a] = rgba.match(/[\d.]+/g)!.map(Number);
  const base = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
  return `#${[r, g, b].map((v, i) => Math.round(v * a + base[i] * (1 - a)).toString(16).padStart(2, "0")).join("")}`;
}

for (const key of Object.keys(ROLE_THEMES) as ThemeKey[]) {
  test(`paleta ${ROLE_THEMES[key].palette} (${key}): lizibilitate AA pe pagină și pe carduri, focus vizibil`, () => {
    const t = panelTokens(key);
    const bg = t["--pd-bg"];
    const card = over(t["--pd-glass"], bg);
    for (const surface of [bg, card]) {
      assert.ok(contrast(t["--pd-text"], surface) >= 7, `text ${contrast(t["--pd-text"], surface).toFixed(2)}`);
      assert.ok(contrast(t["--pd-muted"], surface) >= 4.5, `text secundar ${contrast(t["--pd-muted"], surface).toFixed(2)}`);
    }
    assert.ok(contrast(t["--pd-gold"], t["--pd-on-accent"]) >= 4.5, "textul pe accent");
    assert.ok(contrast(t["--pd-focus"], bg) >= 3, "conturul de focus");
  });
}

test("MASTER = Amethyst, Admin = Royal Sapphire (decizia fondatorului); culori diferite", () => {
  assert.equal(ROLE_THEMES.master.palette, "Amethyst");
  assert.equal(ROLE_THEMES.admin.palette, "Royal Sapphire");
  assert.notEqual(masterTokens()["--m-accent"], panelTokens("admin")["--pd-gold"]);
  const m = masterTokens();
  assert.ok(contrast(m["--m-text"], m["--m-bg"]) >= 7);
  assert.ok(contrast(m["--m-muted"], over(m["--m-panel"], m["--m-bg"])) >= 4.5);
});

test("rolul activ alege tema; rol necunoscut → tema adminului", () => {
  assert.equal(themeKeyForRole("client"), "client");
  assert.equal(themeKeyForRole("gospodar"), "gospodar");
  assert.equal(themeKeyForRole("necunoscut"), "admin");
  assert.match(pageBg(ROLE_THEMES.client), /^#[0-9A-F]{6}$/);
});
