import { test } from "node:test";
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { evaluate, parse } from "groq-js";
import nextConfig from "../next.config.ts";
import { albumTitle, gallerySeo } from "../lib/gallery/seo.ts";
import { gallerySitemapQuery } from "../lib/gallery/queries.ts";
import { pageMetadata, rootMetadata, seoLocales, seoPages, SITE_URL } from "../lib/seo.ts";

const slug = "mlode-talenty-wielka-przyszlosc-antonina-waliszewska-w-alaudis-piano-factory";
const site = createJiti(import.meta.url, {
  alias: {
    "@": fileURLToPath(new URL("../", import.meta.url)),
    "server-only": fileURLToPath(new URL("../node_modules/next/dist/compiled/server-only/empty.js", import.meta.url)),
  },
  fsCache: false,
});
const { default: sitemap } = await site.import("../app/sitemap.ts");
const { getAlbums } = await site.import("../lib/gallery/server.ts");

test("Wszystkie stałe strony wskazują własny język oraz sześć wariantów i x-default", () => {
  for (const locale of seoLocales) {
    const production = process.env.VERCEL_ENV === "production";
    assert.deepEqual(rootMetadata(locale).robots, { index: production, follow: production });
    for (const page of seoPages) {
      const { canonical, languages } = pageMetadata(locale, page).alternates;
      assert.deepEqual(Object.keys(languages), [...seoLocales, "x-default"]);
      assert.equal(canonical, languages[locale]);
      assert.equal(languages["x-default"], languages.en);
      assert.doesNotMatch(canonical, /\?|\/pl(?:\/|$)/);
      for (const lang of seoLocales) {
        assert.equal(languages[lang], pageMetadata(lang, page).alternates.canonical);
      }
    }
  }
});

test("Mapa uwzględnia albumy spoza pierwszej partii i wyklucza puste oraz nieopublikowane", async () => {
  const img = { _id: "photo", _type: "sanity.imageAsset", url: "https://cdn.sanity.io/sample.jpg" };
  const album = {
    _type: "galleryAlbum", slug: { current: slug }, _updatedAt: "2026-11-25T17:42:54Z",
    photos: [{ asset: { _ref: img._id } }],
  };
  const dataset = [
    img, ...Array.from({ length: 14 }, (_, i) => ({ ...album, _id: "a" + i, slug: { current: "a-" + i } })),
    { ...album, _id: "z" }, { ...album, _id: "drafts.z" }, { ...album, _id: "versions.new.z" },
    { ...album, _id: "empty", photos: [] },
  ];
  const result = await (await evaluate(parse(gallerySitemapQuery), { dataset })).get();
  assert.equal(result.albums.length, 15);
  assert.deepEqual(result.albums.at(-1), { slug, updatedAt: album._updatedAt });
  assert.deepEqual(result.films, []);
});

test("Mapa ma jeden godzinny odczyt CMS, pełne alternatywy, chronione media i nie zawiera parametrów", async t => {
  const film = {
    _id: "gallery-video-example", title: { pl: "Piano & duet" }, _createdAt: "2026-12-01",
    video: { url: "https://cdn.sanity.io/raw.mp4" },
    cover: { url: "https://cdn.sanity.io/raw.jpg", width: 1400, height: 900 },
  };
  const read = t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url.searchParams.get("perspective"), "published");
    assert.equal(url.searchParams.get("query"), gallerySitemapQuery);
    assert.equal(opts.next.revalidate, 3600);
    assert.notEqual(opts.cache, "no-store");
    return Response.json({ result: { albums: [{ slug }, { slug: "bad?slug" }], films: [film] } });
  });
  const result = await sitemap();
  assert.equal(read.mock.callCount(), 1);
  assert.equal(result.length, (seoPages.length + 3) * 6);
  assert.equal(new Set(result.map(i => i.url)).size, result.length);
  for (const item of result) {
    assert.doesNotMatch(item.url, /\?|\/pl(?:\/|$)/);
    const languages = item.alternates.languages;
    assert.equal(languages["x-default"], languages.en);
    assert.equal(Object.keys(languages).length, 7);
    assert.ok(Object.values(languages).includes(item.url));
  }
  for (const lang of seoLocales) {
    const origin = SITE_URL + (lang === "pl" ? "" : "/" + lang);
    assert.ok(result.some(i => i.url === origin + "/galeria/" + slug));
    const video = result.find(i => i.url === origin + "/galeria/film/example").videos[0];
    assert.equal(video.title, "Piano &amp; duet");
    assert.ok(video.thumbnail_loc.startsWith(SITE_URL + "/media/photo/"));
    assert.ok(video.content_loc.startsWith(SITE_URL + "/media/video/"));
  }
});

test("Awaria Sanity nie staje się niepełną mapą ani pustą listą albumów", async t => {
  const read = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  await assert.rejects(sitemap(), /503/);
  await assert.rejects(getAlbums(), /503/);
  assert.equal(read.mock.calls[1].arguments[1].cache, "no-store");
});

test("Reguły Next kierują facory do factory w tym samym języku i zachowują 36 wyborów modelu", async () => {
  globalThis.AsyncLocalStorage ??= AsyncLocalStorage;
  const { default: { unstable_getResponseFromNextConfig: request, getRedirectUrl } } =
    await import("next/experimental/testing/server.js");
  for (const lang of seoLocales) {
    const origin = SITE_URL + (lang === "pl" ? "" : "/" + lang);
    const target = origin + "/galeria/" + slug;
    const redirect = await request({ url: target.replace("factory", "facory"), nextConfig });
    assert.equal(redirect.status, 308);
    assert.equal(getRedirectUrl(redirect), target);
    assert.equal(getRedirectUrl(await request({ url: target, nextConfig })), null);
    for (const [path, page] of [["konfigurator", "konfigurator"], ["odkryj-modele", "odkryjModele"]]) {
      const base = origin + "/" + path;
      assert.equal(pageMetadata(lang, page).alternates.canonical, base);
      for (const model of [178, 214, 275]) {
        const response = await request({ url: base + "?model=" + model, nextConfig });
        assert.equal(getRedirectUrl(response), null);
        assert.equal(response.headers.get("x-robots-tag"), null);
      }
    }
  }
});

test("Tytuł albumu zachowuje treść redakcyjną i wymienia markę jeden raz", () => {
  for (const locale of seoLocales) {
    const editorial = `Antonina Waliszewska at ALAUDIS | ${gallerySeo[locale].gallery}`;
    assert.equal(albumTitle(locale, "Test", editorial), editorial);
    assert.equal(albumTitle(locale, "Test", "Recital"), "Recital | ALAUDIS");
    assert.equal(albumTitle(locale, "Gala Alaudis", ""), `Gala Alaudis – ${gallerySeo[locale].photos}`);
    assert.equal(albumTitle(locale, "Recital", ""), `Recital – ${gallerySeo[locale].photos} | ALAUDIS`);
  }
});
