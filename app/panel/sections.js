import * as defaults from "../content";
import { safeHref, toPlainText } from "./values";

/*
 * What the Refine Admin panel may edit on this site, and how its values
 * map back onto the content shape the page renders (app/content.js).
 *
 * app/content.js stays the source of every default: each field's default
 * below is read from it, so the panel starts out showing exactly the copy
 * that is on the page, and the site falls back to that same copy whenever
 * the panel is unreachable or a value is missing.
 *
 * Pure (no fetch, no server-only), so the manifest push, the page and the
 * tests all share it.
 */

const text = (key, label, value, extra = {}) => ({ key, label, type: "TEXT", default: value ?? "", ...extra });
const long = (key, label, value, extra = {}) => text(key, label, value, { multiline: true, ...extra });
const link = (key, label, value, extra = {}) => ({ key, label, type: "LINK", default: value ?? "", ...extra });
const image = (key, label, value, extra = {}) => ({ key, label, type: "IMAGE", default: value ?? "", ...extra });
const list = (key, label, itemLabel, itemFields, items) => ({
  key,
  label,
  type: "LIST",
  itemLabel,
  itemFields,
  default: items,
});

const { site, nav, hero, stats, intro, project, residences, paymentPlan, amenities, location, developers, enquiry, footer, privacy, cookies } =
  defaults;

export const SECTION_GROUPS = [
  { key: "homepage", label: "Homepage" },
  { key: "settings", label: "Site settings" },
];

