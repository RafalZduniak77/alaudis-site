"use client";

// ==========================================================
// FORMULARZ ZGŁOSZENIA STROICIELA
// ==========================================================
// Zgłoszenie wysyła się od razu ze strony (app/api/tuners).
// Strona nie zapisuje danych. Gdyby wysyłka nie była skonfigurowana,
// formularz otwiera gotową wiadomość w programie pocztowym (mailto).
// ==========================================================

import { recordAction } from "@/lib/engagement";
import { getAttribution } from "@/lib/attribution";
import { useEffect, useId, useState, type FormEvent } from "react";
import { ABROAD, SERVICES, TUNERS_EMAIL, VOIVODESHIPS, type TunerLanguage, tunersCopy } from "./copy";

/** Lista stroicieli wysyła to zdarzenie, gdy ktoś klika „Zgłoś się” przy pustym regionie. */
export const TUNER_REGION_EVENT = "alaudis:tuner-region";

const field =
  "mt-2 w-full rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-white placeholder:text-white/35 focus:border-[#d3bd8b] focus:outline-none";
const label = "text-[11px] uppercase tracking-[0.24em] text-white/88";

export default function TunerForm({ language }: { language: TunerLanguage }) {
  const text = tunersCopy[language];
  const copy = text.form;
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "mailto" | "error">("idle");
  const [region, setRegion] = useState("");
  const abroad = region === ABROAD;

  // Region wybrany na liście stroicieli trafia od razu do formularza.
  useEffect(() => {
    const onRegion = (event: Event) => {
      const chosen = (event as CustomEvent<string>).detail;
      if (typeof chosen === "string") setRegion(chosen);
    };
    window.addEventListener(TUNER_REGION_EVENT, onRegion);
    return () => window.removeEventListener(TUNER_REGION_EVENT, onRegion);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) || "").trim();
    const services = SERVICES.filter((service) => data.get(`service-${service}`) === "on");

    setStatus("sending");
    let code = 0;
    try {
      const response = await fetch("/api/tuners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attribution: getAttribution(),
          name: value("name"), phone: value("phone"), email: value("email"), region, city: value("city"),
          country: value("country"), experience: value("experience"), services, website: value("website"),
          message: value("message"), homepage: value("homepage"),
          consentContact: data.get("consentContact") === "on", consentPublish: data.get("consentPublish") === "on", language,
        }),
      });
      code = response.status;
    } catch {
      code = 0;
    }
    if (code === 200) return setStatus("done");
    // Wysyłka ze strony jest włączona, ale się nie powiodła: pokaż błąd.
    if (code !== 0 && code !== 503 && code !== 404) {
      recordAction("form_error");
      return setStatus("error");
    }
    recordAction("mail_fallback");

    // Brak wysyłki ze strony: gotowa wiadomość w programie pocztowym.
    const lines = [
      `${copy.name}: ${value("name")}`,
      `${copy.phone}: ${value("phone")}`,
      `${copy.email}: ${value("email")}`,
      `${copy.region}: ${abroad ? text.abroad : region}`,
      abroad && `${copy.country}: ${value("country")}`,
      `${copy.city}: ${value("city")}`,
      value("experience") && `${copy.experience}: ${value("experience")}`,
      services.length > 0 && `${copy.servicesLabel}: ${services.map((service) => text.services[service]).join(", ")}`,
      value("website") && `${copy.website}: ${value("website")}`,
      `\n${copy.consentContact}`,
      copy.consentPublish,
      value("message") && `\n${copy.message}:\n${value("message")}`,
    ].filter(Boolean);
    const subject = `${copy.subject} — ${value("name")}`;
    window.location.href = `mailto:${TUNERS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setStatus("mailto");
  }

  if (status === "done" || status === "mailto") {
    const done = status === "done";
    return (
      <div role="status" className="rounded-[32px] border border-[#d3bd8b]/40 bg-white/[0.03] p-8 sm:p-10">
        <p className="text-xs uppercase tracking-[0.32em] text-[#d3bd8b]">{done ? copy.doneEyebrow : copy.sentEyebrow}</p>
        <h3 className="mt-4 text-2xl font-light text-white">{done ? copy.doneTitle : copy.sentTitle}</h3>
        <p className="mt-5 leading-8 text-white/95">
          {done ? copy.doneText : copy.sentText}{" "}
          <a href={`mailto:${TUNERS_EMAIL}`} className="text-[#d3bd8b] underline-offset-4 hover:underline">{TUNERS_EMAIL}</a>.
        </p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-8 rounded-full border border-white/35 px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-white transition hover:border-white hover:bg-white hover:text-black">
          {copy.back}
        </button>
      </div>
    );
  }

  return (
    <form data-inquiry="tuners" onSubmit={submit} className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6 sm:p-10">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className={label}>{copy.name} *</span>
          <input name="name" required maxLength={120} autoComplete="name" className={field} />
        </label>
        <label>
          <span className={label}>{copy.phone} *</span>
          <input name="phone" type="tel" required maxLength={40} pattern="\+?[\d\s\(\)\.\-]{7,}" autoComplete="tel" placeholder="+48 600 000 000" className={field} />
        </label>
        <label>
          <span className={label}>{copy.email} *</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </label>
        <label>
          <span className={label}>{copy.region} *</span>
          <select name="region" required value={region} onChange={(event) => setRegion(event.target.value)} className={field}>
            <option value="" disabled>{copy.choose}</option>
            {VOIVODESHIPS.map((name) => <option key={name} value={name} className="bg-neutral-900">{name}</option>)}
            <option value={ABROAD} className="bg-neutral-900">{text.abroad}</option>
          </select>
        </label>
        <label>
          <span className={label}>{copy.city} *</span>
          <input name="city" required maxLength={120} autoComplete="address-level2" placeholder={copy.cityPlaceholder} className={field} />
        </label>
        {abroad && (
          <label className="sm:col-span-2">
            <span className={label}>{copy.country} *</span>
            <input name="country" required maxLength={80} autoComplete="country-name" className={field} />
          </label>
        )}
        <label>
          <span className={label}>{copy.experience}</span>
          <input name="experience" type="number" min={0} max={80} inputMode="numeric" className={field} />
        </label>
        <label>
          <span className={label}>{copy.website}</span>
          <input name="website" maxLength={200} autoComplete="url" placeholder="www…" className={field} />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className={label}>{copy.servicesLabel}</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {SERVICES.map((service) => (
              <label key={service} className="cursor-pointer">
                <input name={`service-${service}`} type="checkbox" className="peer sr-only" />
                <span className="inline-block rounded-full border border-white/20 px-4 py-2 text-sm text-white/88 transition peer-checked:border-[#d3bd8b] peer-checked:bg-[#d3bd8b] peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#d3bd8b]">
                  {text.services[service]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="sm:col-span-2">
          <span className={label}>{copy.message}</span>
          <textarea name="message" rows={4} maxLength={3000} placeholder={copy.messagePlaceholder} className={field} />
        </label>
        <label htmlFor={`${id}-contact`} className="flex items-start gap-3 text-sm leading-6 text-white/88 sm:col-span-2">
          <input id={`${id}-contact`} name="consentContact" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#d3bd8b]" />
          <span>{copy.consentContact} *</span>
        </label>
        <label htmlFor={`${id}-publish`} className="flex items-start gap-3 text-sm leading-6 text-white/88 sm:col-span-2">
          <input id={`${id}-publish`} name="consentPublish" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#d3bd8b]" />
          <span>{copy.consentPublish} *</span>
        </label>
        {/* Pole-pułapka na automaty: niewidoczne dla ludzi. */}
        <input name="homepage" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      </div>
      {status === "error" && (
        <p role="alert" className="mt-6 rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm leading-6 text-white">
          {copy.error}{" "}
          <a href={`mailto:${TUNERS_EMAIL}`} className="text-[#d3bd8b] underline-offset-4 hover:underline">{TUNERS_EMAIL}</a>.
        </p>
      )}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-white/68">{copy.required}</p>
        <button type="submit" disabled={status === "sending"} className="rounded-full border border-[#d3bd8b] bg-[#d3bd8b] px-8 py-4 text-sm uppercase tracking-[0.22em] text-black transition hover:bg-transparent hover:text-[#d3bd8b] disabled:cursor-wait disabled:opacity-60">
          {status === "sending" ? copy.sending : copy.submit}
        </button>
      </div>
    </form>
  );
}
