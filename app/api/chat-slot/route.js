/*
 * Call-back slot bookings from the chat widget, made out of office hours
 * after a chat enquiry (/api/chat-lead). Sent to the panel as a lead of its
 * own with the enquiry's reference and the chosen slot, so sales can match
 * the two. A booking needs no consent of its own: it can only follow the
 * enquiry, which required it. Its own limiter, so a visitor who has just
 * sent an enquiry is not blocked from booking.
 */
import {
  chatDemoMode,
  EMAIL,
  FALLBACK,
  clientIp,
  createRateLimiter,
  readLeadJson,
  sendLeadToPanel,
  text,
  validPhone,
} from "../_lib/leads";

const rateLimited = createRateLimiter();

const REFERENCE = /^H99-[A-Z0-9]{4,12}-[A-F0-9]{4}$/;

export async function POST(request) {
  const ip = clientIp(request.headers);

  const { body, response } = await readLeadJson(request);
  if (response) return response;

  const booking = {
    reference: text(body.reference, 40),
    slotLabel: text(body.slotLabel, 80),
    firstName: text(body.firstName, 60),
    lastName: text(body.lastName, 60),
    phone: text(body.phone, 30),
    email: text(body.email, 200),
  };
  if (!REFERENCE.test(booking.reference) || booking.slotLabel.length < 3 || !validPhone(booking.phone) || !EMAIL.test(booking.email)) {
    return Response.json({ success: false, message: "Invalid booking." }, { status: 422 });
  }

  if (rateLimited(ip)) {
    return Response.json({ success: false, message: `Too many attempts. ${FALLBACK}` }, { status: 429 });
  }

  if (chatDemoMode()) {
    console.info("Chat demo mode: call-back slot not forwarded", booking.reference);
    return Response.json({ success: true, demo: true });
  }

  const sent = await sendLeadToPanel(
    { source: "chat-callback-slot", formSource: "haus99-website", ...booking, language: "en", consent: true },
    ip,
  );
  if (!sent) {
    return Response.json({ success: false, message: "We could not book that time. Please try again." }, { status: sent === null ? 503 : 502 });
  }
  return Response.json({ success: true });
}
