import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { pageMetadata, seoLocales } from "../lib/seo.ts";

const loader = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
  jsx: { runtime: "automatic" },
  fsCache: false,
});
const { default: ModelPreviewFallback } = await loader.import("../components/ModelPreviewFallback.tsx");

for (const locale of seoLocales) {
  test(`Podgląd 3D przed uruchomieniem JS ma opis i linki do trzech modeli (${locale})`, () => {
    const html = renderToStaticMarkup(createElement(ModelPreviewFallback, { locale }));
    const prefix = locale === "pl" ? "" : `/${locale}`;
    const { description, alternates } = pageMetadata(locale, "odkryjModele");
    assert.equal(alternates.canonical, `https://alaudis.eu${prefix}/odkryj-modele`);
    assert.match(description, /3D/);
    assert.ok(html.includes(description));
    assert.doesNotMatch(html, /<h1\b/i);
    assert.deepEqual([...html.matchAll(/href="([^"]+)"/g)].map(([, href]) => href),
      ["178", "214", "275"].map((id) => `${prefix}/fortepiany/alaudis-${id}`));
  });
}
