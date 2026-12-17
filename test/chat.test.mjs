import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";

import { POST as leadPOST, checkChatLead } from "../app/api/chat-lead/route.js";
import { POST as slotPOST } from "../app/api/chat-slot/route.js";
import {
  BUSINESS_HOURS,
  SLOT_WINDOWS,
  getCloseVariant,
  isWithinBusinessHours,
  joinPhone,
  nextWorkingDayLabel,
  pickPhoneCountry,
  unitTypesFrom,
  validFullPhone,
  validName,
} from "../app/components/chat/chatFlow.js";

/*
 * The chat widget: its lead and call-back slot endpoints (validation,
 * consent, where the lead goes) and the flow rules (close variant, office
 * hours, phone number). fetch is replaced, so nothing leaves the machine.
 */
const ENV_KEYS = ["CONTENT_API_URL", "CONTENT_API_TOKEN"];
const saved = {};
let calls;
let ipCounter = 0;

beforeEach(() => {
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
  calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    return { ok: true, status: 201 };
  };
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

function request(path, body) {
  return new Request(`https://haus99.example${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": `198.51.100.${(ipCounter++ % 250) + 1}` },
    body: JSON.stringify(body),
  });
}

const buyer = {
  intent: "buyer",
  search_stage: "actively_looking",
  unit_type: "1 Bedroom",
  budget_bracket: "500k_1m",
  first_name: "Test",
  last_name: "Visitor",
  phone: "+971 50 123 4567",
  email: "visitor@example.invalid",
  consent: true,
};

test("a complete buyer lead passes; consent is required", () => {
  assert.ok(checkChatLead(buyer).lead);
  assert.ok(checkChatLead({ ...buyer, consent: false }).error);
  assert.ok(checkChatLead({ ...buyer, consent: "true" }).error);
});

test("brokers must name their company", () => {
  assert.ok(checkChatLead({ ...buyer, intent: "broker" }).error);
  assert.equal(checkChatLead({ ...buyer, intent: "broker", company: "Example Realty" }).lead.company, "Example Realty");
});

test("unknown choices and bad contact details are refused", () => {
  assert.ok(checkChatLead({ ...buyer, intent: "investor" }).error);
  assert.ok(checkChatLead({ ...buyer, search_stage: "soon" }).error);
  assert.ok(checkChatLead({ ...buyer, budget_bracket: "10m" }).error);
  assert.ok(checkChatLead({ ...buyer, unit_type: "" }).error);
  assert.ok(checkChatLead({ ...buyer, email: "nope" }).error);
  assert.ok(checkChatLead({ ...buyer, phone: "123" }).error);
  assert.ok(checkChatLead({ ...buyer, first_name: "A" }).error);
});

test("without the panel configured, a valid lead shows no 'not open' message", async () => {
  const res = await leadPOST(request("/api/chat-lead", buyer));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).success, true);
});

test("a valid lead goes to the panel with the chat answers and a reference", async () => {
  process.env.CONTENT_API_URL = "https://panel.example";
  process.env.CONTENT_API_TOKEN = "test-token";
  const res = await leadPOST(request("/api/chat-lead", { ...buyer, utm_source: "google" }));
  assert.equal(res.status, 200);
  const result = await res.json();
  assert.match(result.reference, /^H99-[A-Z0-9]{4,12}-[A-F0-9]{4}$/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://panel.example/api/v1/leads");
  const sent = JSON.parse(calls[0].init.body);
  assert.equal(sent.source, "chat-widget");
  assert.equal(sent.formSource, "haus99-website");
  assert.equal(sent.userType, "buyer");
  assert.equal(sent.searchStage, "actively_looking");
  assert.equal(sent.unitType, "1 Bedroom");
  assert.equal(sent.budgetBracket, "500k_1m");
  assert.equal(sent.reference, result.reference);
  assert.equal(sent.utm_source, "google");
});

test("a lead without consent is refused and not sent", async () => {
  process.env.CONTENT_API_URL = "https://panel.example";
  process.env.CONTENT_API_TOKEN = "test-token";
  const res = await leadPOST(request("/api/chat-lead", { ...buyer, consent: false }));
  assert.equal(res.status, 422);
  assert.equal(calls.length, 0);
});

test("the honeypot is answered as a success but nothing is sent", async () => {
  process.env.CONTENT_API_URL = "https://panel.example";
  process.env.CONTENT_API_TOKEN = "test-token";
  const res = await leadPOST(request("/api/chat-lead", { ...buyer, h99_trap: "bot" }));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test("the slot route checks the reference and sends the slot", async () => {
  process.env.CONTENT_API_URL = "https://panel.example";
  process.env.CONTENT_API_TOKEN = "test-token";
  const slot = { reference: "H99-ABC123-0F1E", slotLabel: "tomorrow 10am to 12pm", firstName: "Test", lastName: "Visitor", phone: buyer.phone, email: buyer.email };
  assert.equal((await slotPOST(request("/api/chat-slot", { ...slot, reference: "nope" }))).status, 422);
  const res = await slotPOST(request("/api/chat-slot", slot));
  assert.equal(res.status, 200);
  const sent = JSON.parse(calls[0].init.body);
  assert.equal(sent.source, "chat-callback-slot");
  assert.equal(sent.slotLabel, slot.slotLabel);
});

test("close variant follows the stage and the office hours", () => {
  assert.equal(getCloseVariant("actively_looking", true), "talk_now");
  assert.equal(getCloseVariant("shortlisting", false), "schedule");
  assert.equal(getCloseVariant("gathering_info", true), "nurture");
  assert.equal(getCloseVariant("not_planning", false), "nurture");
});

test("office hours are Monday to Friday, 9am to 5pm in Dubai (the Movenpick hours)", () => {
  // Dubai is UTC+4
  assert.equal(BUSINESS_HOURS.end, "17:00");
  assert.equal(isWithinBusinessHours(undefined, new Date("2026-12-14T04:59:00Z")), false); // Monday 8:59am
  assert.equal(isWithinBusinessHours(undefined, new Date("2026-12-14T05:00:00Z")), true); // Monday 9am
  assert.equal(isWithinBusinessHours(undefined, new Date("2026-12-14T12:59:00Z")), true); // Monday 4:59pm
  assert.equal(isWithinBusinessHours(undefined, new Date("2026-12-14T13:00:00Z")), false); // Monday 5pm
  assert.equal(isWithinBusinessHours(undefined, new Date("2026-12-19T08:00:00Z")), false); // Saturday noon
});

test("call-back windows sit inside office hours, on the next working day", () => {
  assert.deepEqual(SLOT_WINDOWS.map((w) => w.label), ["10am to 12pm", "3pm to 5pm"]);
  assert.equal(nextWorkingDayLabel(undefined, new Date("2026-12-14T03:00:00Z")), "today"); // Monday 7am
  assert.equal(nextWorkingDayLabel(undefined, new Date("2026-12-14T14:00:00Z")), "tomorrow"); // Monday 6pm
  assert.equal(nextWorkingDayLabel(undefined, new Date("2026-12-18T14:00:00Z")), "on Monday"); // Friday 6pm
});

test("the phone step starts on the visitor's country from time zone, then language, then the UAE", () => {
  assert.equal(pickPhoneCountry({ timeZone: "Europe/London" }), "GB");
  assert.equal(pickPhoneCountry({ timeZone: "Asia/Riyadh", languages: ["en-GB"] }), "SA");
  assert.equal(pickPhoneCountry({ timeZone: "Etc/UTC", languages: ["en", "de-DE"] }), "DE");
  assert.equal(pickPhoneCountry({ timeZone: "Asia/Tokyo", languages: ["ja-JP"] }), "AE"); // not in the picker
  assert.equal(pickPhoneCountry({}), "AE");
});

test("names need two characters and a letter, in any script", () => {
  assert.equal(validName("Al"), true);
  assert.equal(validName("محمد"), true);
  assert.equal(validName("A"), false);
  assert.equal(validName("12"), false);
  assert.equal(validName("  "), false);
});

test("the chat lead carries click IDs and the page URL; a non-web page URL is dropped", async () => {
  process.env.CONTENT_API_URL = "https://panel.example";
  process.env.CONTENT_API_TOKEN = "test-token";
  const extra = { gclid: "g-1", fbclid: "f-1", msclkid: "m-1", page_url: "https://haus99.example/?utm_source=x" };
  assert.equal((await leadPOST(request("/api/chat-lead", { ...buyer, ...extra }))).status, 200);
  const sent = JSON.parse(calls[0].init.body);
  assert.equal(sent.gclid, "g-1");
  assert.equal(sent.fbclid, "f-1");
  assert.equal(sent.msclkid, "m-1");
  assert.equal(sent.page_url, extra.page_url);
  assert.equal((await leadPOST(request("/api/chat-lead", { ...buyer, page_url: "javascript:alert(1)" }))).status, 200);
  assert.equal(JSON.parse(calls[1].init.body).page_url, undefined);
});

test("demo mode: the lead and the slot are answered but nothing is sent", async () => {
  const savedEnv = { SITE_URL: process.env.SITE_URL, CHAT_LEADS_LIVE: process.env.CHAT_LEADS_LIVE };
  try {
    delete process.env.CHAT_LEADS_LIVE;
    process.env.SITE_URL = "https://stg-haus99.refinedubai.com";
    process.env.CONTENT_API_URL = "https://panel.example";
    process.env.CONTENT_API_TOKEN = "test-token";
    const lead = await (await leadPOST(request("/api/chat-lead", buyer))).json();
    assert.equal(lead.demo, true);
    const slot = await slotPOST(request("/api/chat-slot", { reference: lead.reference, slotLabel: "tomorrow 3pm to 5pm", firstName: "Test", lastName: "Visitor", phone: buyer.phone, email: buyer.email }));
    assert.equal((await slot.json()).demo, true);
    assert.equal(calls.length, 0);
  } finally {
    for (const [k, v] of Object.entries(savedEnv)) v === undefined ? delete process.env[k] : (process.env[k] = v);
  }
});

test("phone numbers join the picked code and drop a leading zero", () => {
  assert.equal(joinPhone("AE", "050 123 4567"), "+971 50 123 4567");
  assert.equal(joinPhone("OTHER", "44 20 7946 0000"), "+44 20 7946 0000");
  assert.equal(validFullPhone("+971 50 123 4567"), true);
  assert.equal(validFullPhone("+971 50"), false);
});

test("unit types come from the residences list", () => {
  const units = unitTypesFrom([{ name: "Studio", kind: "Apartment" }, { name: "3 Bedroom", kind: "Townhouse" }]);
  assert.deepEqual(units.map((u) => u.label), ["Studio", "3 Bedroom Townhouse"]);
});

test("demo mode: staging only, and off when CHAT_LEADS_LIVE=1", async () => {
  const { chatDemoMode } = await import("../app/api/_lib/leads.js");
  const saved = { SITE_URL: process.env.SITE_URL, CHAT_LEADS_LIVE: process.env.CHAT_LEADS_LIVE };
  try {
    delete process.env.CHAT_LEADS_LIVE;
    process.env.SITE_URL = "https://haus99.refinedubai.com";
    assert.equal(chatDemoMode(), false, "never on the live site");
    process.env.SITE_URL = "https://stg-haus99.refinedubai.com";
    assert.equal(chatDemoMode(), true);
    process.env.CHAT_LEADS_LIVE = "1";
    assert.equal(chatDemoMode(), false);
  } finally {
    for (const [k, v] of Object.entries(saved)) v === undefined ? delete process.env[k] : (process.env[k] = v);
  }
});
