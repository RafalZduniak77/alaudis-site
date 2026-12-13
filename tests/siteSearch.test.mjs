import { test } from "node:test";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { pageMetadata, seoLocales, sitePages } from "../lib/seo.ts";
import { searchSite } from "../lib/siteSearch.ts";
import { alaudisStoryContent, collectionIds } from "../components/alaudisStoryContent.ts";

const pages = sitePages("pl").map(page => page.page === "home" ? { ...page, label: "Strona główna" } : page);
const results = query => searchSite(pages, query, "pl").map(page => page.href);

test("Polskie frazy prowadzą do marki, także z literówkami i ukośnikami", () => {
  for (const phrase of [
    "POLKI FORTEPIAN",
    "POLSKI FORTEPIAN AKUSTYCZNY",
    "NOWY POLSKI FORTEPIAN",
    "NOWY POLSKI FORETEPIAN AKUSTYCZNY",
    "POLSKI KOSMICZNY FORTEPIAN",
    "/SKOWRONEK POLSKI FORTEPIAN",
    "/SKOWRONEK NOWY POLSKI FORTEPIAN",
  ]) {
    assert.equal(results(phrase)[0], "/", phrase);
  }
  assert.deepEqual(results("POLKI FORTEPIAN"), results("polski fortepian"));
  assert.deepEqual(results("polski   foretepian"), results("polski fortepian"));
  assert.ok(results("Skowronek / nowy polski fortepian").includes("/historia"));
  assert.deepEqual(results("alauda"), ["/historia"]);
});

test("Cena i nazwa lub numer modelu prowadzą do właściwej karty", () => {
  for (const [phrase, id] of [
    ["178 cena", 178], ["wycena modelu 214", 214], ["DREAM – ile kosztuje?", 275],
    ["ONE 178", 178], ["oferta LEO", 214], ["ALAUDIS 275", 275],
  ]) {
    assert.equal(results(phrase)[0], `/fortepiany/alaudis-${id}`, phrase);
  }
  for (const phrase of ["cena", "wycena", "cennik", "ile kosztuje fortepian"]) {
    assert.ok(results(phrase).includes("/kontakt"), phrase);
  }
});

test("Kontakt, prezentacje i wyszukiwanie bez polskich znaków", () => {
  for (const phrase of ["tel", "telefon", "numer telefonu", "zadzwoń", "whatsapp"]) {
    assert.deepEqual(results(phrase), ["/kontakt"]);
  }
  for (const phrase of ["próba", "umow prezentacje", "prezentacja fortepianu"]) {
    assert.equal(results(phrase)[0], "/odwiedz-atelier");
  }
  assert.ok(results("Mozdzer").includes("/artysci"));
  assert.deepEqual(results("   "), pages.map(page => page.href));
  assert.deepEqual(results("nieistniejący produkt"), []);
  assert.deepEqual(searchSite(sitePages("en"), "skowronek", "en"), []);
  assert.equal(searchSite(sitePages("en"), "LEO 214", "en")[0].href, "/en/fortepiany/alaudis-214");
});

test("Publiczna treść i metadane zawierają poprawne formy wyrazów", () => {
  const { title } = pageMetadata("pl", "home");
  assert.match(title, /nowy polski fortepian akustyczny/i);
  assert.match(alaudisStoryContent.PL.collectionIntro, /skowronek/i);
  assert.doesNotMatch(JSON.stringify([pages, alaudisStoryContent.PL]), /\bpolki\b|foretepian|kosmiczny/i);
});

test("Każdy język menu prowadzi do istniejącej sekcji kolekcji", () => {
  for (const locale of seoLocales) {
    assert.ok(collectionIds[locale]);
    assert.equal(collectionIds[locale], alaudisStoryContent[locale.toUpperCase()].collectionId);
  }
});

test("Udostępniane modele mają osobne podglądy i adresy we wszystkich językach", () => {
  for (const locale of seoLocales) {
    const images = new Set();
    for (const id of ["178", "214", "275"]) {
      const { openGraph, twitter, alternates } = pageMetadata(locale, "model" + id);
      assert.equal(openGraph.url, alternates.canonical);
      assert.ok(openGraph.url.endsWith("/fortepiany/alaudis-" + id));
      const image = new URL(openGraph.images[0].url);
      assert.equal(image.host, "alaudis.eu");
      assert.equal(twitter.images[0], image.href);
      assert.ok(existsSync("public" + decodeURIComponent(image.pathname)));
      images.add(image.href);
    }
    assert.equal(images.size, 3);
  }
});
