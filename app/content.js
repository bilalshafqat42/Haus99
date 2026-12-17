/*
 * All copy, figures and image paths for the HAUS 99 page, in one place.
 *
 * Images in /public/images are low-resolution stand-ins cut from the Figma
 * export. Replace them with the full-resolution renders, keeping the same
 * file names, or change the paths here.
 *
 * Anything marked "TO CONFIRM" was not in the design and must be checked by
 * Sales before launch.
 */

export const site = {
  name: "HAUS 99",
  phoneLabel: "800 REFINE (733463)",
  phoneHref: "tel:800733463",
  email: "sales@refinedubai.com",
  address: "Office 4701, Floor 47, Ubora Tower, Marasi Drive, Business Bay, Dubai",
  // TO CONFIRM: swap for the brochure PDF; until then it opens the register form
  brochureHref: "#register",
  // The brochure PDF, downloaded once the register form is sent
  brochureFile: "/haus-99-brochure.pdf",
  privacyHref: "/privacy", // draft wording: TO CONFIRM with Legal (see privacy below)
  mapsHref: "https://www.google.com/maps/search/?api=1&query=25.03889100969974%2C55.180593172505176", // the HAUS 99 plot
};

export const nav = [
  { label: "Residences", href: "#residences" },
  { label: "Amenities", href: "#amenities" },
  { label: "Location", href: "#location" },
  { label: "Payment plan", href: "#payment-plan" },
];

export const hero = {
  title: "A Collection Apart",
  text: "Shaped by sweeping glass facades, generous natural light and an intimate architectural character.",
  tags: ["99 Residences", "Jumeirah Village Triangle", "Handover Q4 2028"],
  image: "/images/facade-south.jpg", // TO CONFIRM: the hero render in the design is a different view
};

export const stats = [
  { value: "99", label: "Private residences" },
  { value: "318 – 3,263", label: "Sq ft" },
  { value: "Q4 2028", label: "Completion" },
  { value: "30 / 70", label: "Payment plan" },
  { value: "AED 594,000", label: "Studios from" },
];

export const intro = {
  title: "A Collection Apart",
  eyebrow: "Jumeirah Village Triangle",
  // A blank line starts a new paragraph
  text: [
    "A private collection of just 99 distinguished residences, HAUS 99 introduces a refined expression of contemporary living to Jumeirah Village Triangle.",
    "Shaped by sweeping glass facades, generous natural light, and an intimate architectural character, the design gracefully bridges interior spaces with the surrounding green landscape, establishing an address of quiet elegance and enduring style.",
    "The portfolio is exceptionally versatile, from meticulously crafted studios and flexible one and two-bedroom apartments to exclusive three- and four-bedroom duplexes and townhouses.",
    "Across two dedicated levels, an elite suite of amenities completes an environment built for effortless, elevated living.",
  ].join("\n\n"),
};

export const project = {
  eyebrow: "The project",
  title: "Just 99. Each with more to offer.",
  // Slide 1's caption is from the Figma. TO CONFIRM: 2 to 5 describe the stand-in images
  slides: [
    { image: "/images/facade-south.jpg", caption: "Sweeping Glass Facades" },
    { image: "/images/amenity-pool.jpg", caption: "The Rooftop Pool" },
    { image: "/images/amenity-podium.jpg", caption: "The Landscaped Podium" },
    { image: "/images/amenity-lobby.jpg", caption: "The Double-Height Lobby" },
    { image: "/images/residence-bedroom.jpg", caption: "A Residence Interior" },
  ],
};

// Each type's own render where there is one; the rest share the bedroom render
const RESIDENCE_IMAGES = {
  Studio: "/images/residence-studio.webp",
  "1 Bedroom": "/images/residence-1br.webp",
  "2 Bedroom": "/images/residence-2br.webp",
};
const SHARED_RESIDENCE_IMAGE = "/images/residence-bedroom.jpg";

/** The image for a residence type: an uploaded one wins, then the type's own render, then the shared one. */
export function residenceImage(name, image) {
  if (image && image !== SHARED_RESIDENCE_IMAGE) return image;
  return RESIDENCE_IMAGES[name] ?? SHARED_RESIDENCE_IMAGE;
}

