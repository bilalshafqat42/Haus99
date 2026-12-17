import { test } from "node:test";
import assert from "node:assert/strict";

import { buildManifest, buildSiteContent } from "../app/panel/sections.js";
import { pushManifestToPanel } from "../app/panel/push-manifest.js";
import * as defaults from "../app/content.js";

/*
 * The manifest the Refine Admin panel builds Haus99's editor from must stay
 * inside the panel's limits (100 fields a section, 40 a list item, keys in
 * its pattern), or the panel refuses the whole push.
 */
test("the manifest stays inside the panel's limits", () => {
  const { sections, groups } = buildManifest();
  assert.ok(sections.length > 0 && groups.length > 0);
  const slugs = new Set();
  for (const section of sections) {
    assert.match(section.slug, /^[a-z][a-zA-Z0-9-]*$/, section.slug);
    assert.ok(!slugs.has(section.slug), `duplicate section ${section.slug}`);
    slugs.add(section.slug);
    assert.ok(section.fields.length <= 100, `${section.slug} has ${section.fields.length} fields`);
    const keys = new Set();
    for (const field of section.fields) {
      assert.ok(!keys.has(field.key), `duplicate key ${section.slug}.${field.key}`);
      keys.add(field.key);
      if (field.type === "LIST") {
        assert.ok(field.itemFields?.length > 0 && field.itemFields.length <= 40, `${section.slug}.${field.key}`);
      }
    }
  }
});

test("with nothing from the panel the page shows the built-in copy", () => {
  const content = buildSiteContent({});
  assert.equal(content.hero.title ?? content.hero.heading, defaults.hero.title ?? defaults.hero.heading);
  assert.ok(content.nav.length > 0);
  assert.ok(content.residences.items.every((item) => item.image));
});

test("a refused manifest push logs the status only, never the panel's reply", async () => {
  const logged = [];
  const original = console.error;
  console.error = (...args) => logged.push(args.join(" "));
  globalThis.fetch = async () =>
    new Response("Bearer secret-token echoed back", { status: 422, statusText: "Unprocessable Content" });
  try {
    const result = await pushManifestToPanel({ CONTENT_API_URL: "https://panel.example", CONTENT_API_TOKEN: "t" });
    assert.deepEqual(result, { pushed: false, reason: "status 422" });
  } finally {
    console.error = original;
  }
  assert.equal(logged.length, 1);
  assert.match(logged[0], /422/);
  assert.doesNotMatch(logged[0], /secret-token/);
});

test("the push is skipped quietly until the panel is configured", async () => {
  assert.deepEqual(await pushManifestToPanel({}), { pushed: false, reason: "unconfigured" });
});

test("legal links: saved '#' links lead to the new pages, Terms of use is hidden", () => {
  const content = buildSiteContent({
    contact: { privacyHref: "#" },
    footer: {
      legal: [
        { label: "Privacy policy", href: "#" },
        { label: "Terms of use", href: "#" },
        { label: "Cookie notice", href: "#" },
      ],
    },
  });
  assert.equal(content.site.privacyHref, "/privacy");
  assert.deepEqual(content.footer.legal, [
    { label: "Privacy policy", href: "/privacy" },
    { label: "Cookie policy", href: "/cookies" },
  ]);
  assert.ok(content.privacy.sections.length > 10);
  assert.ok(content.cookies.sections.length > 3);
  assert.ok(!JSON.stringify(content.privacy).includes("Meriden"));
});

test("footer permit: 180060 and the DLD QR by default, kept when the panel saved them empty", () => {
  assert.equal(buildSiteContent({}).footer.permitNumber, "180060");
  const empty = buildSiteContent({ footer: { permitNumber: "", qrImage: "" } }).footer;
  assert.equal(empty.permitNumber, "180060");
  assert.equal(empty.qrImage, "/brand/dld-permit-qr.svg");
  const { footer } = buildSiteContent({ footer: { permitNumber: "123456", reraNumber: "7890" } });
  assert.equal(footer.permitNumber, "123456");
  assert.equal(footer.reraNumber, "7890");
});

test("footer address: two lines without 'Office', also from the old one-line saved copy", () => {
  assert.equal(buildSiteContent({}).site.address, "4701, Floor 47, Ubora Tower\nMarasi Drive, Business Bay, Dubai");
  const saved = buildSiteContent({ contact: { officeAddress: "Office 4701, Floor 47, Ubora Tower, Marasi Drive, Business Bay, Dubai" } });
  assert.equal(saved.site.address, "4701, Floor 47, Ubora Tower\nMarasi Drive, Business Bay, Dubai");
});

test("Hausen logos: the SVGs, also in place of the old PNGs in saved copy; uploads kept", () => {
  assert.equal(buildSiteContent({}).developers.hausenLogo, "/brand/hausen-dark.svg");
  const old = buildSiteContent({ developers: { hausenLogo: "/brand/hausen-dark.png", hausenLogoLight: "/brand/hausen-white.png" } }).developers;
  assert.equal(old.hausenLogo, "/brand/hausen-dark.svg");
  assert.equal(old.hausenLogoLight, "/brand/hausen-white.svg");
  const upload = "https://media.refinedubai.com/haus99/logo.svg";
  assert.equal(buildSiteContent({ developers: { hausenLogo: upload } }).developers.hausenLogo, upload);
});

test("contact and hero: the old 800 number and stand-in hero saved in the panel get the new ones", () => {
  const old = buildSiteContent({ contact: { phoneLabel: "800 REFINE (733463)", phoneHref: "tel:800733463" }, hero: { image: "/images/facade-south.jpg" } });
  assert.equal(old.site.phoneHref, "tel:+97143300299");
  assert.equal(old.site.phoneLabel, "+971 4 330 0299");
  assert.equal(old.hero.image, "/images/hero.webp");
  const custom = buildSiteContent({ contact: { phoneLabel: "Call us", phoneHref: "tel:+97140000000" }, hero: { image: "/uploads/new-hero.jpg" } });
  assert.equal(custom.site.phoneHref, "tel:+97140000000");
  assert.equal(custom.hero.image, "/uploads/new-hero.jpg");
});

test("carousel and amenities: saved stand-in images get the full-size renders, uploads are kept", () => {
  const { project, amenities } = buildSiteContent({
    project: { slides: [{ image: "/images/facade-south.jpg", caption: "A" }, { image: "/uploads/mine.jpg", caption: "B" }] },
    amenities: { items: [{ title: "Pool", text: "", image: "/images/amenity-pool.jpg" }, { title: "Lobby", text: "", image: "/images/amenity-lobby.jpg" }] },
  });
  assert.deepEqual(project.slides.map((s) => s.image), ["/images/exterior.webp", "/uploads/mine.jpg"]);
  assert.deepEqual(amenities.items.map((a) => a.image), ["/images/amenity-infinity-pool.webp", "/images/amenity-lobby.webp"]);
});
