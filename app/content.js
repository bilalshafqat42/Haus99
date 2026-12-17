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
  phoneLabel: "+971 4 330 0299",
  phoneHref: "tel:+97143300299",
  email: "sales@refinedubai.com",
  address: "4701, Floor 47, Ubora Tower\nMarasi Drive, Business Bay, Dubai", // two lines in the footer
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
  image: "/images/hero.webp", // the full-size hero render (2784px) from Marketing
};

export const stats = [
  { value: "99", label: "Private residences" },
  { value: "318 – 3,263", label: "Sq ft" },
  { value: "Q4 2028", label: "Completion" },
  { value: "30 / 70", label: "Payment plan" },
  { value: "AED 595,000", label: "Studios from" },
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
  // The HAUS 99 renders (1920px); slide 1's caption is from the Figma
  slides: [
    { image: "/images/exterior.webp", caption: "Sweeping Glass Facades" },
    { image: "/images/amenity-pool.webp", caption: "The Rooftop Pool" },
    { image: "/images/amenity-podium.webp", caption: "The Landscaped Podium" },
    { image: "/images/lobby-reception.webp", caption: "The Double-Height Lobby" },
    { image: "/images/residence-bedroom.webp", caption: "A Residence Interior" },
  ],
};

// Each type's own render where there is one; the rest share the bedroom render
const RESIDENCE_IMAGES = {
  Studio: "/images/residence-studio.webp",
  "1 Bedroom": "/images/residence-1br.webp",
  "2 Bedroom": "/images/residence-2br.webp",
};
// A HAUS 99 bedroom render at full size (it replaced a 378px crop from the Figma)
const SHARED_RESIDENCE_IMAGE = "/images/residence-bedroom.webp";
const OLD_SHARED_IMAGES = [SHARED_RESIDENCE_IMAGE, "/images/residence-bedroom.jpg"];

/** The image for a residence type: an uploaded one wins, then the type's own render, then the shared one. */
/*
 * The low-resolution stand-ins cut from the Figma, and the render now in
 * their place. Saved panel copies still naming a stand-in get the render.
 */
export const STAND_IN_IMAGES = {
  slides: {
    "/images/facade-south.jpg": "/images/exterior.webp",
    "/images/amenity-pool.jpg": "/images/amenity-pool.webp",
    "/images/amenity-podium.jpg": "/images/amenity-podium.webp",
    "/images/amenity-lobby.jpg": "/images/lobby-reception.webp",
  },
  amenities: {
    "/images/amenity-pool.jpg": "/images/amenity-infinity-pool.webp",
    "/images/amenity-podium.jpg": "/images/amenity-landscape-podium.webp",
    "/images/amenity-lobby.jpg": "/images/amenity-lobby.webp",
    "/images/amenity-pool.webp": "/images/amenity-infinity-pool.webp",
    "/images/amenity-garden.webp": "/images/amenity-landscape-podium.webp",
    "/images/lobby.webp": "/images/amenity-lobby.webp",
  },
};

export function residenceImage(name, image) {
  if (image && !OLD_SHARED_IMAGES.includes(image)) return image;
  return RESIDENCE_IMAGES[name] ?? SHARED_RESIDENCE_IMAGE;
}

