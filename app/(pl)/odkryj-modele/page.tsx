// ==========================================================
// ODKRYJ MODELE PAGE - ALAUDIS
// ==========================================================

import SeoJsonLd from "@/components/SeoJsonLd";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import AlaudisARPreview from "@/components/AlaudisARPreview";
import ModelPreviewFallback from "@/components/ModelPreviewFallback";
import ModelPageTopBar from "@/components/ModelPageTopBar";

export const metadata = pageMetadata("pl", "odkryjModele");

export default function OdkryjModelePage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <SeoJsonLd locale="pl" page="odkryjModele" />
      <ModelPageTopBar backHref="/" activeLanguage="PL" />

      <section id="podglad-3d" className="scroll-mt-24 bg-black px-4 pb-8 pt-28 sm:px-6 sm:pt-32 lg:px-10">
        <h1 className="sr-only">Odkryj modele</h1>
        <div className="mx-auto max-w-7xl">
          <Suspense fallback={<ModelPreviewFallback locale="pl" />}>
            <AlaudisARPreview />
          </Suspense>
        </div>
      </section>

      <Footer />
    </main>
  );
}