export const residences = {
  eyebrow: "The residences",
  title: "A home for every chapter",
  text: "Meticulously proportioned studios, flexible one and two bedroom apartments, some with adaptable sunrooms, and exclusive multi-bedroom duplexes and townhouses. Every home is crafted to feel bright, airy and inherently expansive, balancing a bold modern aesthetic with private, relaxed comfort.",
  linkLabel: "See every residence type",
  // TO CONFIRM: where this link should go (a floor-plan page or brochure); for now the enquiry form
  linkHref: "#register",
  // Studio, 1 and 2 Bedroom figures are from the Figma. TO CONFIRM: types 4 to 9 need Sales sign-off.
  items: [
    { name: "Studio", kind: "Apartment", price: "AED 594,000", size: "318 sq ft" },
    { name: "1 Bedroom", kind: "Apartment", price: "AED 1,041,000", size: "668 sq ft" },
    { name: "2 Bedroom", kind: "Apartment", price: "AED 1,623,000", size: "1,124 sq ft" },
    { name: "1 Bedroom + Sunroom", kind: "Apartment", price: "Price on request", size: "Size TBC" },
    { name: "2 Bedroom + Sunroom", kind: "Apartment", price: "Price on request", size: "Size TBC" },
    { name: "2 Bedroom Duplex", kind: "Duplex", price: "Price on request", size: "Size TBC" },
    { name: "3 Bedroom Duplex", kind: "Duplex", price: "Price on request", size: "Size TBC" },
    { name: "3 Bedroom", kind: "Townhouse", price: "Price on request", size: "Size TBC" },
    { name: "4 Bedroom", kind: "Townhouse", price: "Price on request", size: "3,263 sq ft" },
  ].map((item) => ({ ...item, image: residenceImage(item.name) })),
};

export const paymentPlan = {
  eyebrow: "Payment plan",
  title: "30 / 70",
  // A line break in the text is kept on the page
  text: "30% during construction, 70% on handover.\nCompletion is scheduled for the fourth quarter of 2028.",
  steps: [
    { label: "On booking", value: "10%" },
    { label: "After 1 month from booking", value: "10%" },
    { label: "After 6 months from booking", value: "5%" },
    { label: "After 12 months from booking", value: "5%" },
    { label: "On completion", value: "70%" },
  ],
};

export const amenities = {
  eyebrow: "Amenities",
  title: "An Invitation to Enjoy More",
  text: "Spanning two thoughtfully curated levels, the amenity collection extends your living space into an effortless world of leisure, wellness and quiet connection.",
  // TO CONFIRM: the design counts five amenities but only three are visible
  items: [
    { title: "Infinity Pool", text: "A rooftop pool and sun deck with the skyline beyond.", image: "/images/amenity-pool.jpg" },
    { title: "Landscaped Podium", text: "Gardens, a yoga deck and a sunken fire pit lounge.", image: "/images/amenity-podium.jpg" },
    { title: "Double-Height Lobby", text: "An attended arrival with direct lift access.", image: "/images/amenity-lobby.jpg" },
  ],
};

export const location = {
  eyebrow: "The location",
  title: "The city within reach",
  text: "Jumeirah Village Triangle, minutes from Al Khail Road and Sheikh Mohammed Bin Zayed Road.",
  // Map pins are [latitude, longitude], as copied from Google Maps. Icons:
  // road, shopping, marina, palm, landmark (drawn in LocationExplorer.js).
  // The HAUS 99 plot. With coords set to null the map has no project pin.
  project: { name: "HAUS 99", coords: [25.03889100969974, 55.180593172505176] },
  distances: [
    { place: "Al Khail Road", time: "2 min", icon: "road", coords: [25.048692, 55.196031] }, // nearest point on the road to the plot
    { place: "Skylight Mall", time: "5 min", icon: "shopping", coords: [25.05220475077663, 55.19403134270324] },
    { place: "Dubai Marina", time: "15 min", icon: "marina", coords: [25.076575281854, 55.141980754341] },
    { place: "Palm Jumeirah", time: "15 min", icon: "palm", coords: [25.113030737131165, 55.140837986652095] },
    { place: "Mall of the Emirates", time: "18 min", icon: "shopping", coords: [25.118310977062507, 55.201187353829226] },
    { place: "Burj Khalifa", time: "22 min", icon: "landmark", coords: [25.197468800417575, 55.27490210964941] },
  ],
};

