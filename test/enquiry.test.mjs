import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";

import { POST } from "../app/api/enquiry/route.js";

/*
 * The register-interest endpoint: what it refuses, where a valid enquiry
 * goes (the Refine Admin panel first, else the CRM webhook), and the
 * per-visitor limit. fetch is replaced, so nothing leaves the machine.
 */
const ENV_KEYS = ["CONTENT_API_URL", "CONTENT_API_TOKEN", "ENQUIRY_WEBHOOK_URL", "ENQUIRY_WEBHOOK_TOKEN"];
const saved = {};
let calls;
let reply;
let ipCounter = 0;

beforeEach(() => {
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
  calls = [];
  reply = { ok: true, status: 200 };
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    return reply;
  };
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

// A fresh visitor address per request, so the limit only bites where meant.
function request(body, { type = "application/json", ip } = {}) {
  const raw = typeof body === "string" ? body : JSON.stringify(body);
  return new Request("https://haus99.example/api/enquiry", {
    method: "POST",
    headers: { "content-type": type, "cf-connecting-ip": ip ?? `203.0.113.${(ipCounter++ % 250) + 1}` },
    body: raw,
  });
}

const valid = {
  name: "Test Visitor",
  email: "visitor@example.invalid",
  mobile: "+971 50 123 4567",
  utm_source: "google",
  utm_campaign: "launch",
};

test("refuses anything that is not JSON", async () => {
  const res = await POST(request("name=x", { type: "application/x-www-form-urlencoded" }));
  assert.equal(res.status, 415);
});

test("refuses a body over 8 KB", async () => {
  const res = await POST(request({ ...valid, name: "x".repeat(9000) }));
  assert.equal(res.status, 413);
});

test("refuses broken JSON and non-objects", async () => {
  assert.equal((await POST(request("{nope"))).status, 400);
  assert.equal((await POST(request([1, 2]))).status, 400);
});

test("a bot that fills the hidden field is thanked and nothing is sent", async () => {
  process.env.ENQUIRY_WEBHOOK_URL = "https://crm.example/hook";
  const res = await POST(request({ ...valid, h99_trap: "x" }));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test("checks name, email and mobile", async () => {
  for (const body of [
    { ...valid, name: "A" },
    { ...valid, email: "not-an-email" },
    { ...valid, mobile: "12" },
    { ...valid, mobile: "+971 50 123 4567 8901 23" },
  ]) {
    assert.equal((await POST(request(body))).status, 422, JSON.stringify(body));
  }
});

test("says enquiries are not open when nowhere is configured", async () => {
  const res = await POST(request(valid));
  assert.equal(res.status, 503);
  assert.match((await res.json()).error, /\+971 4 330 0299/);
});

test("sends a valid enquiry to the panel's Leads with campaign tags and the visitor's IP", async () => {
  process.env.CONTENT_API_URL = "https://panel.example/";
  process.env.CONTENT_API_TOKEN = "site-key";
  const res = await POST(request(valid, { ip: "198.51.100.7" }));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://panel.example/api/v1/leads");
  assert.equal(calls[0].init.headers.Authorization, "Bearer site-key");
  assert.equal(calls[0].init.headers["X-Client-IP"], "198.51.100.7");
  const sent = JSON.parse(calls[0].init.body);
  assert.deepEqual(
    { firstName: sent.firstName, lastName: sent.lastName, email: sent.email, phone: sent.phone, source: sent.source },
    { firstName: "Test", lastName: "Visitor", email: valid.email, phone: valid.mobile, source: "register-interest" }
  );
  assert.equal(sent.utm_source, "google");
  assert.equal(sent.utm_campaign, "launch");
});

test("falls back to the CRM webhook when the panel is not configured", async () => {
  process.env.ENQUIRY_WEBHOOK_URL = "https://crm.example/hook";
  process.env.ENQUIRY_WEBHOOK_TOKEN = "crm-token";
  const res = await POST(request(valid));
  assert.equal(res.status, 200);
  assert.equal(calls[0].url, "https://crm.example/hook");
  assert.equal(calls[0].init.headers.Authorization, "Bearer crm-token");
  assert.equal(JSON.parse(calls[0].init.body).project, "HAUS 99");
});

test("tells the visitor when the destination fails", async () => {
  process.env.CONTENT_API_URL = "https://panel.example";
  process.env.CONTENT_API_TOKEN = "site-key";
  reply = { ok: false, status: 500 };
  const original = console.error;
  console.error = () => {};
  try {
    const res = await POST(request(valid));
    assert.equal(res.status, 502);
  } finally {
    console.error = original;
  }
});

test("limits one visitor to 5 enquiries in 10 minutes", async () => {
  process.env.ENQUIRY_WEBHOOK_URL = "https://crm.example/hook";
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await POST(request(valid, { ip: "192.0.2.99" }))).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
});
