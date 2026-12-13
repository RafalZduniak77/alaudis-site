import { getAttribution, pageGroup } from "./attribution";

export const ACTIONS = ["phone", "email", "sms", "whatsapp", "presentation_link", "quote_link",
  "configuration_open", "form_attempt", "mail_fallback", "form_error"] as const;
type Action = (typeof ACTIONS)[number];

export function recordAction(event: Action) {
  const attribution = getAttribution();
  if (!attribution) return;
  const page = pageGroup(window.location.pathname);
  const model = document.querySelector<HTMLSelectElement>('[data-inquiry="presentation"] select[name="model"]')?.value
    || document.querySelector<HTMLElement>("main[data-model]")?.dataset.model
    || new URLSearchParams(location.search).get("model") || page;
  // Wysyłamy jedynie kategorię akcji. Żaden numer, adres ani tekst z formularza nie trafia do pomiaru.
  void fetch("/api/engagement", {
    method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, page, attribution, model: /^(178|214|275)$/.test(model) ? model : null }),
  }).catch(() => { /* Pomiar nigdy nie blokuje kontaktu. */ });
}

export function measureLink(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link) return;
  if (link.protocol === "tel:") recordAction("phone");
  else if (link.protocol === "sms:") recordAction("sms");
  else if (link.protocol === "mailto:") recordAction("email");
  else if (link.hostname === "wa.me") recordAction("whatsapp");
  else if (link.hash === "#prezentacja") recordAction("presentation_link");
  else if (link.hasAttribute("data-quote")) recordAction("quote_link");
}

export function measureAttempt(event: Event) {
  if (event.target instanceof HTMLFormElement && event.target.hasAttribute("data-inquiry")) {
    recordAction("form_attempt");
  }
}
