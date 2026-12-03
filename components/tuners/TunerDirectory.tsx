"use client";

// ==========================================================
// LISTA STROICIELI Z PODZIAŁEM NA REGIONY
// ==========================================================
// Tablica 16 województw (+ zagranica) z liczbą stroicieli. Kliknięcie
// regionu zawęża listę; pusty region zaprasza do kontaktu z nami
// i do zgłoszenia się stroiciela (region trafia do formularza).
// ==========================================================

import { useState } from "react";
import { ABROAD, REGIONS, SERVICES, TUNERS_EMAIL, type Tuner, type TunerLanguage, type TunerService, tunersCopy } from "./copy";
import { TUNER_REGION_EVENT } from "./TunerForm";

const isService = (value: string): value is TunerService => (SERVICES as readonly string[]).includes(value);
const webAddress = (value: string) => (/^https?:\/\//i.test(value) ? value : `https://${value}`);

export default function TunerDirectory({ language, tuners }: { language: TunerLanguage; tuners: Tuner[] }) {
  const copy = tunersCopy[language];
  const [region, setRegion] = useState<string | null>(null);

  const regionName = (value: string) => (value === ABROAD ? copy.abroad : value);
  const countIn = (value: string) => tuners.filter((tuner) => tuner.region === value).length;
  // 1 stroiciel · 2–4 stroicieli · 5+ stroicieli (inne języki: liczba pojedyncza / mnoga).
  const countLabel = (count: number) => `${count} ${count === 1 ? copy.tunerWords[0] : copy.tunerWords[1]}`;
  const shown = region ? tuners.filter((tuner) => tuner.region === region) : tuners;

  const apply = () => {
    if (region) window.dispatchEvent(new CustomEvent(TUNER_REGION_EVENT, { detail: region }));
    document.getElementById("zgloszenie")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div>
      {/* TABLICA REGIONÓW */}
      <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {REGIONS.map((value) => {
          const count = countIn(value);
          const active = region === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setRegion(active ? null : value)}
              className={`rounded-[22px] border p-5 text-left transition ${active ? "border-[#d3bd8b] bg-[#d3bd8b]/10" : "border-white/10 bg-white/[0.03] hover:border-white/40"}`}
            >
              <span className="block break-words text-lg font-light text-white first-letter:uppercase">{regionName(value)}</span>
              <span className={`mt-2 block text-[11px] uppercase tracking-[0.2em] ${count ? "text-[#d3bd8b]" : "text-white/60"}`}>
                {count ? countLabel(count) : copy.wanted}
              </span>
            </button>
          );
        })}
      </div>

      {region && (
        <p className="mt-8">
          <button type="button" onClick={() => setRegion(null)} className="text-[11px] uppercase tracking-[0.24em] text-white/88 underline-offset-4 hover:text-[#d3bd8b] hover:underline">
            ← {copy.all}
          </button>
        </p>
      )}

      {/* LISTA */}
      <div aria-live="polite">
        {shown.length > 0 ? (
          <ul className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((tuner) => (
              <li key={tuner._id} className="flex flex-col rounded-[28px] border border-white/10 bg-white/[0.03] p-7">
                <p className="text-xs uppercase tracking-[0.28em] text-[#d3bd8b]">
                  {tuner.region === ABROAD ? tuner.country || copy.abroad : tuner.region}
                </p>
                <h3 className="mt-3 text-2xl font-light text-white">{tuner.name}</h3>
                <p className="mt-2 text-white/88">{tuner.city}</p>
                {tuner.services && tuner.services.filter(isService).length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {tuner.services.filter(isService).map((service) => (
                      <li key={service} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/88">{copy.services[service]}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7 text-sm">
                  {tuner.phone && (
                    <a href={`tel:${tuner.phone.replace(/[^\d+]/g, "")}`} aria-label={`${copy.call}: ${tuner.name}, ${tuner.phone}`} className="rounded-full border border-[#d3bd8b] px-5 py-2.5 text-[#d3bd8b] transition hover:bg-[#d3bd8b] hover:text-black">
                      {tuner.phone}
                    </a>
                  )}
                  {tuner.email && (
                    <a href={`mailto:${tuner.email}`} className="text-white underline-offset-4 hover:text-[#d3bd8b] hover:underline">{copy.write}</a>
                  )}
                  {tuner.website && (
                    <a href={webAddress(tuner.website)} target="_blank" rel="noopener noreferrer" className="text-white underline-offset-4 hover:text-[#d3bd8b] hover:underline">{copy.website}</a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 rounded-[32px] border border-[#d3bd8b]/40 bg-white/[0.03] p-8 sm:p-10">
            <h3 className="text-2xl font-light text-white">
              {region ? <>{copy.regionEmptyTitle}: <span className="text-[#d3bd8b]">{regionName(region)}</span></> : copy.emptyTitle}
            </h3>
            <p className="mt-4 max-w-3xl leading-8 text-white/95">{region ? copy.regionEmptyText : copy.emptyText}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href={`mailto:${TUNERS_EMAIL}`} className="rounded-full border border-white/35 px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-white transition hover:border-white hover:bg-white hover:text-black">
                {copy.askUs}
              </a>
              <button type="button" onClick={apply} className="rounded-full border border-[#d3bd8b] bg-[#d3bd8b] px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-black transition hover:bg-transparent hover:text-[#d3bd8b]">
                {copy.applyHere}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
