"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import {
  AUTO_OPEN,
  BROKER_LINKS,
  BUDGET_BRACKETS,
  BUTTON_ORDER_BY_STAGE,
  CALL_NUMBER_OVERRIDE,
  HEADER_SUBTITLE,
  PHONE_COUNTRIES,
  PINNED_PHONE_COUNT,
  PROJECT_NAME,
  ROLES,
  SEARCH_STAGES,
  SLOT_WINDOWS,
  STRINGS,
  TEASER,
  TYPING_MS,
  WHATSAPP_NUMBER,
  DEMO_WHATSAPP_NUMBER,
  createWhatsAppLink,
  detectPhoneCountry,
  fillTemplate,
  findLabel,
  getCloseVariant,
  isWithinBusinessHours,
  joinPhone,
  nextWorkingDayLabel,
  unitTypesFrom,
  validFullPhone,
  validName,
} from "./chatFlow";
import "./chat.css";
import useClearOfSend from "./useClearOfSend";

/*
 * The floating chat (bottom right), ported from the Oceara Parkview site:
 * a short qualifying conversation (buyer or broker, how far along, which
 * home, budget), then name, phone with an explicit consent tick, and email,
 * sent to /api/chat-lead. The close depends on the answers and the time in
 * Dubai: call or WhatsApp now in office hours, a call-back slot outside
 * them, or the brochure for early-stage visitors. English only. GSAP from
 * the original is replaced by CSS transitions.
 *
 * The flow follows the Movenpick chat: no intro card (the launcher opens
 * the conversation itself), the chat opens by itself once a few seconds
 * after the page loads, and the teaser shows once per visit and fades away.
 * HAUS 99 keeps its explicit consent tick on the phone step.
 */

const STATE = { CLOSED: "closed", CHAT: "chat" };

// A failure whose message the server wrote for the visitor (a network error's own text is never shown)
class ServerMessageError extends Error {}

// sessionStorage: the teaser has been shown in this visit
const TEASER_SEEN_KEY = "h99-chat-teaser-seen";

const STEP = {
  ROLE: "role",
  SEARCH_STAGE: "search-stage",
  UNIT: "unit",
  BUDGET: "budget",
  COMPANY: "company",
  FIRST_NAME: "first-name",
  LAST_NAME: "last-name",
  PHONE: "phone",
  EMAIL: "email",
  SUBMITTING: "submitting",
  CLOSE: "close",
  ERROR: "error",
};

