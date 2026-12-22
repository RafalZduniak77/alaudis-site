// Po npm run build uruchom node --test tests/indexing-http.mjs.
// Serwer słucha tylko lokalnie. Podczas testu nie ma połączenia z Sanity.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { test } from "node:test";
import next from "next";

test("Galeria rozróżnia awarię CMS, brak albumu i opublikowany album we wszystkich językach", async t => {
  const request = globalThis.fetch;
  let mode = "error";
  const photo = { _key: "x", width: 800, height: 600, url: "https://cdn.sanity.io/sample.jpg" };
  const album = {
    _id: "test-album", _updatedAt: "2026-12-01", slug: "test-album", category: "events",
    title: { pl: "Tytuł testowy" }, description: { pl: "Opis testowy" }, photos: [photo], photoCount: 1, cover: photo,
  };
  t.mock.method(globalThis, "fetch", async (input, ...args) => {
    const url = new URL(input?.url || input);
    if (!url.hostname.endsWith(".api.sanity.io")) return request(input, ...args);
    if (mode === "error") return new Response(null, { status: 503 });
    return Response.json({ result: mode === "missing" ? null : album });
  });
  const app = next({ dev: false, hostname: "127.0.0.1" });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  t.after(async () => {
    server.closeAllConnections();
    server.close();
    await app.close();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  for (const prefix of ["", "/en", "/de", "/fr", "/es", "/it"]) {
    const base = `http://127.0.0.1:${server.address().port}${prefix}/galeria`;
    mode = "error";
    for (const suffix of ["", "/test-album", "/film/test"]) {
      const response = await request(base + suffix);
      await response.text();
      assert.equal(response.status, 500, base + suffix);
    }
    mode = "missing";
    const missing = await request(base + "/test-album");
    await missing.text();
    assert.equal(missing.status, 404);
    mode = "published";
    const published = await request(base + "/test-album");
    const html = await published.text();
    assert.equal(published.status, 200);
    assert.match(html, /<h1>Tytuł testowy<\/h1>/);
    assert.match(html, /<p[^>]*>Opis testowy<\/p>/);
    assert.match(html, /src="\/media\/photo\/test-album\/img-x/);
    assert.doesNotMatch(html, /cdn\.sanity\.io/);
  }
});
