// Do wiadomości i statystyk trafiają wyłącznie nazwy z zamkniętych list.
// Nie zapisujemy pełnego URL, referera, dowolnego UTM ani identyfikatora osoby.
export const CONSENT_KEY = "alaudis-consent-v2";
const SESSION_KEY = "alaudis-entry-v1";
const SOURCES = ["facebook", "instagram", "google", "bing", "sap", "other", "direct"] as const;
const CAMPAIGNS = ["alaudis_one_178", "alaudis_leo_214", "alaudis_dream_275"] as const;
const CONTENT = ["post", "story", "bio"] as const;
const PAGES = ["home", "178", "214", "275", "konfigurator", "odwiedz-atelier", "kontakt",
  "galeria", "zwiedzanie-manufaktury", "stroiciele", "odkryj-modele", "historia", "other"] as const;

export function pageGroup(pathname: string) {
  const page = pathname.replace(/^\/(en|de|es|fr|it)(?=\/|$)/, "").replace(/^\/fortepiany\/alaudis-/, "/");
  const section = page.split("/")[1] || "home";
  return PAGES.find(key => key === section) ?? "other";
}

export function cleanAttribution(input: unknown) {
  if (!input || typeof input !== "object") return null;
  const item = input as Record<string, unknown>;
  const source = SOURCES.find(value => value === item.source);
  if (!source) return null;
  return {
    source,
    campaign: CAMPAIGNS.find(value => value === item.campaign) ?? "none",
    content: CONTENT.find(value => value === item.content) ?? "none",
    landing: PAGES.find(value => value === item.landing) ?? "other",
  } as const;
}

export type Attribution = NonNullable<ReturnType<typeof cleanAttribution>>;

function referringSource(host: string) {
  if (/(^|\.)instagram\.com$/.test(host)) return "instagram";
  if (/(^|\.)(facebook\.com|fb\.com)$/.test(host)) return "facebook";
  if (/(^|\.)google\.(com|[a-z]{2}|co\.uk|com\.au)$/.test(host)) return "google";
  if (/(^|\.)bing\.com$/.test(host)) return "bing";
  if (/(^|\.)saprenovation\.(com|eu)$/.test(host)) return "sap";
  return host ? "other" : "direct";
}

// Zachowaj źródło przy kolejnych przejściach w karcie, również po zmianie języka.
// Nowa kampania lub nowe zewnętrzne odesłanie rozpoczyna nową ścieżkę.
export function resolveEntry(url: URL, referrer: string, previous: Attribution | null): Attribution | null {
  let host = "";
  try { if (referrer) host = new URL(referrer).hostname; } catch { /* brak domeny */ }
  const internal = host === url.hostname || /^(www\.)?alaudis\.eu$/.test(host);
  const tagged = url.searchParams.get("utm_source")?.toLowerCase();
  if (previous && !tagged && (internal || !host)) return previous;
  const source = tagged ? SOURCES.find(name => name === tagged) ?? "other"
    : referringSource(internal ? "" : host);
  return cleanAttribution({
    source, campaign: url.searchParams.get("utm_campaign"),
    content: url.searchParams.get("utm_content"), landing: pageGroup(url.pathname),
  });
}

let current: Attribution | null = null;

export function setMeasurement(enabled: boolean) {
  if (!enabled) {
    current = null;
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* pamięć wyłączona */ }
    return;
  }
  if (window.location.pathname.startsWith("/panel-galerii")) return;
  let previous: Attribution | null = null;
  try { previous = cleanAttribution(JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null")); } catch { /* nowa sesja */ }
  current = resolveEntry(new URL(window.location.href), document.referrer, previous);
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(current)); } catch { /* tylko w pamięci */ }
}

export function getAttribution() {
  if (typeof window === "undefined" || window.location.pathname.startsWith("/panel-galerii")) return null;
  return current;
}