export const SECTIONS = [
  {
    slug: "hero",
    label: "Hero",
    group: "homepage",
    fields: [
      text("title", "Heading", hero.title),
      long("text", "Text", hero.text),
      list("tags", "Tags", "Tag", [text("label", "Tag")], hero.tags.map((label) => ({ label }))),
      image("image", "Background image", hero.image),
    ],
  },
  {
    slug: "stats",
    label: "Key figures",
    group: "homepage",
    fields: [
      list(
        "items",
        "Figures",
        "Figure",
        [text("value", "Figure"), text("label", "Label")],
        stats.map(({ value, label }) => ({ value, label }))
      ),
    ],
  },
  {
    slug: "intro",
    label: "Introduction",
    group: "homepage",
    fields: [
      // New keys for the Figma redesign (was title/text): copy saved for the
      // old long heading no longer applies, and the panel shows these fields
      // filled with the new copy.
      text("heading", "Heading", intro.title),
      text("eyebrow", "Small heading", intro.eyebrow),
      long("body", "Text (a blank line starts a new paragraph)", intro.text),
    ],
  },
  {
    slug: "project",
    label: "The project",
    group: "homepage",
    fields: [
      text("eyebrow", "Small heading", project.eyebrow),
      text("title", "Heading", project.title),
      list(
        "slides",
        "Slides",
        "Slide",
        [image("image", "Image"), text("caption", "Caption")],
        project.slides.map(({ image, caption }) => ({ image, caption }))
      ),
    ],
  },
  {
    slug: "residences",
    label: "Residences",
    group: "homepage",
    fields: [
      text("eyebrow", "Small heading", residences.eyebrow),
      text("title", "Heading", residences.title),
      // New keys for the Figma copy (were text/items), so copy saved before the
      // redesign no longer overrides it
      long("description", "Text", residences.text),
      text("linkLabel", "Link text", residences.linkLabel),
      link("linkHref", "Link", residences.linkHref),
      list(
        "types",
        "Residence types",
        "Residence type",
        [text("name", "Name"), text("kind", "Kind"), text("price", "Price"), text("size", "Size"), image("image", "Image")],
        residences.items.map(({ name, kind, price, size, image }) => ({ name, kind, price, size, image }))
      ),
    ],
  },
  {
    slug: "paymentPlan",
    label: "Payment plan",
    group: "homepage",
    fields: [
      text("eyebrow", "Small heading", paymentPlan.eyebrow),
      text("title", "Headline figure", paymentPlan.title),
      // New keys for the Figma plan (were text/steps), so the plan saved before
      // the redesign no longer overrides it
      long("summary", "Text (a line break is kept)", paymentPlan.text),
      list(
        "instalments",
        "Instalments",
        "Instalment",
        [text("label", "When"), text("value", "Amount")],
        paymentPlan.steps.map(({ label, value }) => ({ label, value }))
      ),
    ],
  },
  {
    slug: "amenities",
    label: "Amenities",
    group: "homepage",
    fields: [
      text("eyebrow", "Small heading", amenities.eyebrow),
      text("title", "Heading", amenities.title),
      long("text", "Text", amenities.text),
      list(
        "items",
        "Amenities",
        "Amenity",
        [text("title", "Name"), long("text", "Text"), image("image", "Image")],
        amenities.items.map(({ title, text: body, image }) => ({ title, text: body, image }))
      ),
    ],
  },
  {
    slug: "location",
    label: "Location",
    group: "homepage",
    fields: [
      text("eyebrow", "Small heading", location.eyebrow),
      text("title", "Heading", location.title),
      long("text", "Text", location.text),
      list(
        "distances",
        "Drive times",
        "Place",
        [text("place", "Place"), text("time", "Drive time")],
        location.distances.map(({ place, time }) => ({ place, time }))
      ),
    ],
  },
  {
    slug: "developers",
    label: "The developers",
    group: "homepage",
    fields: [
      text("eyebrow", "Small heading", developers.eyebrow),
      text("heading", "Heading", developers.title),
      long("refine", "About Refine", developers.refine),
      // Was "hausen": renamed so the copy saved with the old founding year no longer applies
      long("hausenAbout", "About Hausen", developers.hausen),
      image("hausenLogo", "Hausen logo (dark, on light backgrounds)", developers.hausenLogo, {
        helperText: "Shown in this section and the footer. A transparent PNG or SVG, at least 400px wide.",
      }),
      image("hausenLogoLight", "Hausen logo (white, on the hero photo)", developers.hausenLogoLight, {
        helperText: "Shown at the bottom right of the hero. A white transparent PNG or SVG, at least 400px wide.",
      }),
      image("refineLogo", "Refine logo (dark, on light backgrounds)", developers.refineLogo, {
        helperText: "Shown in this section and the footer. A transparent PNG or SVG, at least 400px wide.",
      }),
    ],
  },
  {
    slug: "enquiry",
    label: "Register interest",
    group: "homepage",
    fields: [
      text("eyebrow", "Small heading", enquiry.eyebrow),
      text("heading", "Heading", enquiry.title),
      long("text", "Text", enquiry.text),
    ],
  },
  {
    slug: "contact",
    label: "Contact and links",
    group: "settings",
    fields: [
      text("phoneLabel", "Phone, as shown", site.phoneLabel),
      link("phoneHref", "Phone link", site.phoneHref, { helperText: "For example tel:+97143300299" }),
      text("email", "Email", site.email),
      // Was "address": renamed so the office address from the Figma replaces the old saved one
      long("officeAddress", "Address", site.address, { helperText: "Shown on two lines in the footer: put the second line on a new line" }),
      link("brochureHref", "Brochure link", site.brochureHref, { helperText: "The brochure PDF, or #register for the form" }),
      link("privacyHref", "Privacy policy link", site.privacyHref),
      link("brochureFile", "Brochure PDF", site.brochureFile, { helperText: "Downloaded when someone sends the register form" }),
      link("mapsHref", "Google Maps link", site.mapsHref),
    ],
  },
  {
    slug: "navigation",
    label: "Menu",
    group: "settings",
    fields: [list("items", "Menu links", "Link", [text("label", "Label"), link("href", "Link")], nav)],
  },
  {
    slug: "footer",
    label: "Footer",
    group: "settings",
    fields: [
      long("blurb", "Short description", footer.blurb),
      list("explore", "Explore links", "Link", [text("label", "Label"), link("href", "Link")], footer.explore),
      list("legal", "Legal links", "Link", [text("label", "Label"), link("href", "Link")], footer.legal),
      text("copyright", "Copyright line", footer.copyright),
      text("permitNumber", "DLD permit number", footer.permitNumber, { helperText: "From the DLD advertising permit (Trakheesi)" }),
      text("reraNumber", "RERA project number", footer.reraNumber),
      image("qrImage", "Permit QR code", footer.qrImage, {
        helperText: "The QR code issued by DLD with the advertising permit, as a square PNG or SVG. Shown beside the permit number.",
      }),
    ],
  },
  {
    slug: "privacy-policy",
    label: "Privacy policy",
    group: "settings",
    fields: [
      text("title", "Title", privacy.title),
      text("updated", "Last updated line", privacy.updated),
      long("intro", "Introduction", privacy.intro),
      list("sections", "Sections", "Section", [text("heading", "Heading"), long("text", "Text", "", { helperText: 'One paragraph per line. Start a line with "- " for a bullet point or "### " for a smaller heading.' })], privacy.sections),
    ],
  },
  {
    slug: "cookie-policy",
    label: "Cookie policy",
    group: "settings",
    fields: [
      text("title", "Title", cookies.title),
      text("updated", "Last updated line", cookies.updated),
      long("intro", "Introduction", cookies.intro),
      list("sections", "Sections", "Section", [text("heading", "Heading"), long("text", "Text", "", { helperText: 'One paragraph per line. Start a line with "- " for a bullet point or "### " for a smaller heading.' })], cookies.sections),
    ],
  },
];

