/*
 * The chat widget's script and settings, adapted from the Oceara Parkview
 * site's chat, with the same flow as the Movenpick site's chat (steps,
 * order, branching and close screens). English only. The unit types come from the residences list
 * (panel-editable), so the chat always offers what the page shows.
 */

export const PROJECT_NAME = "HAUS 99";
export const HEADER_SUBTITLE = "by Refine";

// The Refine sales line, also on WhatsApp. NEXT_PUBLIC_HAUS99_WHATSAPP_NUMBER in Render overrides it.
export const DEFAULT_WHATSAPP_NUMBER = "97143300299";
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_HAUS99_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, "");
export const CALL_NUMBER_OVERRIDE = process.env.NEXT_PUBLIC_HAUS99_CALL_NUMBER || "";
// Staging demo only (the lead API answers demo: true): a dummy number so the
// WhatsApp button can be shown before the real one is set
export const DEMO_WHATSAPP_NUMBER = "971500000000";

/*
 * The country picker beside the phone field (a native select, in place of
 * Oceara's react-phone-number-input). The usual markets first, then the
 * rest alphabetically; "Other" lets the visitor type any code themselves.
 */
export const PHONE_COUNTRIES = [
  { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "SA", name: "Saudi Arabia", dial: "+966" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "IN", name: "India", dial: "+91" },
  { code: "RU", name: "Russia", dial: "+7" },
  { code: "EG", name: "Egypt", dial: "+20" },
  { code: "AU", name: "Australia", dial: "+61" },
  { code: "BH", name: "Bahrain", dial: "+973" },
  { code: "CA", name: "Canada", dial: "+1" },
  { code: "CN", name: "China", dial: "+86" },
  { code: "FR", name: "France", dial: "+33" },
  { code: "DE", name: "Germany", dial: "+49" },
  { code: "IR", name: "Iran", dial: "+98" },
  { code: "IT", name: "Italy", dial: "+39" },
  { code: "JO", name: "Jordan", dial: "+962" },
  { code: "KZ", name: "Kazakhstan", dial: "+7" },
  { code: "KW", name: "Kuwait", dial: "+965" },
  { code: "LB", name: "Lebanon", dial: "+961" },
  { code: "NL", name: "Netherlands", dial: "+31" },
  { code: "NG", name: "Nigeria", dial: "+234" },
  { code: "OM", name: "Oman", dial: "+968" },
  { code: "PK", name: "Pakistan", dial: "+92" },
  { code: "PH", name: "Philippines", dial: "+63" },
  { code: "QA", name: "Qatar", dial: "+974" },
  { code: "ZA", name: "South Africa", dial: "+27" },
  { code: "ES", name: "Spain", dial: "+34" },
  { code: "CH", name: "Switzerland", dial: "+41" },
  { code: "TR", name: "Türkiye", dial: "+90" },
  { code: "UA", name: "Ukraine", dial: "+380" },
  { code: "US", name: "United States", dial: "+1" },
];
export const PINNED_PHONE_COUNT = 6;
export const DEFAULT_COUNTRY = "AE";

/*
 * Which country the phone step starts on, as on the Movenpick site, without
 * asking the visitor for anything: the device time zone, then the region in
 * the browser's language list (en-GB is GB), then the UAE. Only countries in
 * the picker; the visitor can always change it.
 */
