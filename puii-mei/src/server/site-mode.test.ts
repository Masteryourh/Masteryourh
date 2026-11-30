import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidPreviewCookie, isValidPreviewKey, previewCookieDomain, previewToken, siteOpenFor } from "./site-mode.ts";

test("cookie-ul de acces e amprenta parolei, nu parola; altă parolă îl invalidează", async () => {
  process.env.PREVIEW_KEY = "parola-de-test-lunga-123";
  process.env.MAINTENANCE_MODE = "1";
  const token = await previewToken();
  assert.notEqual(token, process.env.PREVIEW_KEY);
  assert.equal(await isValidPreviewCookie(token), true);
  assert.equal(await isValidPreviewCookie(process.env.PREVIEW_KEY), false);
  assert.equal(isValidPreviewKey("parola-de-test-lunga-123"), true);
  assert.equal(isValidPreviewKey("gresita"), false);
  assert.equal(await siteOpenFor(undefined), false);
  assert.equal(await siteOpenFor(token), true);
  process.env.PREVIEW_KEY = "alta-parola-lunga-456";
  assert.equal(await isValidPreviewCookie(token), false);
});

test("fără protecție, site-ul e deschis; fără parolă configurată, nimeni nu intră", async () => {
  process.env.MAINTENANCE_MODE = "0";
  assert.equal(await siteOpenFor(undefined), true);
  process.env.MAINTENANCE_MODE = "1";
  process.env.PREVIEW_KEY = "";
  assert.equal(await isValidPreviewCookie("orice"), false);
  assert.equal(isValidPreviewKey(""), false);
});

test("cookie comun pe ambele domenii (puiimei.ro și www), doar gazda curentă în rest", () => {
  assert.equal(previewCookieDomain("puiimei.ro"), ".puiimei.ro");
  assert.equal(previewCookieDomain("www.puiimei.ro:443"), ".puiimei.ro");
  assert.equal(previewCookieDomain("puii-mei-git-x.vercel.app"), undefined);
  assert.equal(previewCookieDomain("evilpuiimei.ro"), undefined);
});