/*
 * The panel's values for one section, merged over that section's defaults:
 * a value the panel does not have (or an unreachable panel) keeps the
 * default; an empty string an editor saved is kept as empty. TEXT is reduced
 * to plain text (formatting tags removed, React escapes the rest), and links
 * pass through safeHref, so nothing from the panel is ever rendered as HTML.
 */
function sectionValues(slug, panel) {
  const config = SECTIONS.find((s) => s.slug === slug);
  const stored = panel?.[slug] ?? {};
  const out = {};
  for (const field of config.fields) {
    out[field.key] = cleanValue(field, stored[field.key]);
  }
  return out;
}

/*
 * Images can only come from this site or the hosts next.config.mjs allows
 * (IMAGE_HOSTS, default media.refinedubai.com). next/image refuses any other
 * host with an error that would take the whole page down, so an image from
 * elsewhere falls back to the default instead.
 */
const IMAGE_HOSTS = (process.env.IMAGE_HOSTS ?? "media.refinedubai.com")
  .split(",")
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

function safeImage(value, fallback) {
  const href = safeHref(value);
  if (href === "" || href === "#") return fallback;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const url = new URL(href);
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname.toLowerCase()) ? href : fallback;
  } catch {
    return fallback;
  }
}

function cleanScalar(type, value, fallback) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "string") return fallback;
  // A link an editor cleared keeps the default, so no button points at
  // nothing (an empty href reloads the page). In a list the default is "".
  if (type === "LINK") return safeHref(value) || fallback;
  if (type === "IMAGE") return safeImage(value, fallback);
  return toPlainText(value);
}

function cleanValue(field, value) {
  if (field.type !== "LIST") return cleanScalar(field.type, value, field.default);
  if (!Array.isArray(value)) return field.default;
  return value
    .filter((item) => item && typeof item === "object" && !Array.isArray(item))
    .map((item) => {
      const cleaned = {};
      for (const itemField of field.itemFields) {
        cleaned[itemField.key] = cleanScalar(itemField.type, item[itemField.key], "");
      }
      return cleaned;
    })
    // A list item saved with every field empty is dropped, not drawn as a
    // blank row
    .filter((cleaned) => Object.values(cleaned).some((v) => v !== "" && v !== "#"));
}

// Links need both a label and somewhere to go
const isLink = (item) => item.label && item.href && item.href !== "#";

// Coordinates and icons for the map pins stay in code; a place keeps its pin
// and icon while its name matches one of the defaults.
const defaultPlace = (place) => location.distances.find((d) => d.place === place);
const coordsFor = (place) => defaultPlace(place)?.coords ?? null;
const iconFor = (place) => defaultPlace(place)?.icon ?? null;
const artFor = (place) => defaultPlace(place)?.art ?? null;
const fitFor = (place) => defaultPlace(place)?.fit !== false;

/*
 * The whole page's content, in exactly the shape app/content.js exports, with
 * the panel's values applied. `panel` is { slug: { key: value } } as the
 * panel's content API returns it, or {} to render the defaults.
 */
// The privacy and cookie pages now exist: a link to them still saved as "#"
// (or empty) points to them. Terms of use is hidden until it has approved wording.
function toPrivacyPage(label, href) {
  const unset = !href || href.trim() === "#";
  if (!unset) return href;
  if (/privacy/i.test(label ?? "")) return "/privacy";
  if (/cookie/i.test(label ?? "")) return "/cookies";
  return href;
}

// Saved on one line before the footer showed it on two: break before the
// street, and drop the leading "Office" (as asked for the footer)
function twoLineAddress(address = "") {
  const lines = address.includes("\n") ? address : address.replace(/,\s*(Marasi Drive)/, "\n$1");
  return lines.replace(/^\s*Office\s+/i, "");
}

// The 800 number was the default before the sales line (+971 4 330 0299,
// also on WhatsApp) replaced it; a saved copy of it gets the new number
const OLD_PHONE_HREFS = ["tel:800733463", "tel:+971800733463"];
function contactPhone(saved) {
  if (!OLD_PHONE_HREFS.includes((saved.phoneHref ?? "").replace(/\s/g, ""))) return {};
  return { phoneLabel: site.phoneLabel, phoneHref: site.phoneHref };
}

// The 1141px stand-in hero, still saved in older panel copies, gets the full-size render
const OLD_HERO_IMAGES = ["/images/facade-south.jpg"];
const heroImage = (saved) => (!saved || OLD_HERO_IMAGES.includes(saved) ? hero.image : saved);