const TEXT_STEPS = [STEP.COMPANY, STEP.FIRST_NAME, STEP.LAST_NAME, STEP.EMAIL];
const BUYER_PROGRESS = [STEP.ROLE, STEP.SEARCH_STAGE, STEP.UNIT, STEP.BUDGET, STEP.FIRST_NAME, STEP.PHONE, STEP.EMAIL];
const BROKER_PROGRESS = [STEP.ROLE, STEP.SEARCH_STAGE, STEP.UNIT, STEP.BUDGET, STEP.COMPANY, STEP.FIRST_NAME, STEP.PHONE, STEP.EMAIL];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Pushes to Google Tag Manager's dataLayer when GTM is on the page; otherwise does nothing. */
function trackEvent(event, params = {}) {
  if (typeof window !== "undefined" && Array.isArray(window.dataLayer)) window.dataLayer.push({ event, ...params });
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Chevron = ({ direction = "right", size = 14 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    aria-hidden="true"
    style={{ transform: { right: "none", down: "rotate(90deg)", up: "rotate(-90deg)" }[direction] }}
  >
    <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
  </svg>
);

let messageId = 0;
const message = (type, text) => ({ id: (messageId += 1), type, text });
const initialMessages = () => [
  message("bot", STRINGS.greetingTitle),
  message("bot", STRINGS.greetingSubtitle),
  message("bot", STRINGS.roleQuestion),
];
const initialLead = () => ({
  role: "", searchStage: "", unitType: "", budgetBracket: "",
  company: "", firstName: "", lastName: "", country: detectPhoneCountry(), phoneLocal: "", phone: "", email: "", consent: false,
});

/*
 * Campaign attribution sent with the lead, as the Movenpick chat does: the
 * UTM tags and ad click IDs from the page address, and the page itself
 * (without its #fragment).
 */
const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "msclkid"];
function attributionFromPage() {
  const params = new URLSearchParams(window.location.search);
  const fields = {};
  for (const key of ATTRIBUTION_KEYS) {
    if (params.get(key)) fields[key] = params.get(key).slice(0, 200);
  }
  fields.page_url = `${window.location.origin}${window.location.pathname}${window.location.search}`.slice(0, 500);
  return fields;
}

// The server's caps (app/api/chat-lead/route.js), so nothing typed is cut short there
const MAX_LENGTH = { company: 120, "first-name": 60, "last-name": 60, email: 200 };

export default function Chat({ residences = [], phoneHref = "" }) {
  const unitTypes = useMemo(() => unitTypesFrom(residences), [residences]);
  const callHref = CALL_NUMBER_OVERRIDE ? `tel:${CALL_NUMBER_OVERRIDE.replace(/[^\d+]/g, "")}` : phoneHref;

  const [state, setState] = useState(STATE.CLOSED);
  const [step, setStep] = useState(STEP.ROLE);
  const [lead, setLead] = useState(initialLead);
  const [messages, setMessages] = useState(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [reference, setReference] = useState("");
  // Staging demo: nothing was sent (see app/api/_lib/leads.js chatDemoMode)
  const [demo, setDemo] = useState(false);
  const [closeVariant, setCloseVariant] = useState("");
  const [slotState, setSlotState] = useState("idle");
  const [confirmedSlot, setConfirmedSlot] = useState("");
  const [slotDay, setSlotDay] = useState("tomorrow");
  // Offline until the visitor's clock confirms office hours, so the server render never overclaims
  const [online, setOnline] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const [teaserDismissed, setTeaserDismissed] = useState(false);
  const [teaserLeaving, setTeaserLeaving] = useState(false);
  const [pending, setPending] = useState(null); // the bot's next question, while "typing"
  const typing = pending !== null;

  const widgetRef = useRef(null);
  const listRef = useRef(null);
  const toggleRef = useRef(null);
  const inputRef = useRef(null);
  const phoneRef = useRef(null);
  const firstRender = useRef(true);
  // The visitor has opened or closed the chat themselves: it never opens by itself after that
  const touchedRef = useRef(false);
  // Opened by itself and not used yet: focus stays where the visitor left it on the page
  const autoOpenedRef = useRef(false);

  const clearOfSend = useClearOfSend();
  const isOpen = state !== STATE.CLOSED;
  const isBroker = lead.role === "broker";
  const showComposer = TEXT_STEPS.includes(step);

  // Office hours are read on the visitor's clock only after hydration
  useEffect(() => {
    const check = () => setOnline(isWithinBusinessHours());
    check();
    const timer = window.setInterval(check, 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const say = useCallback((type, text) => setMessages((list) => [...list, message(type, text)]), []);

  /* The bot's next question, after a short typing indicator (straight away with reduced motion) */
  const reply = useCallback((text, next) => setPending({ text, next }), []);
  useEffect(() => {
    if (!pending) return undefined;
    const timer = window.setTimeout(
      () => {
        say("bot", pending.text);
        setStep(pending.next);
        setPending(null);
      },
      reducedMotion() ? 0 : TYPING_MS,
    );
    return () => window.clearTimeout(timer);
  }, [pending, say]);

  const resetChat = useCallback(() => {
    setPending(null);
    setStep(STEP.ROLE);
    setLead(initialLead());
    setMessages(initialMessages());
    setInputValue("");
    setFieldError("");
    setSubmissionError("");
    setReference("");
    setDemo(false);
    setCloseVariant("");
    setSlotState("idle");
    setConfirmedSlot("");
  }, []);

  const closeWidget = useCallback(() => {
    touchedRef.current = true;
    autoOpenedRef.current = false;
    setState(STATE.CLOSED);
  }, []);

  // Straight into the conversation: no intro card (as Movenpick)
  const toggle = useCallback(() => {
    touchedRef.current = true;
    autoOpenedRef.current = false;
    setState((current) => {
      if (current === STATE.CLOSED) {
        trackEvent("chat_open", { trigger: "toggle_button" });
        return STATE.CHAT;
      }
      return STATE.CLOSED;
    });
    setShowTeaser(false);
  }, []);

  /*
   * Opens the chat by itself, once, AUTO_OPEN.delaySeconds after the page
   * loads (Movenpick). Never while the cookie notice is up (it sets
   * data-cookie-banner-open on <html>): the wait starts again once it has
   * been answered. Skipped when the visitor has already opened or closed the
   * chat, is typing in a field, or another dialog is open. Focus is not
   * moved, so it never takes over the keyboard.
   */
  useEffect(() => {
    const root = document.documentElement;
    let timer;
    let observer;
    const start = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(open, AUTO_OPEN.delaySeconds * 1000);
    };
    const open = () => {
      if (touchedRef.current) return;
      if (root.hasAttribute("data-cookie-banner-open")) {
        observer?.disconnect();
        observer = new MutationObserver(() => {
          if (root.hasAttribute("data-cookie-banner-open")) return;
          observer.disconnect();
          start();
        });
        observer.observe(root, { attributes: true, attributeFilter: ["data-cookie-banner-open"] });
        return;
      }
      const active = document.activeElement;
      const typing = active instanceof HTMLElement && (active.matches("input, textarea, select") || active.isContentEditable);
      if (typing || document.querySelector("dialog[open]")) return;
      autoOpenedRef.current = true;
      trackEvent("chat_open", { trigger: "auto_open" });
      setShowTeaser(false);
      setState((current) => (current === STATE.CLOSED ? STATE.CHAT : current));
    };
    start();
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  /*
   * While open, Tab stays inside the widget (its panel and the launcher,
   * which closes it) and Escape closes it.
   */
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeWidget();
        return;
      }
      if (event.key !== "Tab" || !widgetRef.current) return;
      const focusable = [...widgetRef.current.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])")].filter(
        (el) => !el.closest("[inert]") && el.offsetParent !== null,
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!widgetRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, closeWidget]);

  // The teaser bubble: after a while on the page, or once the visitor is well into it; once per visit
  useEffect(() => {
    if (!TEASER.enabled || isOpen || teaserDismissed) return undefined;
    try {
      if (window.sessionStorage.getItem(TEASER_SEEN_KEY)) return undefined;
    } catch {
      // Storage blocked: the teaser shows as usual
    }
    const reveal = () => {
      setShowTeaser(true);
      try {
        window.sessionStorage.setItem(TEASER_SEEN_KEY, "1");
      } catch {
        // See above
      }
    };
    const timer = window.setTimeout(reveal, TEASER.delaySeconds * 1000);
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && (window.scrollY / scrollable) * 100 >= TEASER.scrollPercent) reveal();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isOpen, teaserDismissed]);

  // The teaser leaves by itself after TEASER.visibleSeconds, fading out first
  useEffect(() => {
    if (!showTeaser) return undefined;
    let removeTimer;
    const timer = window.setTimeout(() => {
      setTeaserLeaving(true);
      removeTimer = window.setTimeout(() => {
        setShowTeaser(false);
        setTeaserDismissed(true);
      }, 320);
    }, TEASER.visibleSeconds * 1000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(removeTimer);
    };
  }, [showTeaser]);

  // Focus follows the widget: the text field, the answers, or back to the launcher
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Opened by itself: leave the visitor's focus on the page until they use the chat
    if (state === STATE.CHAT && autoOpenedRef.current) return;
    if (state === STATE.CHAT && showComposer) requestAnimationFrame(() => inputRef.current?.focus());
    else if (state === STATE.CHAT && step === STEP.PHONE) requestAnimationFrame(() => phoneRef.current?.focus());
    // The answer buttons replace the one just pressed: keep keyboard users in the conversation
    else if (state === STATE.CHAT && !typing && step !== STEP.SUBMITTING)
      requestAnimationFrame(() => listRef.current?.querySelector("button, a[href]")?.focus({ preventScroll: true }));
    // Back to the launcher on close (also when the last focused control, such as a slot button, has gone)
    else if (state === STATE.CLOSED && (widgetRef.current?.contains(document.activeElement) || document.activeElement === document.body))
      toggleRef.current?.focus();
  }, [state, step, showComposer, typing]);

  // Newest message in view
  useEffect(() => {
    if (state !== STATE.CHAT || !listRef.current) return;
    const list = listRef.current;
    requestAnimationFrame(() => list.scrollTo({ top: list.scrollHeight, behavior: "smooth" }));
  }, [messages, step, state]);

  const choose = (field, item, label, next, question) => {
    setLead((current) => ({ ...current, [field]: item.id }));
    say("visitor", label);
    reply(question, next);
  };

  const onRole = (role) =>
    choose("role", role, role.label, STEP.SEARCH_STAGE, role.id === "broker" ? STRINGS.stageQuestionBroker : STRINGS.stageQuestion);
  const onStage = (stage) =>
    choose("searchStage", stage, isBroker ? stage.brokerLabel : stage.label, STEP.UNIT, isBroker ? STRINGS.bedroomsQuestionBroker : STRINGS.bedroomsQuestion);
  const onUnit = (unit) =>
    choose("unitType", unit, unit.label, STEP.BUDGET, isBroker ? STRINGS.budgetQuestionBroker : STRINGS.budgetQuestion);
  const onBudget = (budget) =>
    isBroker
      ? choose("budgetBracket", budget, budget.label, STEP.COMPANY, STRINGS.companyQuestion)
      : choose("budgetBracket", budget, budget.label, STEP.FIRST_NAME, STRINGS.nameQuestion);

  const submitLead = useCallback(
    async (finalLead) => {
      setSubmissionError("");
      setFieldError("");
      setStep(STEP.SUBMITTING);
      try {
        const response = await fetch("/api/chat-lead", {
          method: "POST",
          signal: AbortSignal.timeout?.(20000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            intent: finalLead.role,
            search_stage: finalLead.searchStage,
            unit_type: finalLead.unitType,
            budget_bracket: finalLead.budgetBracket,
            company: finalLead.company,
            first_name: finalLead.firstName,
            last_name: finalLead.lastName,
            phone: finalLead.phone,
            email: finalLead.email,
            consent: finalLead.consent,
            ...attributionFromPage(),
          }),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.success) throw new ServerMessageError(result?.message || STRINGS.errorFallback);

        setReference(result.reference ?? "");
        setDemo(Boolean(result.demo));
        setCloseVariant(getCloseVariant(finalLead.searchStage, isWithinBusinessHours()));
        setSlotDay(nextWorkingDayLabel());
        setSlotState("idle");
        reply(fillTemplate(STRINGS.thanksLine, { first_name: finalLead.firstName }), STEP.CLOSE);
        trackEvent("chat_lead", { search_stage: finalLead.searchStage, role: finalLead.role });
      } catch (error) {
        setSubmissionError(error instanceof ServerMessageError ? error.message : STRINGS.errorFallback);
        setStep(STEP.ERROR);
      }
    },
    [reply],
  );

  const onTextAnswer = (event) => {
    event.preventDefault();
    const value = inputValue.trim();
    if (step === STEP.EMAIL && !EMAIL.test(value)) return setFieldError(STRINGS.emailError);
    if (step === STEP.COMPANY && value.length < 2) return setFieldError(STRINGS.companyError);
    if ((step === STEP.FIRST_NAME || step === STEP.LAST_NAME) && !validName(value)) return setFieldError(STRINGS.nameError);

    say("visitor", value);
    setInputValue("");
    setFieldError("");

    if (step === STEP.COMPANY) {
      setLead((current) => ({ ...current, company: value }));
      reply(STRINGS.nameQuestion, STEP.FIRST_NAME);
    } else if (step === STEP.FIRST_NAME) {
      setLead((current) => ({ ...current, firstName: value }));
      reply(STRINGS.lastNameQuestion, STEP.LAST_NAME);
    } else if (step === STEP.LAST_NAME) {
      setLead((current) => ({ ...current, lastName: value }));
      reply(STRINGS.phoneQuestion, STEP.PHONE);
    } else if (step === STEP.EMAIL) {
      const finalLead = { ...lead, email: value };
      setLead(finalLead);
      submitLead(finalLead);
    }
    return undefined;
  };

  const onPhoneContinue = () => {
    const phone = joinPhone(lead.country, lead.phoneLocal);
    if (!validFullPhone(phone)) return setFieldError(STRINGS.phoneError);
    if (!lead.consent) return setFieldError(STRINGS.consentError);
    setLead((current) => ({ ...current, phone }));
    say("visitor", phone);
    setFieldError("");
    reply(STRINGS.emailQuestion, STEP.EMAIL);
    return undefined;
  };

  const onCountryChange = (event) => {
    setLead((current) => ({ ...current, country: event.target.value }));
    setFieldError("");
    phoneRef.current?.focus();
  };

  const onEditDetails = () => {
    setLead((current) => ({ ...current, company: "", firstName: "", lastName: "", country: detectPhoneCountry(), phoneLocal: "", phone: "", email: "", consent: false }));
    setInputValue("");
    setFieldError("");
    setSubmissionError("");
    reply(isBroker ? STRINGS.companyQuestion : STRINGS.nameQuestion, isBroker ? STEP.COMPANY : STEP.FIRST_NAME);
  };

  const onSlot = async (slotLabel) => {
    setSlotState("submitting");
    setFieldError("");
    try {
      const response = await fetch("/api/chat-slot", {
        method: "POST",
        signal: AbortSignal.timeout?.(20000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, slotLabel, firstName: lead.firstName, lastName: lead.lastName, phone: lead.phone, email: lead.email }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) throw new ServerMessageError(result?.message || STRINGS.errorFallback);
      setConfirmedSlot(slotLabel);
      setSlotState("confirmed");
    } catch (error) {
      setFieldError(error instanceof ServerMessageError ? error.message : STRINGS.errorFallback);
      setSlotState("idle");
    }
  };

  const unitTypeLabel = findLabel(unitTypes, lead.unitType);
  const whatsappHref = useMemo(() => {
    const number = WHATSAPP_NUMBER || (demo ? DEMO_WHATSAPP_NUMBER : "");
    if (!number || !closeVariant) return "";
    const nurture = closeVariant === "nurture";
    const templateKey = `${nurture ? "nurture" : "hot"}${isBroker ? "_broker" : ""}`;
    return createWhatsAppLink({ number, templateKey, lead: { firstName: lead.firstName, unitTypeLabel, company: lead.company } });
  }, [closeVariant, isBroker, lead.firstName, lead.company, unitTypeLabel, demo]);

  const callLink = (key, where) =>
    callHref ? (
      <a key={key} href={callHref} className="h99-chat-primary-button" onClick={() => trackEvent("call_click", { location: where })}>
        {STRINGS.callButtonLabel}
      </a>
    ) : null;
  const whatsappLink = (key, label, where, primary = false) =>
    whatsappHref ? (
      <a
        key={key}
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className={primary ? "h99-chat-primary-button" : "h99-chat-secondary-button"}
        onClick={() => trackEvent("whatsapp_click", { location: where })}
      >
        {label}
      </a>
    ) : null;

  const choices = (items, handler, labelFor = (item) => item.label) => (
    <div className="h99-chat-choice-grid">
      {items.map((item) => (
        <button key={item.id} type="button" className="h99-chat-choice-button" onClick={() => handler(item)}>
          <span>{labelFor(item)}</span>
          <Chevron />
        </button>
      ))}
    </div>
  );

  const renderClose = () => (
    <div className="h99-chat-status-card" role="status">
      {closeVariant === "talk_now" && (
        <>
          <p>{isBroker ? STRINGS.talkNowTextBroker : STRINGS.talkNowText}</p>
          <div className="h99-chat-actions">
            {(BUTTON_ORDER_BY_STAGE[lead.searchStage] ?? ["call", "whatsapp"]).map((action, i) =>
              action === "call" ? callLink("call", "chat_talk_now") : whatsappLink("whatsapp", STRINGS.whatsappButtonLabel, "chat_talk_now", i === 0),
            )}
          </div>
        </>
      )}

      {closeVariant === "schedule" && (
        <>
          <p>{STRINGS.scheduleText}</p>
          {slotState === "confirmed" ? (
            <p className="h99-chat-confirmed">{fillTemplate(STRINGS.slotConfirmText, { slot_label: confirmedSlot })}</p>
          ) : (
            <div className="h99-chat-choice-grid">
              {SLOT_WINDOWS.map((window) => {
                const label = `${slotDay} ${window.label}`;
                return (
                  <button key={window.id} type="button" className="h99-chat-choice-button" disabled={slotState === "submitting"} onClick={() => onSlot(label)}>
                    <span>{label.charAt(0).toUpperCase() + label.slice(1)}</span>
                    <Chevron />
                  </button>
                );
              })}
              <button type="button" className="h99-chat-choice-button" disabled={slotState === "submitting"} onClick={() => onSlot(`${slotDay}, any time`)}>
                <span>{STRINGS.slotAnytimeLabel}</span>
                <Chevron />
              </button>
            </div>
          )}
          <div className="h99-chat-actions">{whatsappLink("whatsapp", STRINGS.scheduleWhatsappLabel, "chat_schedule")}</div>
        </>
      )}

      {closeVariant === "nurture" && (
        <>
          <p>{whatsappHref ? (isBroker ? STRINGS.nurtureTextBroker : STRINGS.nurtureText) : STRINGS.nurtureTextNoWhatsapp}</p>
          <div className="h99-chat-actions">
            {whatsappHref
              ? whatsappLink("whatsapp", isBroker ? STRINGS.nurtureWhatsappLabelBroker : STRINGS.nurtureWhatsappLabel, "chat_nurture", true)
              : callLink("call", "chat_nurture")}
          </div>
        </>
      )}

      {reference && (
        <p className="h99-chat-reference">
          {STRINGS.referenceLabel} <strong>{reference}</strong>
        </p>
      )}
      {demo && <p className="h99-chat-demo">Demo on staging: nothing was sent and the WhatsApp number is a placeholder.</p>}

      {isBroker && (
        <div className="h99-chat-broker-links">
          {BROKER_LINKS.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ))}
        </div>
      )}

      <button type="button" className="h99-chat-text-button" onClick={() => { resetChat(); setState(STATE.CHAT); }}>
        {STRINGS.startNewEnquiry}
      </button>
    </div>
  );

  const renderStep = () => {
    if (typing) {
      return (
        <div className="h99-chat-message" data-type="bot">
          <span className="h99-chat-bubble h99-chat-typing" role="status" aria-label={STRINGS.typingLabel}>
            <i />
            <i />
            <i />
          </span>
        </div>
      );
    }
    switch (step) {
      case STEP.ROLE:
        return choices(ROLES, onRole);
      case STEP.SEARCH_STAGE:
        return choices(SEARCH_STAGES, onStage, (item) => (isBroker ? item.brokerLabel : item.label));
      case STEP.UNIT:
        return choices(unitTypes, onUnit);
      case STEP.BUDGET:
        return choices(BUDGET_BRACKETS, onBudget);
      case STEP.PHONE:
        return (
          <div className="h99-chat-phone-card">
            <div className="h99-chat-phone-row">
              <label className="h99-chat-country-field">
                <span className="h99-chat-sr-only">{STRINGS.phoneCountryLabel}</span>
                <select
                  className="h99-chat-country-select"
                  value={lead.country}
                  autoComplete="tel-country-code"
                  onChange={onCountryChange}
                >
                  {PHONE_COUNTRIES.slice(0, PINNED_PHONE_COUNT).map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.code} {country.dial}
                    </option>
                  ))}
                  <option disabled>──────────</option>
                  {PHONE_COUNTRIES.slice(PINNED_PHONE_COUNT)
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name} {country.dial}
                      </option>
                    ))}
                  <option value="OTHER">{STRINGS.phoneOtherCountry}</option>
                </select>
                <Chevron direction="down" size={10} />
              </label>
              <input
                ref={phoneRef}
                type="tel"
                className="h99-chat-input"
                value={lead.phoneLocal}
                placeholder={lead.country === "OTHER" ? "+00 000 000 000" : STRINGS.phonePlaceholder}
                aria-label={STRINGS.phoneFieldLabel}
                aria-invalid={fieldError === STRINGS.phoneError}
                autoComplete="tel-national"
                inputMode="tel"
                maxLength={22}
                onChange={(event) => {
                  setLead((current) => ({ ...current, phoneLocal: event.target.value.replace(/[^\d+ ()-]/g, "") }));
                  setFieldError("");
                }}
                onKeyDown={(event) => event.key === "Enter" && onPhoneContinue()}
              />
            </div>
            <label className="h99-chat-consent">
              <input
                type="checkbox"
                checked={lead.consent}
                onChange={(event) => {
                  setLead((current) => ({ ...current, consent: event.target.checked }));
                  setFieldError("");
                }}
              />
              <span>{STRINGS.consentText}</span>
            </label>
            <button type="button" className="h99-chat-primary-button" onClick={onPhoneContinue}>
              {STRINGS.continueCta}
            </button>
          </div>
        );
      case STEP.SUBMITTING:
        return (
          <div className="h99-chat-status-card" role="status">
            <span className="h99-chat-spinner" aria-hidden="true" />
            <p>{STRINGS.submittingText}</p>
          </div>
        );
      case STEP.CLOSE:
        return renderClose();
      case STEP.ERROR:
        return (
          <div className="h99-chat-status-card" role="alert">
            <p className="h99-chat-status-title">{STRINGS.errorTitle}</p>
            <p>{submissionError || STRINGS.errorFallback}</p>
            <div className="h99-chat-actions">
              <button type="button" className="h99-chat-primary-button" onClick={() => submitLead(lead)}>
                {STRINGS.tryAgain}
              </button>
              <button type="button" className="h99-chat-secondary-button" onClick={onEditDetails}>
                {STRINGS.editDetails}
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const progress = isBroker ? BROKER_PROGRESS : BUYER_PROGRESS;
  const progressIndex = progress.indexOf(step === STEP.LAST_NAME ? STEP.FIRST_NAME : step);
  const textField = {
    [STEP.COMPANY]: { label: STRINGS.companyQuestion, placeholder: STRINGS.companyPlaceholder, autoComplete: "organization", type: "text" },
    [STEP.FIRST_NAME]: { label: STRINGS.firstNameFieldLabel, placeholder: STRINGS.firstNamePlaceholder, autoComplete: "given-name", type: "text" },
    [STEP.LAST_NAME]: { label: STRINGS.lastNameFieldLabel, placeholder: STRINGS.lastNamePlaceholder, autoComplete: "family-name", type: "text" },
    [STEP.EMAIL]: { label: STRINGS.emailQuestion, placeholder: STRINGS.emailPlaceholder, autoComplete: "email", type: "email" },
  }[step];

  const status = online ? STRINGS.onlineBadge : STRINGS.offlineBadge;

  return (
    <div
      ref={widgetRef}
      className="h99-chat-widget"
      data-state={state}
      data-clear={clearOfSend}
      // Once the visitor uses a chat that opened by itself, focus follows the conversation as usual
      onPointerDownCapture={() => (autoOpenedRef.current = false)}
      onKeyDownCapture={() => (autoOpenedRef.current = false)}
    >
      <div
        className="h99-chat-panel"
        role="dialog"
        aria-modal="false"
        aria-label={`${PROJECT_NAME} enquiry chat`}
        aria-hidden={state !== STATE.CHAT}
        inert={state !== STATE.CHAT}
      >
        <div className="h99-chat-header">
          <span className="h99-chat-avatar" aria-hidden="true">
            <Image src="/brand/monogram.png" alt="" width={26} height={24} />
          </span>
          <span className="h99-chat-header-text">
            <span className="h99-chat-header-name">{PROJECT_NAME}</span>
            <span className="h99-chat-header-sub">
              {HEADER_SUBTITLE}
              <span className="h99-chat-header-status">
                <span className="h99-chat-dot" data-online={online} aria-hidden="true" />
                {status}
              </span>
            </span>
          </span>
          <button type="button" className="h99-chat-close" onClick={closeWidget} aria-label={STRINGS.closeChatAria}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {progressIndex !== -1 && (
          <div
            className="h99-chat-progress"
            role="progressbar"
            aria-label="Questions answered"
            aria-valuenow={progressIndex + 1}
            aria-valuemin={1}
            aria-valuemax={progress.length}
          >
            {progress.map((item, index) => (
              <span key={item} data-done={index <= progressIndex} />
            ))}
          </div>
        )}

        <div ref={listRef} className="h99-chat-messages" role="log" aria-label="Conversation" tabIndex={0}>
          {messages.map((m) => (
            <div key={m.id} className="h99-chat-message" data-type={m.type}>
              <span className="h99-chat-bubble">{m.text}</span>
              <span className="h99-chat-meta">{m.type === "visitor" ? STRINGS.metaVisitor : STRINGS.metaBot}</span>
            </div>
          ))}
          {renderStep()}
          {fieldError && (
            <p className="h99-chat-field-error" role="alert">
              {fieldError}
            </p>
          )}
        </div>

        {showComposer && textField && !typing && (
          // noValidate: the chat shows its own error line, not the browser's popup
          <form className="h99-chat-composer" onSubmit={onTextAnswer} noValidate>
            <input
              ref={inputRef}
              key={step}
              type={textField.type}
              className="h99-chat-input"
              value={inputValue}
              placeholder={textField.placeholder}
              aria-label={textField.label}
              aria-invalid={Boolean(fieldError)}
              autoComplete={textField.autoComplete}
              inputMode={textField.type === "email" ? "email" : undefined}
              maxLength={MAX_LENGTH[step] ?? 120}
              onChange={(event) => {
                setInputValue(event.target.value);
                setFieldError("");
              }}
            />
            <button type="submit" className="h99-chat-primary-button">
              {STRINGS.continueCta}
            </button>
          </form>
        )}
      </div>

      {showTeaser && !isOpen && (
        <div className="h99-chat-teaser" data-leaving={teaserLeaving || undefined}>
          <button
            type="button"
            className="h99-chat-teaser-text"
            onClick={() => {
              setShowTeaser(false);
              setTeaserDismissed(true);
              touchedRef.current = true;
              autoOpenedRef.current = false;
              trackEvent("chat_open", { trigger: "teaser" });
              setState(STATE.CHAT);
            }}
          >
            {TEASER.text}
          </button>
          <button type="button" className="h99-chat-teaser-dismiss" aria-label={STRINGS.dismissTeaserAria} onClick={() => { setShowTeaser(false); setTeaserDismissed(true); }}>
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}

      <button
        ref={toggleRef}
        type="button"
        className="h99-chat-launcher"
        onClick={toggle}
        aria-label={isOpen ? STRINGS.minimiseChatAria : STRINGS.openChatAria}
        aria-expanded={isOpen}
      >
        <span className="h99-chat-launcher-label" aria-hidden="true">
          {STRINGS.toggleHoverLabel}
        </span>
        <svg className="h99-chat-icon-chat" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M8.5 9.5h7M8.5 12.5h4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="h99-chat-icon-close">
          <Chevron direction="down" size={22} />
        </span>
      </button>
    </div>
  );
}
