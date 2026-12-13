import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanAttribution, pageGroup, resolveEntry } from "../lib/attribution.ts";
import { inquiryRecord } from "../lib/inquiry.ts";

const site = "https://alaudis.eu";
const model = new URL(site + "/de/fortepiany/alaudis-214?utm_source=instagram&utm_medium=social&utm_campaign=alaudis_leo_214&utm_content=story");
test("Kampania zachowuje źródło i instrument przy przejściu między językami", () => {
  const entry = resolveEntry(model, "https://l.instagram.com/", null);
  assert.deepEqual(entry, { source: "instagram", campaign: "alaudis_leo_214", content: "story", landing: "214" });
  assert.equal(resolveEntry(new URL(site + "/odwiedz-atelier?model=214"), model.href, entry), entry);
  assert.equal(resolveEntry(new URL(site + "/en"), "", entry), entry);
  assert.equal(resolveEntry(new URL(site), "https://m.facebook.com/", entry).source, "facebook");
  assert.equal(resolveEntry(new URL(site), "https://www.google.pl/search?q=fortepian", null).source, "google");
  assert.equal(resolveEntry(new URL(site), "https://notgoogle.com", null).source, "other");
  assert.equal(pageGroup("/fr/galeria/film/abc"), "galeria");
});

test("Serwer nie przechowuje obcych pól, pełnego referrera ani nieznanych UTM", () => {
  assert.equal(cleanAttribution({ source: "test@example.com" }), null);
  assert.deepEqual(cleanAttribution({ source: "google", campaign: "ABC\nBcc: spam", content: "test@example.com", name: "Jan" }),
    { source: "google", campaign: "none", content: "none", landing: "other" });
  const result = resolveEntry(new URL(site + "/?utm_source=private&utm_content=personal"), "https://example.com/private", null);
  assert.deepEqual(result, { source: "other", campaign: "none", content: "none", landing: "home" });
});

test("Nagłówki rozróżniają źródło, model ostateczny i typ sprawy. Bez zgody źródło jest nieznane", () => {
  const a = inquiryRecord("presentation", "ALAUDIS DREAM 275", resolveEntry(model, "", null));
  const b = inquiryRecord("configuration", "ALAUDIS ONE 178", null);
  assert.notEqual(a.headers["X-Alaudis-Id"], b.headers["X-Alaudis-Id"]);
  assert.equal(a.headers["X-Alaudis-Kind"], "presentation");
  assert.equal(a.headers["X-Alaudis-Campaign"], "alaudis_leo_214");
  assert.equal(a.headers["X-Alaudis-Model"], "275");
  assert.equal(b.headers["X-Alaudis-Source"], "unknown");
  assert.match(b.footer, /brak pomiaru/);
});