export const residences = {
  eyebrow: "The residences",
  title: "A home for every chapter",
  text: "Meticulously proportioned studios, flexible one and two bedroom apartments, some with adaptable sunrooms, and exclusive multi-bedroom duplexes and townhouses. Every home is crafted to feel bright, airy and inherently expansive, balancing a bold modern aesthetic with private, relaxed comfort.",
  linkLabel: "See every residence type",
  // TO CONFIRM: where this link should go (a floor-plan page or brochure); for now the enquiry form
  linkHref: "#register",
  // Starting prices and sizes from Marketing (99 homes: 48 studios, 12 one
  // bedrooms, 24 one bedrooms + sunroom, 3 two bedrooms, 3 two bedrooms +
  // maid, 1 + 1 duplexes, 4 + 3 townhouses)
  items: [
    { name: "Studio", kind: "Apartment", price: "AED 595,000", size: "318 sq ft" },
    { name: "1 Bedroom", kind: "Apartment", price: "AED 1,041,000", size: "668 sq ft" },
    { name: "1 Bedroom + Sunroom", kind: "Apartment", price: "AED 1,216,000", size: "863 sq ft" },
    { name: "2 Bedroom", kind: "Apartment", price: "AED 1,626,000", size: "1,124 sq ft" },
    { name: "2 Bedroom + Maid", kind: "Apartment", price: "AED 1,668,000", size: "1,086 sq ft" },
    { name: "3 BHK Duplex + Maid", kind: "Duplex", price: "AED 3,037,000", size: "2,308 sq ft" },
    { name: "4 BHK Duplex + Maid", kind: "Duplex", price: "AED 3,508,000", size: "2,601 sq ft" },
    { name: "3 BHK Townhouse + Maid", kind: "Townhouse", price: "AED 3,325,000", size: "2,244 sq ft" },
    { name: "4 BHK Townhouse + Maid", kind: "Townhouse", price: "AED 3,777,000", size: "2,803 sq ft" },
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
  // Headings from the image names in public/amenities. TO CONFIRM with
  // Marketing: the Gym and Open-Air Cinema lines are drafts.
  items: [
    { title: "Infinity Pool", text: "A rooftop pool and sun deck with the skyline beyond.", image: "/images/amenity-infinity-pool.webp" },
    { title: "Landscape Podium", text: "Gardens, a yoga deck and a sunken fire pit lounge.", image: "/images/amenity-landscape-podium.webp" },
    { title: "Open-Air Cinema", text: "Films under the stars, a few steps from home.", image: "/images/amenity-open-air-cinema.webp" },
    { title: "Gym", text: "A fully equipped gym for everyday training.", image: "/images/amenity-gym.webp" },
    { title: "Lobby", text: "An attended arrival with direct lift access.", image: "/images/amenity-lobby.webp" },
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
  // The brochure's Key Destinations (page 07), in its order and with its
  // times. `art`: the brochure's gold landmark drawing, shown on the map.
  distances: [
    { place: "Al Khail Road", time: "2 min", icon: "road", coords: [25.048692, 55.196031] }, // nearest point on the road to the plot
    { place: "Sheikh Mohammed Bin Zayed Road", time: "3 min", icon: "road", coords: [25.037554, 55.181726] }, // nearest point on the road to the plot
    { place: "Skylight Mall", time: "5 min", icon: "shopping", coords: [25.05220475077663, 55.19403134270324] },
    { place: "Sunmarke School", time: "8 min", icon: "school", coords: [25.04700488, 55.19327862] },
    { place: "Mediclinic Springs", time: "9 min", icon: "health", coords: [25.05456752, 55.17056096] },
    { place: "Dubai Marina", time: "15 min", icon: "marina", coords: [25.076575281854, 55.141980754341] },
    { place: "Palm Jumeirah", time: "15 min", icon: "palm", coords: [25.113030737131165, 55.140837986652095] },
    { place: "Mall of the Emirates", time: "18 min", icon: "shopping", coords: [25.118310977062507, 55.201187353829226], art: "/images/map/mall-of-the-emirates.png" },
    { place: "Burj Al Arab", time: "18 min", icon: "landmark", coords: [25.1412978, 55.1853437], art: "/images/map/burj-al-arab.png" },
    { place: "Burj Khalifa", time: "22 min", icon: "landmark", coords: [25.197468800417575, 55.27490210964941], art: "/images/map/burj-khalifa.png" },
    { place: "Al Maktoum International Airport", time: "25 min", icon: "plane", coords: [24.88463541, 55.15947933], art: "/images/map/airport.png", fit: false }, // far south: left out of the opening view, as in the brochure
    { place: "Dubai International Airport", time: "29 min", icon: "plane", coords: [25.25154053, 55.36830891], art: "/images/map/airport.png" },
  ],
};

export const developers = {
  // Logo files in public/brand; replaceable in the panel (The developers).
  // Vector logos: sharp at every size (the PNGs were 276px wide and blurred)
  hausenLogo: "/brand/hausen-dark.svg",
  hausenLogoLight: "/brand/hausen-white.svg",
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
  // Terms of use is hidden until approved wording exists; "Manage cookies"
  // is added after these by the footer.
  legal: [
    { label: "Privacy policy", href: "/privacy" },
    { label: "Cookie policy", href: "/cookies" },
  ],
  copyright: "© 2026 Refine and Hausen Developments",
  // From the DLD advertising permit (Trakheesi), as printed in the brochure.
  // The QR code is the image DLD issued with the permit; never make one up.
  permitNumber: "180060",
  reraNumber: "4585",
  qrImage: "/brand/dld-permit-qr.svg",
};

/*
 * Legal pages. Each section is a heading and its text, editable in the
 * panel. In the text, each line is a paragraph; a line starting "- " is a
 * bullet point and one starting "### " a smaller heading.
 *
 * Privacy policy: the Meriden Gate wording (Refine Project Management LLC,
 * the same company), as asked, with the project name changed to HAUS 99.
 * TO CONFIRM with Legal that Refine Project Management LLC is the right
 * entity for HAUS 99 (developed by Hausen Developments).
 */
export const privacy = {
  title: "Privacy Policy",
  updated: "Last updated: 17 December 2026",
  intro: "",
  sections: [
    {
      heading: "1. About Us",
      text: "Refine Project Management LLC, a company registered and operating in the United Arab Emirates, is the project manager for HAUS 99 (the “Project”) hosted on the Website.\nWe are responsible for the collection, usage and protection of your personal data when you access or use the Website.",
    },
    {
      heading: "2. Interpretation and Definitions",
      text: "### Interpretation\nWords and phrases beginning with a capital letter have defined meanings. These definitions apply equally whether used in singular or plural.\n### Definitions\nFor the purposes of this Privacy Policy:\n- Account means an account created by You to access parts of the Website.\n- Company (also referred to as “we”, “us”, “our”) refers to Refine Project Management LLC.\n- Country means United Arab Emirates.\n- Device means any device (computer, tablet, mobile phone) used to access the Website.\n- Personal Data means any information that identifies or can identify an individual.\n- Service means the Website.\n- Service Provider means any third-party natural or legal person who processes the data on behalf of the Company.\n- Usage Data means data automatically collected when using the Website (for example: IP address, browser type, pages visited).\n- Website refers to the HAUS 99 website.\n- You means the individual or legal entity accessing or using the Website.",
    },
    {
      heading: "3. Collecting and Using Your Personal Data",
      text: "### Types of Data Collected\n### Personal Data\nWhen you use our Website, we may ask you to provide certain personal information to contact you or identify you. This may include (but is not limited to):\n- First name and last name\n- Email address\n- Phone number\n- Other contact information you provide when registering, enquiring or subscribing via the Website\n### Usage Data\nUsage Data is collected automatically when using the Website. This may include your Device’s IP address, browser type and version, pages of the Website visited, time and date of your visit, time spent on those pages, unique device identifiers and other diagnostic data.\nWhen accessing the Website via a mobile device, we may also collect information such as your mobile device unique ID, mobile operating system, the browser type, and other usage information.\n### Tracking Technologies and Cookies\nWe use cookies and similar tracking technologies (beacons, tags, scripts) to track the activity on our Website and store certain information. These technologies may include browser cookies, session cookies (deleted when you close your browser) or persistent cookies (remain on your device).\nThe cookies we use fall into the following categories:\n- Essential / Necessary Cookies: Required for the Website to function properly.\n- Functionality Cookies: Allow us to remember your preferences and enhance your experience.\n- Analytics / Performance Cookies: Help us monitor and improve how the Website is used.\n- Marketing Cookies: Used only with your consent, to measure our advertising and show you relevant offers.\nYou can change your cookie choices at any time from Manage cookies at the bottom of every page. Our Cookie Policy explains each category in more detail.\nYou can instruct your browser to refuse all cookies or indicate when a cookie is being sent; however, if you do not accept cookies, some parts of this Website may not be available to you.",
    },
    {
      heading: "4. Use of Your Personal Data",
      text: "We may use your Personal Data for the following purposes:\n- To provide and maintain the Service, including to monitor usage.\n- To contact you via email, phone or other methods about enquiries you have made, or information you have requested.\n- To provide you with news, special offers and general information about our products or services, unless you have opted out of receiving such information.\n- To manage your requests, registration, and other interactions with us.\n- For business transfers: in connection with a merger, acquisition, re-organisation, or sale of company assets.\n- For other purposes: such as analysing usage trends, improving the Website, marketing and enhancing user experience.",
    },
    {
      heading: "5. Disclosure of Your Personal Data",
      text: "We may disclose your Personal Data in the following situations:\n- With Service Providers: we may share your data with third parties who help us provide the Service, such as website hosting, analytics and marketing platforms.\n- For Business Transfers: if the Company is involved in a merger, acquisition or asset sale, your Personal Data may be transferred.\n- With Affiliates: we may share your data with our subsidiaries or related entities, which shall honour this Privacy Policy.\n- With Business Partners: to offer you certain goods, services or promotions.\n- With Your Consent: we may disclose your data for other purposes with your consent.\n- For Law Enforcement & Legal Obligations: we may disclose your data where required by law or to defend our rights.",
    },
    {
      heading: "6. Retention of Your Personal Data",
      text: "We will retain your Personal Data only as long as necessary to fulfil the purposes set out in this Privacy Policy, including to comply with legal obligations, resolve disputes and enforce agreements. Usage Data is generally retained for a shorter period unless required for security or maintenance.",
    },
    {
      heading: "7. Transfer of Your Personal Data",
      text: "Your information, including Personal Data, may be transferred to, and maintained on, computers located outside of your country of residence, where data protection laws may differ. By providing your information you consent to such transfer. We take all reasonable steps to ensure your data is treated securely and in accordance with this Privacy Policy.",
    },
    {
      heading: "8. Delete Your Personal Data",
      text: "You have the right to request deletion of your Personal Data that we have collected about you. If you have an Account on the Website, you may be able to delete or edit certain information via your profile settings. Alternatively, you can contact us at info@refinedubai.com to request data deletion or portability. Please note that we may retain some information where required by law or for legitimate business purposes.",
    },
    {
      heading: "9. Security of Your Personal Data",
      text: "We strive to use commercially acceptable means to protect your Personal Data. However, no method of transmission over the Internet or electronic storage is 100% secure. We cannot guarantee absolute security.",
    },
    {
      heading: "10. Children’s Privacy",
      text: "Our Service is not intended for any person under the age of 13. We do not knowingly collect Personal Data from children under 13. If you become aware that a child under 13 has provided us with personal information, please contact us so that we can delete it.",
    },
    {
      heading: "11. Links to Other Websites",
      text: "The Website may contain links to other sites that are not operated by us. If you click on a third-party link, you will be directed to that site and we strongly advise you to review that site’s Privacy Policy. We assume no responsibility for the content, privacy policies or practices of any third-party site.",
    },
    {
      heading: "12. Changes to this Privacy Policy",
      text: "We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on the Website and updating the “Last updated” date. You are advised to review this page periodically. Changes are effective when posted.",
    },
    {
      heading: "13. Contact Us",
      text: "If you have any questions about this Privacy Policy, you can contact us via:\n- Address: Floor 47, Ubora Tower, Marasi Drive, Business Bay, Dubai, United Arab Emirates.\n- Email: info@refinedubai.com\n- Telephone: +971 4 330 0299\n- UAE Toll-Free: 800 REFINE (800 733463)\n- WhatsApp: +971 4 330 0299",
    },
  ],
};

/*
 * Cookie policy (/cookies), written to match the banner and what this site
 * runs: no optional cookie is set until the visitor accepts it. TO CONFIRM
 * with Legal, and update the analytics and marketing lists if tags are
 * added in Google Tag Manager.
 */
export const cookies = {
  title: "Cookie Policy",
  updated: "Last updated: 17 December 2026",
  intro: "This Cookie Policy explains how the HAUS 99 website uses cookies and similar technologies, and how you can control them. It should be read with our Privacy Policy.",
  sections: [
    {
      heading: "1. What Cookies Are",
      text: "Cookies are small text files placed on your device when you visit a website. Similar technologies, such as local storage, tags and scripts, work in a comparable way. We refer to all of them as “cookies” in this policy.",
    },
    {
      heading: "2. How We Use Cookies",
      text: "When you first visit the Website, a banner asks for your choice. Only necessary cookies are used until you decide. Analytics and marketing cookies are used only if you accept them, and you can change your choice at any time.",
    },
    {
      heading: "3. The Cookies We Use",
      text: "### Necessary\nRequired for the Website to work and to keep it secure, for example remembering your cookie choice on your device and protecting the Website from abuse. These cannot be switched off.\n### Analytics\nUsed only with your consent. They help us understand how visitors use the Website, such as which pages are visited and for how long, so we can improve it. These may include Google Analytics cookies set through Google Tag Manager (for example _ga and _ga_*).\n### Marketing\nUsed only with your consent. They help us measure our advertising and show you more relevant adverts on other websites and platforms. These may be set by advertising partners such as Google and Meta.",
    },
    {
      heading: "4. Managing Your Choice",
      text: "You can change or withdraw your consent at any time from Manage cookies at the bottom of every page.\nYou can also block or delete cookies in your browser settings. If you block necessary cookies, some parts of the Website may not work as intended.",
    },
    {
      heading: "5. Changes to this Cookie Policy",
      text: "We may update this Cookie Policy from time to time. Changes are posted on this page with a new “Last updated” date.",
    },
    {
      heading: "6. Contact Us",
      text: "If you have any questions about this Cookie Policy, please contact us at info@refinedubai.com or call +971 4 330 0299.",
    },
  ],
};
