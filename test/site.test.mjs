import { afterEach, test } from "node:test";
import assert from "node:assert/strict";

import { getSiteUrl } from "../app/site-url.js";
import { isStagingSite } from "../app/staging.js";
import robots from "../app/robots.js";
import sitemap from "../app/sitemap.js";
import { searchIndexingAllowed } from "../app/indexing.mjs";
import { getGtmId } from "../app/gtm.mjs";
import { safeHref, toPlainText } from "../app/panel/values.js";

const keep = { SITE_URL: process.env.SITE_URL, RENDER_EXTERNAL_URL: process.env.RENDER_EXTERNAL_URL, NEXT_PUBLIC_GTM_ID: process.env.NEXT_PUBLIC_GTM_ID, SEARCH_INDEXING: process.env.SEARCH_INDEXING };
afterEach(() => {
  for (const [key, value] of Object.entries(keep)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("site address: SITE_URL first, with a scheme added, reduced to the origin", () => {
  process.env.SITE_URL = "haus99.refinedubai.com/some/path";
  assert.equal(getSiteUrl(), "https://haus99.refinedubai.com");
  delete process.env.SITE_URL;
  process.env.RENDER_EXTERNAL_URL = "https://stg-house99.onrender.com";
  assert.equal(getSiteUrl(), "https://stg-house99.onrender.com");
});

const HIDDEN = [
  { userAgent: ["Googlebot", "Bingbot"], allow: "/" },
  { userAgent: "*", disallow: "/" },
];

test("hidden from search by default, on live and staging", () => {
  delete process.env.SEARCH_INDEXING;
  for (const url of ["https://haus99.refinedubai.com", "https://stg-haus99.refinedubai.com"]) {
    process.env.SITE_URL = url;
    assert.equal(searchIndexingAllowed(), false, url);
    assert.deepEqual(robots(), { rules: HIDDEN }, url);
    assert.deepEqual(sitemap(), [], url);
  }
  assert.equal(isStagingSite(), true);
});

test("SEARCH_INDEXING=on opens the live site only, never staging", () => {
  process.env.SEARCH_INDEXING = "on";
  process.env.SITE_URL = "https://stg-haus99.refinedubai.com";
  assert.equal(searchIndexingAllowed(), false);
  assert.deepEqual(robots(), { rules: HIDDEN });
  process.env.SITE_URL = "https://haus99.refinedubai.com";
  assert.equal(searchIndexingAllowed(), true);
  const rules = robots();
  assert.deepEqual(rules.rules, [{ userAgent: "*", allow: "/", disallow: "/api/" }]);
  assert.equal(rules.sitemap, "https://haus99.refinedubai.com/sitemap.xml");
  assert.equal(sitemap().length, 1);
});

test("only a well-formed Tag Manager ID is used", () => {
  process.env.NEXT_PUBLIC_GTM_ID = " gtm-abc123 ";
  assert.equal(getGtmId(), "GTM-ABC123");
  process.env.NEXT_PUBLIC_GTM_ID = "GTM-<script>";
  assert.equal(getGtmId(), "");
});

test("panel links: scripting and odd characters become #, ordinary links pass", () => {
  for (const bad of ["javascript:alert(1)", " JaVaScRiPt:x", "data:text/html,x", "https://x\\y", "a\u0000b"]) {
    assert.equal(safeHref(bad), "#", bad);
  }
  for (const good of ["https://haus99.ae", "mailto:sales@refinedubai.com", "tel:+971800733463", "/privacy", "#enquire"]) {
    assert.equal(safeHref(good), good);
  }
  assert.equal(safeHref(42), "#");
});

test("panel text: tags removed, entities decoded, plain text unchanged", () => {
  assert.equal(toPlainText("Hello <b>there</b>&amp; welcome"), "Hello there& welcome");
  assert.equal(toPlainText("Line<br>two"), "Line two");
  assert.equal(toPlainText("Plain"), "Plain");
  assert.equal(toPlainText(null), "");
});
