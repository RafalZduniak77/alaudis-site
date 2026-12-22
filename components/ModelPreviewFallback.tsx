import Link from "next/link";
import { ALAUDIS_MODEL_IDS, getAlaudisModelName } from "@/components/alaudisModels";
import { localePrefix, pageMetadata, type SeoLocale } from "@/lib/seo";

// Podgląd 3D odczytuje model z URL w przeglądarce. Bez JS wciąż można przejść do kart modeli.
export default function ModelPreviewFallback({ locale }: { locale: SeoLocale }) {
  const { description } = pageMetadata(locale, "odkryjModele");
  return (
    <div className="flex min-h-[640px] flex-col items-center justify-center rounded-[36px] bg-[#070707] px-6 text-center">
      <p className="max-w-2xl text-base leading-8 text-white sm:text-lg">{description}</p>
      <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-[#e6c08c]">
        {ALAUDIS_MODEL_IDS.map((model) => (
          <li key={model}>
            <Link href={`${localePrefix(locale)}/fortepiany/alaudis-${model}`} prefetch={false} className="underline underline-offset-4">
              {getAlaudisModelName(model)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
