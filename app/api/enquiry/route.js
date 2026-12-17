/*
 * Register-interest submissions.
 *
 * Sent to the Refine Admin panel's Leads page when CONTENT_API_URL and
 * CONTENT_API_TOKEN are set (the panel then emails or forwards it as set in
 * Website Settings). Otherwise to ENQUIRY_WEBHOOK_URL (and optionally
 * ENQUIRY_WEBHOOK_TOKEN), a CRM or automation endpoint. With neither the
 * route stores nothing, logs an error, and answers as if sent, so visitors
 * never see a "not open" message.
 *
 * The rate limit below is per server instance and in memory, so it only
 * slows casual abuse. Before launch, add bot protection at the edge
 * (for example Cloudflare Turnstile or the host's rate limiting).
 */
import {
  EMAIL,
  FALLBACK,
  clientIp,
  createRateLimiter,
  readLeadJson,
  sendLeadToPanel,
  utmFrom,
  validPhone,
} from "../_lib/leads";

const rateLimited = createRateLimiter();

export async function POST(request) {
  const ip = clientIp(request.headers);

  const { body, response } = await readLeadJson(request);
  if (response) return response;

  // Spam trap filled: answer as if accepted, forward nothing
  if (body.h99_trap) return Response.json({ ok: true });

  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const mobile = String(body.mobile ?? "").trim().slice(0, 30);

  if (name.length < 2 || !EMAIL.test(email) || !validPhone(mobile)) {
    return Response.json({ error: "Please check your name, email and mobile number." }, { status: 422 });
  }

  // Counted only once the details are valid, so a visitor fixing a typo is
  // never locked out; invalid requests are refused above without any cost.
  if (rateLimited(ip)) {
    return Response.json({ error: `Too many attempts. ${FALLBACK}` }, { status: 429 });
  }

  // UTM tags from the page address, when the form passes them on.
  const utm = utmFrom(body);

  const sent = await sendToPanel({ name, email, mobile, utm, ip }) ?? (await sendToWebhook({ name, email, mobile }));
  if (sent === null) {
    // No message to the visitor: the form carries on as if sent. Logged so a
    // missing CONTENT_API_URL / CONTENT_API_TOKEN shows in the host's logs.
    console.error("Enquiry not stored: no lead destination is configured (CONTENT_API_URL, CONTENT_API_TOKEN or ENQUIRY_WEBHOOK_URL).");
    return Response.json({ ok: true });
  }
  if (!sent) {
    return Response.json({ error: `We could not send your details. ${FALLBACK}` }, { status: 502 });
  }
  return Response.json({ ok: true });
}

/*
 * To the Refine Admin panel's Leads page (see sendLeadToPanel). Returns null
 * when the panel is not configured, so the webhook below can be used
 * instead; true or false otherwise.
 */
function sendToPanel({ name, email, mobile, utm, ip }) {
  const [firstName, ...rest] = name.split(/\s+/);
  return sendLeadToPanel(
    {
      source: "register-interest",
      formSource: "haus99-website",
      firstName,
      lastName: rest.join(" "),
      email,
      phone: mobile,
      // TO CONFIRM with Legal (UAE PDPL): the consent line was removed from the
      // form to match the Figma, but this still records consent as given.
      consent: true,
      ...utm,
    },
    ip,
  );
}

// The older route: a CRM or automation webhook, if one is set instead.
async function sendToWebhook({ name, email, mobile }) {
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhook) return null;

  const res = await fetch(webhook, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.ENQUIRY_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.ENQUIRY_WEBHOOK_TOKEN}` } : {}),
    },
    body: JSON.stringify({ project: "HAUS 99", name, email, mobile, submittedAt: new Date().toISOString() }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  return Boolean(res?.ok);
}

