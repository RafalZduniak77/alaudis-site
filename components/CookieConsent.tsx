"use client";

// ==========================================================
// ZGODA NA COOKIES - ALAUDIS
// ==========================================================
// Baner we wszystkich wersjach językowych.
// - Statystyki Vercel (Analytics + Speed Insights) ładują się
//   dopiero po kliknięciu „Akceptuję”.
// - Wybór jest zapisywany w przeglądarce (localStorage) i można
//   go zmienić linkiem „Ustawienia cookies” w stopce.
// ==========================================================

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { measureLink, measureAttempt } from "@/lib/engagement";
import { setMeasurement, CONSENT_KEY as STORAGE_KEY } from "@/lib/attribution";

const CHOICE_BUTTON = "min-h-11 rounded-full border border-[#d3bd8b]/70 px-2 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#d3bd8b] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 sm:text-[13px]";
export const OPEN_CONSENT_EVENT = "alaudis:open-consent";

type Choice = "accepted" | "necessary";
type Locale = "pl" | "en" | "de" | "fr" | "es" | "it";

const copy: Record<
  Locale,
  { text: string; accept: string; necessary: string; label: string }
> = {
  pl: {
    text: "Za Twoją zgodą anonimowo liczymy wizyty i kliknięcia oraz dołączamy źródło wizyty do zapytania.",
    accept: "Akceptuję",
    necessary: "Tylko niezbędne",
    label: "Zgoda na pliki cookies",
  },
  en: {
    text: "With your consent, we count visits and clicks anonymously and include the source of your visit in your enquiry.",
    accept: "Accept",
    necessary: "Necessary only",
    label: "Cookie consent",
  },
  de: {
    text: "Mit Ihrer Zustimmung zählen wir Besuche und Klicks anonym und fügen Ihrer Anfrage die Herkunft des Besuchs hinzu.",
    accept: "Akzeptieren",
    necessary: "Nur notwendige",
    label: "Cookie-Einwilligung",
  },
  fr: {
    text: "Avec votre accord, nous comptons les visites et les clics de façon anonyme et joignons la source de votre visite à votre demande.",
    accept: "J’accepte",
    necessary: "Nécessaires uniquement",
    label: "Consentement aux cookies",
  },
  es: {
    text: "Con su permiso, contamos las visitas y los clics de forma anónima e incluimos el origen de la visita en su consulta.",
    accept: "Aceptar",
    necessary: "Solo las necesarias",
    label: "Consentimiento de cookies",
  },
  it: {
    text: "Con il suo consenso contiamo visite e clic in forma anonima e aggiungiamo alla richiesta la provenienza della visita.",
    accept: "Accetto",
    necessary: "Solo i necessari",
    label: "Consenso ai cookie",
  },
};

const POLICY_LABEL: Record<Locale, string> = { pl: "Polityka prywatności", en: "Privacy policy", de: "Datenschutz", fr: "Politique de confidentialité", es: "Política de privacidad", it: "Informativa sulla privacy" };

function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return first === "en" || first === "de" || first === "fr" || first === "es" || first === "it" ? first : "pl";
}

function readChoice(): Choice | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "accepted" || value === "necessary" ? value : null;
  } catch {
    return null;
  }
}

export default function CookieConsent() {
  const pathname = usePathname() || "/";
  const locale = localeFromPath(pathname);
  const text = copy[locale];
  // null = jeszcze nie wiemy (pierwszy render), dzięki temu serwer
  // i przeglądarka renderują to samo i baner nie miga.
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);

  const hidden = pathname.startsWith("/panel-galerii");
  const visible = open && !hidden;
  const banner = useRef<HTMLDivElement>(null);
  const optedIn = useRef(false);

  // Rezerwujemy rzeczywistą wysokość banera, również po obrocie telefonu
  // i zmianie rozmiaru tekstu lub języka.
  useLayoutEffect(() => {
    const element = banner.current;
    if (!visible || !element) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty("--consent-height", `${element.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--consent-height");
    };
  }, [visible]);

  // Po zmianie trasy lub wycofaniu zgody skrypty mogą nadal być załadowane.
  const beforeSend = useCallback(<T extends { url: string }>(event: T) => {
    if (!optedIn.current || window.location.pathname.startsWith("/panel-galerii")) return null;
    return new URL(event.url, window.location.origin).pathname.startsWith("/panel-galerii") ? null : event;
  }, []);

  useEffect(() => {
    const stored = readChoice();
    optedIn.current = stored === "accepted";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- odczyt localStorage możliwy tylko po stronie przeglądarki
    setChoice(stored);
    setOpen(stored === null);

    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const next = readChoice();
      if (next !== "accepted") setMeasurement(false);
      optedIn.current = next === "accepted";
      setChoice(next);
      setOpen(next === null);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (choice === null || hidden) return;
    setMeasurement(choice === "accepted");
    if (choice !== "accepted") return;
    document.addEventListener("click", measureLink, true);
    document.addEventListener("submit", measureAttempt, true);
    return () => {
      document.removeEventListener("click", measureLink, true);
      document.removeEventListener("submit", measureAttempt, true);
    };
  }, [choice, hidden]);

  const decide = (value: Choice) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Prywatne okno lub zablokowana pamięć: wybór obowiązuje do końca wizyty.
    }
    optedIn.current = value === "accepted";
    setChoice(value);
    setOpen(false);
  };

  return (
    <>
      {choice === "accepted" && !hidden && (
        <>
          <Analytics beforeSend={beforeSend} />
          <SpeedInsights beforeSend={beforeSend} />
        </>
      )}

      {visible && (
        <div
          ref={banner}
          className={`pointer-events-none z-40 flex justify-center px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-5 ${pathname.endsWith("/konfigurator") ? "relative" : "sticky bottom-0"}`}
        >
          <section
            role="dialog"
            aria-modal="false"
            aria-label={text.label}
            className="cookie-consent pointer-events-auto flex w-full max-w-[1120px] flex-col gap-2 rounded-[20px] border border-white/15 bg-[rgb(8_8_8/0.88)] px-3 py-2.5 text-white shadow-[0_12px_42px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3 lg:gap-8 lg:px-6 lg:py-4"
          >
            <p className="min-w-0 flex-1 text-[13px] leading-[1.4] text-white/90">
              {text.text}{" "}
              <a href={`${locale === "pl" ? "" : `/${locale}`}/polityka-prywatnosci`} className="text-[#e0ca96] underline underline-offset-2">
                {POLICY_LABEL[locale]}
              </a>
            </p>
            <div className="grid grid-cols-2 gap-2 sm:w-1/2 sm:max-w-[380px] sm:shrink-0">
              <button type="button" onClick={() => decide("necessary")} className={CHOICE_BUTTON}>
                {text.necessary}
              </button>
              <button type="button" onClick={() => decide("accepted")} className={CHOICE_BUTTON}>
                {text.accept}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
