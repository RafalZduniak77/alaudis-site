import { Suspense } from "react";
import Link from "next/link";
import { localePrefix, pageLabel, type SeoLocale } from "@/lib/seo";
import { presentationCopy } from "./copy";
import PresentationForm from "./PresentationForm";

type Props = { locale: SeoLocale };

export function PresentationLink({ locale }: Props) {
  return (
    <a href="#prezentacja" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#d3bd8b] bg-[#d3bd8b] px-5 py-3 text-center text-xs font-medium uppercase tracking-[0.12em] text-black transition hover:border-white hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
      {presentationCopy[locale].title}
    </a>
  );
}

export default function Presentation({ locale }: Props) {
  const copy = presentationCopy[locale];
  const prefix = localePrefix(locale);
  return (
    <section id="prezentacja" aria-labelledby="prezentacja-title" className="scroll-mt-32 bg-neutral-950 px-4 py-10 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div className="lg:pt-8">
          <p className="text-xs uppercase tracking-[0.24em] text-[#d3bd8b]">Atelier ALAUDIS · Kalisz</p>
          <h2 id="prezentacja-title" className="mt-4 text-3xl font-light sm:text-4xl">{copy.title}</h2>
          <p className="mt-5 leading-7 text-white/85">{copy.intro}</p>
          <p className="mt-6 text-sm text-white/85">
            Obozowa 18, 62-800 Kalisz ·{" "}
            <Link href={`${prefix}/kontakt`} className="inline-block text-[#d3bd8b] underline underline-offset-4 hover:text-white">
              {pageLabel(locale, "kontakt")}
            </Link>
          </p>
        </div>
        <Suspense fallback={<div className="min-h-96" aria-busy="true" />}>
          <PresentationForm locale={locale} copy={copy} privacy={pageLabel(locale, "politykaPrywatnosci")} />
        </Suspense>
      </div>
    </section>
  );
}
