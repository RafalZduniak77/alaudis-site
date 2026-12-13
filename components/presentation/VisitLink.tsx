import Link from "next/link";
import type { AlaudisModelId } from "@/components/alaudisModels";
import type { SeoLocale } from "@/lib/seo";
import { presentationCopy } from "./copy";

type Props = { locale: SeoLocale; model?: AlaudisModelId; light?: boolean };

export default function VisitLink({ locale, model, light }: Props) {
  const prefix = locale === "pl" ? "" : `/${locale}`;
  return (
    <Link
      href={`${prefix}/odwiedz-atelier${model ? "?model=" + model : ""}#prezentacja`}
      className={`group inline-flex min-h-11 items-center gap-3 text-sm font-medium leading-5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-base ${light ? "text-[#63481c]" : "text-[#e7ca91]"}`}
    >
      {presentationCopy[locale].title}
      <span aria-hidden="true" className="text-xl transition-transform motion-safe:group-hover:translate-x-1">→</span>
    </Link>
  );
}

export function AtelierInvitation({ locale }: { locale: SeoLocale }) {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center gap-1 border-y border-[#d3bd8b]/25 bg-[#15130f] px-4 py-4 text-center sm:flex-row sm:gap-8">
      <span className="text-[11px] uppercase tracking-[0.24em] text-white/85">Atelier ALAUDIS · Kalisz</span>
      <VisitLink locale={locale} />
    </div>
  );
}
