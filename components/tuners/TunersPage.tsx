// ==========================================================
// PAGE - STROICIELE (wspólna dla PL / EN / DE / FR / ES / IT)
// ==========================================================
// 1. wstęp, 2. lista stroicieli z podziałem na regiony,
// 3. zaproszenie dla stroicieli, 4. formularz zgłoszenia.
// Stroicieli dodaje się w panelu: /panel-galerii → Stroiciele.
// ==========================================================

import Footer from "@/components/Footer";
import HomeHero from "@/components/HomeHero";
import { TUNERS_SLIDES } from "@/components/heroBanners";
import ModelPageTopBar from "@/components/ModelPageTopBar";
import SeoJsonLd from "@/components/SeoJsonLd";
import { getTuners } from "@/lib/tuners";
import TunerDirectory from "./TunerDirectory";
import TunerForm from "./TunerForm";
import { tunersCopy, type TunerLanguage } from "./copy";

const SCROLL = { pl: "Przewiń w dół", en: "Scroll down", de: "Nach unten scrollen", fr: "Faire défiler vers le bas", es: "Desplácese hacia abajo", it: "Scorri verso il basso" };

export default async function TunersPage({ language }: { language: TunerLanguage }) {
  const copy = tunersCopy[language];
  const locale = language.toLowerCase() as "pl" | "en" | "de" | "fr" | "es" | "it";
  const tuners = await getTuners();

  return (
    <main className="min-h-screen bg-black text-white">
      <SeoJsonLd locale={locale} page="stroiciele" />
      <ModelPageTopBar activeLanguage={language} />

      {/* BANER ZE ZMIENIAJĄCYMI SIĘ ZDJĘCIAMI (lista zdjęć: components/heroBanners.ts) */}
      <HomeHero
        headingTitle
        slides={TUNERS_SLIDES}
        alt={copy.hero.imageAlt}
        eyebrow={copy.hero.eyebrow}
        title={[copy.hero.title]}
        description={copy.hero.text}
        actions={[{ href: "#lista", label: copy.hero.find }, { href: "#zgloszenie", label: copy.hero.join }]}
        scroll={SCROLL[locale]}
      />

      {/* LISTA STROICIELI */}
      <section id="lista" className="scroll-mt-20 bg-neutral-950 px-6 py-24 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs uppercase tracking-[0.32em] text-[#d3bd8b]">{copy.listEyebrow}</p>
          <h2 className="mt-4 text-3xl font-light text-white sm:text-4xl">{copy.listTitle}</h2>
          <p className="mt-6 max-w-3xl leading-8 text-white">{copy.listText}</p>
          <TunerDirectory language={language} tuners={tuners} />
        </div>
      </section>

      {/* DLA STROICIELI */}
      <section className="bg-black px-6 py-24 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs uppercase tracking-[0.32em] text-[#d3bd8b]">{copy.whyEyebrow}</p>
          <h2 className="mt-4 text-3xl font-light text-white sm:text-4xl">{copy.whyTitle}</h2>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {copy.why.map((item) => (
              <div key={item.title} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-8">
                <h3 className="text-2xl font-light">{item.title}</h3>
                <p className="mt-5 leading-8 text-white">{item.text}</p>
              </div>
            ))}
          </div>

          <p className="mt-20 text-xs uppercase tracking-[0.32em] text-white/88">{copy.stepsEyebrow}</p>
          <h2 className="mt-4 text-3xl font-light text-white sm:text-4xl">{copy.stepsTitle}</h2>
          <ol className="mt-12 grid gap-6 lg:grid-cols-3">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-8">
                <p className="text-xs uppercase tracking-[0.32em] text-[#d3bd8b]">0{index + 1}</p>
                <h3 className="mt-4 text-2xl font-light">{step.title}</h3>
                <p className="mt-5 leading-8 text-white">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FORMULARZ */}
      <section id="zgloszenie" className="scroll-mt-20 bg-neutral-950 px-6 py-24 sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-[#d3bd8b]">{copy.formEyebrow}</p>
            <h2 className="mt-4 text-3xl font-light text-white sm:text-4xl">{copy.formTitle}</h2>
            <p className="mt-6 leading-8 text-white">{copy.formText}</p>
            <dl className="mt-8 grid grid-cols-2 gap-4">
              {copy.facts.map((fact) => (
                <div key={fact.label} className="rounded-[22px] border border-white/10 bg-white/[0.03] p-5">
                  <dt className="text-[11px] uppercase tracking-[0.24em] text-white/78">{fact.label}</dt>
                  <dd className="mt-2 text-lg font-light text-white">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <TunerForm language={language} />
        </div>
      </section>

      <Footer />
    </main>
  );
}