export const developers = {
  // Logo files in public/brand; replaceable in the panel (The developers).
  hausenLogo: "/brand/hausen-dark.png",
  hausenLogoLight: "/brand/hausen-white.png",
  refineLogo: "/brand/refine-dark.svg",
  eyebrow: "The developers",
  title: "Vision. Discipline. Delivery.",
  refine:
    "Delivered as Refine's turnkey project, HAUS 99 reflects a commitment to execution excellence under a single platform. Refine is a UAE-based development management company overseeing the entire real estate lifecycle, from land acquisition and feasibility through construction oversight, sales and post-handover administration.",
  hausen:
    "A boutique developer of residential and commercial addresses defined by architectural integrity and timeless design. Established in 2015 and backed by an alliance of seven private companies across Georgia, Romania and Dubai, Hausen pairs development with construction, engineering and logistics.",
};

export const enquiry = {
  eyebrow: "Register your interest",
  title: "Speak to the sales team",
  text: "Leave your details and we will call you back with availability, the full price list and the floor-plan set.",
};

export const footer = {
  blurb: "A collection of 99 private residences in Jumeirah Village Triangle, Dubai.",
  explore: [
    { label: "The collection", href: "#collection" },
    { label: "Residences", href: "#residences" },
    { label: "Amenities", href: "#amenities" },
    { label: "Location", href: "#location" },
    { label: "Payment", href: "#payment-plan" },
  ],
  // TO CONFIRM: the terms and cookie pages do not exist yet
  legal: [
    { label: "Privacy policy", href: "/privacy" },
    { label: "Terms of use", href: "#" },
    { label: "Cookie notice", href: "#" },
  ],
  copyright: "© 2026 Refine and Hausen Developments",
  // From the DLD advertising permit (Trakheesi), as printed in the brochure.
  // The QR code is the image DLD issued with the permit; never make one up.
  permitNumber: "180060",
  reraNumber: "", // TO CONFIRM: shown once set
  qrImage: "/brand/dld-permit-qr.svg",
};

/*
 * The privacy policy page (/privacy). DRAFT, written from what this site
 * actually collects: TO CONFIRM with Refine's legal counsel (UAE PDPL)
 * before it is relied on. Plain text only; each section is a heading and
 * its paragraphs, editable in the panel.
 */
export const privacy = {
  title: "Privacy policy",
  updated: "Last updated: December 2026",
  intro:
    "This policy explains how Refine and Hausen Developments (\"we\") collect and use personal information through the HAUS 99 website, in line with the UAE Personal Data Protection Law (Federal Decree-Law No. 45 of 2021).",
  sections: [
    {
      heading: "What we collect",
      text: "When you register your interest, we collect your name, email address and mobile number.\nWhen you use the chat, we collect what you choose to share: whether you are a buyer, investor or broker, your name, phone number, email address, preferred residence type, budget and, if you book one, a call-back time.\nWe also receive basic technical information, such as your IP address and browser type, which our hosting and security providers use to deliver the site and protect it from abuse.",
    },
    {
      heading: "How we use it",
      text: "We use your details to respond to your enquiry, to send you the information you ask for (such as the brochure, floor plans and payment plan), to arrange a call at the time you choose, and to keep you informed about HAUS 99. We do not sell your personal information.",
    },
    {
      heading: "Who we share it with",
      text: "Your details are shared with the Refine sales team and, where relevant, Hausen Developments, so they can assist you. We also use service providers who host and secure this website and store enquiries on our behalf. They may only use your information to provide those services to us.",
    },
    {
      heading: "Cookies and analytics",
      text: "This site may use analytics tools to understand how visitors use it, so we can improve it. These tools may set cookies in your browser. You can block or delete cookies in your browser settings at any time.",
    },
    {
      heading: "How long we keep it",
      text: "We keep your information for as long as needed to respond to your enquiry and to follow up on your interest in HAUS 99, and as required by law. After that, it is deleted or anonymised.",
    },
    {
      heading: "Your rights",
      text: "You can ask to see the personal information we hold about you, to correct it, to delete it, or to stop receiving marketing from us. To do so, email sales@refinedubai.com. We will respond within the time required by law.",
    },
    {
      heading: "Contact us",
      text: "Refine, Office 4701, Floor 47, Ubora Tower, Marasi Drive, Business Bay, Dubai.\nsales@refinedubai.com · 800 REFINE (733463)",
    },
  ],
};