const TIME_ZONE_COUNTRIES = {
  "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Europe/London": "GB", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN",
  "Europe/Moscow": "RU", "Africa/Cairo": "EG", "Australia/Sydney": "AU", "Australia/Melbourne": "AU",
  "Australia/Brisbane": "AU", "Australia/Perth": "AU", "Asia/Bahrain": "BH", "America/Toronto": "CA",
  "America/Vancouver": "CA", "Asia/Shanghai": "CN", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Asia/Tehran": "IR",
  "Europe/Rome": "IT", "Asia/Amman": "JO", "Asia/Almaty": "KZ", "Asia/Kuwait": "KW", "Asia/Beirut": "LB",
  "Europe/Amsterdam": "NL", "Africa/Lagos": "NG", "Asia/Muscat": "OM", "Asia/Karachi": "PK", "Asia/Manila": "PH",
  "Asia/Qatar": "QA", "Africa/Johannesburg": "ZA", "Europe/Madrid": "ES", "Europe/Zurich": "CH",
  "Europe/Istanbul": "TR", "Europe/Kyiv": "UA", "Europe/Kiev": "UA", "America/New_York": "US",
  "America/Chicago": "US", "America/Denver": "US", "America/Phoenix": "US", "America/Los_Angeles": "US",
};

const knownCountry = (code) => (PHONE_COUNTRIES.some((country) => country.code === code) ? code : null);

export function pickPhoneCountry({ timeZone, languages = [], fallback = DEFAULT_COUNTRY } = {}) {
  const fromZone = knownCountry(TIME_ZONE_COUNTRIES[timeZone]);
  if (fromZone) return fromZone;
  for (const tag of languages) {
    const match = /^[a-z]{2,3}(?:-[A-Za-z]{4})?-([A-Za-z]{2})$/i.exec(String(tag).trim());
    const fromLanguage = match && knownCountry(match[1].toUpperCase());
    if (fromLanguage) return fromLanguage;
  }
  return fallback;
}

/** The same, reading this device; the UAE on the server. */
export function detectPhoneCountry() {
  if (typeof window === "undefined") return DEFAULT_COUNTRY;
  let timeZone;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }
  return pickPhoneCountry({ timeZone, languages: navigator.languages ?? [navigator.language] });
}

/** The full number from the picker and the local part ("Other" expects the code typed in). */
export function joinPhone(countryCode, local) {
  const trimmed = local.trim();
  const country = PHONE_COUNTRIES.find((item) => item.code === countryCode);
  if (!country) return trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
  return `${country.dial} ${trimmed.replace(/^0+/, "")}`;
}

/** 7 to 15 digits in all (E.164), with a plus and nothing but digits, spaces, brackets and dashes. */
export function validFullPhone(value) {
  const digits = value.replace(/\D/g, "").length;
  return /^\+[0-9 ()-]{7,22}$/.test(value) && digits >= 7 && digits <= 15;
}

// The short pause with a typing indicator before each reply (none with reduced motion)
export const TYPING_MS = 550;

/* Two characters and at least one letter, in any script (as Movenpick). */
export function validName(value) {
  return value.trim().length >= 2 && /\p{L}/u.test(value);
}

/*
 * The chat opens by itself this long after the page loads, once, unless the
 * visitor has already opened or closed it, is typing, or the cookie notice
 * is still up (Movenpick waits for the cookie answer the same way).
 */
export const AUTO_OPEN = { delaySeconds: 6 };

export const TEASER = {
  enabled: true,
  delaySeconds: 15,
  scrollPercent: 40,
  // Shown once per visit, then it fades away by itself after this long
  visibleSeconds: 8,
  text: "Would you like the HAUS 99 payment plan?",
};

/*
 * Dubai working week, 9am to 5pm Monday to Friday: the Refine sales hours
 * the Movenpick chat uses. They only decide between "call now" and a
 * call-back; the hours themselves are never shown on the site.
 */
export const BUSINESS_HOURS = {
  timezone: "Asia/Dubai",
  workdays: [1, 2, 3, 4, 5],
  start: "09:00",
  end: "17:00",
};

export const ROLES = [
  { id: "buyer", label: "Buyer or investor" },
  { id: "broker", label: "Broker or agent" },
];

export const SEARCH_STAGES = [
  { id: "actively_looking", label: "Actively looking and ready to book", brokerLabel: "Yes, actively closing" },
  { id: "shortlisting", label: "Shortlisting options", brokerLabel: "Yes, shortlisting for them" },
  { id: "gathering_info", label: "Gathering information", brokerLabel: "Building my knowledge" },
  { id: "not_planning", label: "Not planning yet", brokerLabel: "Just registering" },
];

