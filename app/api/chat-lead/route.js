/*
 * Chat widget enquiries (app/components/chat/Chat.js).
 *
 * The same delivery as the register-interest form: the Refine Admin panel's
 * Leads page (CONTENT_API_URL + CONTENT_API_TOKEN), with the chat's answers
 * in the panel's own columns (userType, searchStage, unitType,
 * budgetBracket, company) and a reference the visitor is shown, which a
 * later viewing-slot booking (/api/chat-slot) sends back. Unlike the form,
 * the chat asks for explicit consent with a checkbox, and this route
 * refuses a lead without it. Like the Movenpick chat's leads, it also
 * carries the campaign attribution: UTM tags, ad click IDs (gclid, fbclid,
 * msclkid) and the page URL.
 */
import {
  chatDemoMode,
  EMAIL,
  FALLBACK,
  clientIp,
  createRateLimiter,
  newLeadReference,
  readLeadJson,
  sendLeadToPanel,
  attributionFrom,
  text,
  validPhone,
} from "../_lib/leads";

const rateLimited = createRateLimiter();

// Every choice the chat offers; anything else is refused.
const ROLES = new Set(["buyer", "broker"]);
const STAGES = new Set(["actively_looking", "shortlisting", "gathering_info", "not_planning"]);
const BUDGETS = new Set(["500k_1m", "1m_1_5m", "1_5m_2_5m", "2_5m_plus"]);

/** The chat's answers checked; returns the lead or a message naming what is wrong. */
export function checkChatLead(body) {
  const lead = {
    role: text(body.intent, 20),
    searchStage: text(body.search_stage, 40),
    unitType: text(body.unit_type, 60),
    budgetBracket: text(body.budget_bracket, 20),
    company: text(body.company, 120),
    firstName: text(body.first_name, 60),
    lastName: text(body.last_name, 60),
    phone: text(body.phone, 30),
    email: text(body.email, 200),
  };
  if (body.consent !== true) return { error: "Please confirm that we may contact you." };
  if (!ROLES.has(lead.role) || !STAGES.has(lead.searchStage) || !BUDGETS.has(lead.budgetBracket) || !lead.unitType) {
    return { error: "Please answer each question in the chat." };
  }
  if (lead.role === "broker" && lead.company.length < 2) return { error: "Please enter your company name." };
  if (lead.firstName.length < 2 || lead.lastName.length < 2 || !EMAIL.test(lead.email) || !validPhone(lead.phone)) {
    return { error: "Please check your name, email and phone number." };
  }
  return { lead };
}

export async function POST(request) {
  const ip = clientIp(request.headers);

  const { body, response } = await readLeadJson(request);
  if (response) return response;

  // Spam trap filled: answer as if accepted, forward nothing
  if (body.h99_trap) return Response.json({ success: true, reference: newLeadReference() });

  const { lead, error } = checkChatLead(body);
  if (error) return Response.json({ success: false, message: error }, { status: 422 });

  // Counted only once the details are valid, so a visitor fixing a typo is never locked out
  if (rateLimited(ip)) {
    return Response.json({ success: false, message: `Too many attempts. ${FALLBACK}` }, { status: 429 });
  }

  const reference = newLeadReference();
  if (chatDemoMode()) {
    console.info("Chat demo mode: lead not forwarded", reference);
    return Response.json({ success: true, reference, demo: true });
  }
  const sent = await sendLeadToPanel(
    {
      source: "chat-widget",
      formSource: "haus99-website",
      reference,
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      userType: lead.role,
      searchStage: lead.searchStage,
      unitType: lead.unitType,
      budgetBracket: lead.budgetBracket,
      ...(lead.company ? { company: lead.company } : {}),
      language: "en",
      // Given with the chat's own checkbox, which the visitor ticks
      consent: true,
      // UTM tags, ad click IDs and the page URL, when the chat sends them
      ...attributionFrom(body),
    },
    ip,
  );

  if (sent === null) {
    // No message to the visitor; logged so the missing settings show in the host's logs.
    console.error("Chat lead not stored: CONTENT_API_URL and CONTENT_API_TOKEN are not configured.");
    return Response.json({ success: true, reference });
  }
  if (!sent) {
    return Response.json({ success: false, message: `We could not send your details. ${FALLBACK}` }, { status: 502 });
  }
  return Response.json({ success: true, reference });
}