function legalLinks(saved) {
  return saved
    .filter((l) => !/terms/i.test(l.label ?? ""))
    .map((l) => ({ ...l, label: /^cookie notice$/i.test(l.label ?? "") ? "Cookie policy" : l.label, href: toPrivacyPage(l.label, l.href) }));
}

const legalPage = (defaults, saved) => ({
  ...defaults,
  ...saved,
  sections: (saved.sections ?? defaults.sections).filter((s) => s.heading || s.text),
});

export function buildSiteContent(panel = {}) {
  const v = Object.fromEntries(SECTIONS.map(({ slug }) => [slug, sectionValues(slug, panel)]));

  return {
    // Saved panel copy predating the privacy page still links it to "#"
    site: { ...site, ...v.contact, address: twoLineAddress(v.contact.officeAddress), privacyHref: toPrivacyPage("Privacy policy", v.contact.privacyHref), brochureFile: v.contact.brochureFile || site.brochureFile, ...contactPhone(v.contact) },
    nav: v.navigation.items.filter(isLink),
    hero: { ...hero, ...v.hero, image: heroImage(v.hero.image), tags: v.hero.tags.map((t) => t.label).filter(Boolean) },
    stats: v.stats.items.filter((s) => s.value && s.label),
    intro: { ...intro, title: v.intro.heading, eyebrow: v.intro.eyebrow, text: v.intro.body },
    project: {
      ...project,
      ...v.project,
      // Saved panel copies still carry slide 1's old caption; the Figma's replaces it
      slides: v.project.slides
        .map((s) => (s.caption === "A Facade from the South Street" ? { ...s, caption: "Sweeping Glass Facades" } : s))
        .map((s) => ({ ...s, image: defaults.STAND_IN_IMAGES.slides[s.image] ?? s.image })),
    },
    residences: {
      ...residences,
      eyebrow: v.residences.eyebrow,
      title: v.residences.title,
      text: v.residences.description,
      linkLabel: v.residences.linkLabel,
      linkHref: v.residences.linkHref,
      // An uploaded image wins; otherwise the type's own render (saved panel copies
      // still point at the old shared render, so that counts as "no upload").
      items: v.residences.types.map((item) => ({ ...item, image: defaults.residenceImage(item.name, item.image) })),
    },
    paymentPlan: { ...paymentPlan, eyebrow: v.paymentPlan.eyebrow, title: v.paymentPlan.title, text: v.paymentPlan.summary, steps: v.paymentPlan.instalments },
    amenities: {
      ...amenities,
      ...v.amenities,
      items: (v.amenities.items ?? amenities.items).map((a) => ({ ...a, image: defaults.STAND_IN_IMAGES.amenities[a.image] ?? a.image })),
    },
    location: {
      ...location,
      ...v.location,
      distances: v.location.distances.filter((d) => d.place).map((d) => ({ ...d, coords: coordsFor(d.place), icon: iconFor(d.place), art: artFor(d.place), fit: fitFor(d.place) })),
    },
    developers: {
      ...developers,
      ...v.developers,
      title: v.developers.heading,
      // Saved copy still naming the old PNG logos gets the SVGs; an upload is kept
      hausenLogo: v.developers.hausenLogo === "/brand/hausen-dark.png" ? developers.hausenLogo : v.developers.hausenLogo,
      hausenLogoLight: v.developers.hausenLogoLight === "/brand/hausen-white.png" ? developers.hausenLogoLight : v.developers.hausenLogoLight,
      // Hausen was established in 2015 (confirmed by the site owner; the Figma's 2009 is out of date)
      hausen: v.developers.hausenAbout.replace("Established in 2009", "Established in 2015"),
    },
    enquiry: { ...enquiry, ...v.enquiry, title: v.enquiry.heading },
    // "The collection" (the intro, #collection) leads the list, as in the Figma, even when saved panel copy predates it
    footer: {
      ...footer,
      ...v.footer,
      explore: [
        ...footer.explore.filter((l) => l.href === "#collection"),
        ...(v.footer.explore ?? footer.explore).filter(isLink).filter((l) => l.href !== "#collection"),
      ],
      legal: legalLinks(v.footer.legal),
      // An empty saved value keeps the permit details from app/content.js
      permitNumber: v.footer.permitNumber || footer.permitNumber,
      reraNumber: v.footer.reraNumber || footer.reraNumber,
      qrImage: v.footer.qrImage || footer.qrImage,
    },
    privacy: legalPage(privacy, v["privacy-policy"]),
    cookies: legalPage(cookies, v["cookie-policy"]),
  };
}

/*
 * The manifest the panel builds its editor from (POST /api/v1/manifest).
 * Every field's default is today's copy, so a first push seeds the panel
 * with exactly what the page shows.
 */
export function buildManifest() {
  return { groups: SECTION_GROUPS, sections: SECTIONS };
}