/*
 * Around HAUS 99's prices: studios from AED 595,000, one bedrooms from
 * AED 1,041,000, two bedrooms from AED 1,626,000, duplexes and townhouses
 * from AED 3,037,000.
 */
export const BUDGET_BRACKETS = [
  { id: "500k_1m", label: "AED 500K to 1M" },
  { id: "1m_1_5m", label: "AED 1M to 1.5M" },
  { id: "1_5m_2_5m", label: "AED 1.5M to 2.5M" },
  { id: "2_5m_plus", label: "AED 2.5M and above" },
];

/** The residence types as chat choices; townhouses say so. */
export function unitTypesFrom(items = []) {
  return items
    .filter((item) => item?.name)
    .map((item) => {
      const label = item.kind === "Townhouse" && !/townhouse/i.test(item.name) ? `${item.name} Townhouse` : item.name;
      return { id: label, label };
    });
}

const CLOSE_RULES = {
  inHours: { actively_looking: "talk_now", shortlisting: "talk_now", gathering_info: "nurture", not_planning: "nurture" },
  outOfHours: { actively_looking: "schedule", shortlisting: "schedule", gathering_info: "nurture", not_planning: "nurture" },
};

export function getCloseVariant(searchStage, inHours) {
  return (inHours ? CLOSE_RULES.inHours : CLOSE_RULES.outOfHours)[searchStage] ?? "nurture";
}

export const BUTTON_ORDER_BY_STAGE = {
  actively_looking: ["call", "whatsapp"],
  shortlisting: ["whatsapp", "call"],
};

export const SLOT_WINDOWS = [
  { id: "morning", label: "10am to 12pm" },
  { id: "afternoon", label: "3pm to 5pm" },
];

// Refine-wide links for agents (not specific to any one project)
export const BROKER_LINKS = [
  { label: "Agency registration", url: "https://bit.ly/Refine_Agency_Registration" },
  { label: "All Refine projects", url: "https://portfolio.refinedubai.com/" },
];

export const WHATSAPP_TEMPLATES = {
  hot: "Hi, I'm {{first_name}}. I'm interested in a {{unit_type_label}} at HAUS 99 and ready to move. #HAUS99",
  nurture: "Hi, I'm {{first_name}}. Please send me the HAUS 99 brochure and payment plan. #HAUS99",
  hot_broker: "Hi, I'm {{first_name}} from {{company}}. I have a client for a {{unit_type_label}} at HAUS 99. #HAUS99PARTNER",
  nurture_broker: "Hi, I'm {{first_name}} from {{company}}. Please send me the HAUS 99 broker pack. #HAUS99PARTNER",
};

export const STRINGS = {
  agentName: "Refine",
  onlineBadge: "We are online",
  offlineBadge: "Leave us a message",
  closeChatAria: "Close chat",
  dismissTeaserAria: "Dismiss",
  openChatAria: "Open chat",
  minimiseChatAria: "Minimise chat",
  toggleHoverLabel: "Talk to us",

  greetingTitle: "Hello, and welcome to HAUS 99 by Refine.",
  greetingSubtitle:
    "Answer a few quick questions and we will send you prices, the payment plan and a direct line to our team. It takes under a minute.",
  roleQuestion: "I am here as a:",

  stageQuestion: "What best describes your current buying intent?",
  stageQuestionBroker: "Do you have a client for HAUS 99 right now?",
  bedroomsQuestion: "Which home are you interested in?",
  bedroomsQuestionBroker: "Which homes are your clients asking for?",
  budgetQuestion: "What is your budget?",
  budgetQuestionBroker: "What is your client's typical budget?",

  companyQuestion: "What is your company name?",
  companyPlaceholder: "Company name",
  companyError: "Please enter your company name.",

  nameQuestion: "What is your first name?",
  lastNameQuestion: "And your last name?",
  firstNameFieldLabel: "First name",
  lastNameFieldLabel: "Last name",
  firstNamePlaceholder: "First name",
  lastNamePlaceholder: "Last name",
  nameError: "Please enter your name (at least 2 letters).",

  phoneQuestion: "And your phone number?",
  phoneFieldLabel: "Phone number",
  phonePlaceholder: "50 123 4567",
  phoneCountryLabel: "Country code",
  phoneOtherCountry: "Other (type the code)",
  typingLabel: "HAUS 99 is typing",
  phoneError: "That number does not look complete. Please check the country code and number.",
  continueCta: "Continue",

  consentText: "I agree to be contacted by Refine about HAUS 99.",
  consentError: "Please tick the box to agree to be contacted.",

  emailQuestion: "And your email address:",
  emailPlaceholder: "name@email.com",
  emailError: "Please enter a valid email address.",

  submittingText: "Sending your details",
  thanksLine: "Thank you, {{first_name}}. We have your details.",

  talkNowText: "Our team is online now, so you can get your answers straight away.",
  talkNowTextBroker: "Our team is online now for availability, prices and commission details.",
  callButtonLabel: "Call now",
  whatsappButtonLabel: "WhatsApp",

  scheduleText: "Our team will call you back. When suits you best?",
  slotAnytimeLabel: "Any time",
  slotConfirmText: "Booked. We will call you {{slot_label}}.",
  scheduleWhatsappLabel: "Message us on WhatsApp",

  nurtureText: "We will send you the HAUS 99 brochure and payment plan on WhatsApp.",
  nurtureTextBroker: "We will send you the broker pack, with the brochure, payment plan and registration link, on WhatsApp.",
  nurtureTextNoWhatsapp: "Our team will send you the HAUS 99 brochure and payment plan shortly.",
  nurtureWhatsappLabel: "Get it on WhatsApp",
  nurtureWhatsappLabelBroker: "Get the broker pack",

  referenceLabel: "Reference:",
  startNewEnquiry: "Start a new enquiry",

  errorTitle: "Not sent yet",
  errorFallback: "We could not send your details. Please try again.",
  tryAgain: "Try again",
  editDetails: "Edit details",

  metaBot: "Refine",
  metaVisitor: "You",
};

export function findLabel(items, id) {
  return items.find((entry) => entry.id === id)?.label ?? id;
}

export function fillTemplate(template, values) {
  return Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{{${key}}}`, value ?? ""), template);
}

export function createWhatsAppLink({ number, templateKey, lead }) {
  const message = fillTemplate(WHATSAPP_TEMPLATES[templateKey] ?? "", {
    first_name: lead.firstName,
    unit_type_label: lead.unitTypeLabel,
    company: lead.company,
  });
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function partsInTimeZone(timeZone, date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { weekday, minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
}

const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function isWithinBusinessHours(config = BUSINESS_HOURS, date = new Date()) {
  const { weekday, minutes } = partsInTimeZone(config.timezone, date);
  return config.workdays.includes(weekday) && minutes >= toMinutes(config.start) && minutes < toMinutes(config.end);
}

/*
 * When a call-back slot falls: "today" before office hours on a working day,
 * "tomorrow" when that is a working day, otherwise the next working day's
 * name ("on Monday"), so a Friday evening visitor is not promised Saturday.
 */
export function nextWorkingDayLabel(config = BUSINESS_HOURS, date = new Date()) {
  const { weekday, minutes } = partsInTimeZone(config.timezone, date);
  if (config.workdays.includes(weekday) && minutes < toMinutes(config.start)) return "today";
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  for (let ahead = 1; ahead <= 7; ahead += 1) {
    const day = (weekday + ahead) % 7;
    if (config.workdays.includes(day)) return ahead === 1 ? "tomorrow" : `on ${names[day]}`;
  }
  return "tomorrow";
}
