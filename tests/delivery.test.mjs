import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { evaluate, parse } from "groq-js";
import sharp from "sharp";
import { filmMarkPosition } from "../lib/gallery/film-mark.ts";
import { publicItem, publicPhoto } from "../lib/gallery/public-media.ts";
import { mediaResponse } from "../lib/gallery/delivery.ts";

const photo = "https://cdn.sanity.io/images/example/gallery/example-2400x1600.jpg";
const video = "https://cdn.sanity.io/files/example/gallery/concert.mp4";
const request = (path, init) => new Request("https://alaudis.eu/media/" + path, init);
const deliver = (req, type, url) => mediaResponse(req, type, "example", "gallery", async () => url);

test("Nakładka znajduje się w obrębie nagrania, również przy pionowym filmie i na telefonie", () => {
  for (const [w, h, vw, vh] of [[1920, 900, 1080, 1920], [320, 730, 1920, 1080], [970, 500, 1280, 720]]) {
    const { top, right, width } = filmMarkPosition(w, h, vw, vh, true, false);
    const scale = Math.min(w / vw, h / vh);
    const x = (w - scale * vw) / 2;
    const y = (h - scale * vh) / 2;
    assert.ok(width > 0 && right > x && right + width < w - x);
    assert.ok(top > y && top + width * 295 / 480 < h - y);
  }
  assert.deepEqual(filmMarkPosition(500, 800, 1920, 1080, false, true), { right: 15, top: 176, width: 54 });
});

test("Nowe publikacje Sanity korzystają z /media na listach, w albumach, w mapie i w Rzemiośle", async t => {
  const site = createJiti(import.meta.url, {
    alias: {
      "@": fileURLToPath(new URL("../", import.meta.url)),
      "server-only": fileURLToPath(new URL("../node_modules/next/dist/compiled/server-only/empty.js", import.meta.url)),
    },
    fsCache: false,
  });
  const cms = await site.import("../lib/gallery/server.ts");
  const image = { _id: "img", _type: "sanity.imageAsset", url: photo };
  const file = { _id: "file", _type: "sanity.fileAsset", url: video.replace(".mp4", ".webm"), mimeType: "video/webm" };
  const poster = { asset: { _ref: image._id } };
  const album = {
    _id: "album", _type: "galleryAlbum", slug: { current: "kalisz" }, category: "events",
    photos: Array.from({ length: 25 }, (_, i) => ({ ...poster, _key: "q" + i })),
  };
  const film = { _id: "concert", _type: "galleryVideo", poster, title: { pl: "Piano" }, video: { asset: { _ref: file._id } } };
  const dataset = [image, file, album, film, { ...film, _id: "studio", section: "craft" },
    { ...film, _id: "drafts.concert" }, { ...album, _id: "versions.new.album" }];
  t.mock.method(globalThis, "fetch", async ({ searchParams }) => {
    assert.equal(searchParams.get("perspective"), "published");
    const params = {};
    for (const [name, value] of searchParams) if (name.startsWith("$")) params[name.slice(1)] = JSON.parse(value);
    const result = await (await evaluate(parse(searchParams.get("query")), { dataset, params })).get();
    return Response.json({ result });
  });
  const list = await cms.getAlbums();
  const page = await cms.getAlbum("kalisz");
  const more = await cms.getAlbumPhotos("kalisz", 24);
  const movie = await cms.getVideo("concert");
  const craft = await cms.getCraftVideos();
  const map = await cms.getGallerySitemap(3600);
  assert.doesNotMatch(JSON.stringify({ list, page, more, movie, craft, map }), /cdn\.sanity\.io/);
  assert.equal(list.items.length, 2);
  assert.equal(page.photos[0].url, "/media/photo/album/img-q0");
  assert.equal(more.photos[0].url, "/media/photo/album/img-q24");
  assert.equal(movie.video.url, "/media/video/concert/film");
  assert.equal(craft[0].src, "/media/video/studio/film");
  assert.equal(craft[0].poster, "/media/photo/studio/poster");
  assert.equal(craft[0].mimeType, "video/webm");
  assert.equal(map.films.length, 2);
  assert.equal(await cms.publishedAsset("album", "img-q24"), photo);
  assert.equal(await cms.publishedAsset("studio", "film"), file.url);
  assert.equal(await cms.publishedAsset("studio", "poster"), photo);
  assert.equal(await cms.publishedAsset("drafts.concert", "film"), null);
  assert.equal(await cms.publishedAsset("versions.new.album", "img-q0"), null);
  assert.equal(await cms.publishedAsset("album", "film"), null);
});

test("No Sanity origin URL in album pages, lists, films or covers", () => {
  const cover = { _key: "q", url: photo };
  const album = { _id: "album", category: "events", cover };
  const film = { _id: "concert", category: "video", cover, video: {url: video} };
  const result = [publicPhoto(cover, "album"), publicItem(album), publicItem(film)];
  assert.doesNotMatch(JSON.stringify(result), /cdn.sanity/);
  assert.equal(result[1].cover.url, "/media/photo/album/img-q");
  assert.equal(result[2].video.url, "/media/video/concert/film");
  assert.equal(result[2].cover.url, "/media/photo/concert/poster");
  assert.equal(cover.url, photo);
});

test("Unpublished, unrelated and malformed media requests never reach the asset host", async t => {
  const blocked = t.mock.method(globalThis, "fetch", () => { throw Error("unexpected request"); });
  for (const source of [null, video, photo.replace("gallery", "draft"), photo.replace("cdn.sanity.io", "example.org")]) {
    assert.equal((await deliver(request("photo/a/img-p"), "photo", source)).status, 404);
  }
  for (const query of ["?w=6000", "?w=0", "?w=320&w=960", "?dl=1", "?share=1&w=1600"]) {
    assert.equal((await deliver(request("photo/a/img-p" + query), "photo", photo)).status, 400);
  }
  assert.equal(blocked.mock.callCount(), 0);
});

test("CMS images carry a visible mark, keep their proportions and have a cropped social preview", async t => {
  const original = await sharp({create:{width:1600,height:1000,channels:3,background:"#222"}}).jpeg().toBuffer();
  t.mock.method(globalThis, "fetch", async () => new Response(original,{headers:{"Content-Type":"image/jpeg"}}));
  const view = await deliver(request("photo/a/img-p?w=640"), "photo", photo);
  assert.equal(view.status, 200);
  assert.equal(view.headers.get("content-type"), "image/webp");
  const buffer = Buffer.from(await view.arrayBuffer());
  const info = await sharp(buffer).metadata();
  assert.deepEqual([info.width,info.height],[640,400]);
  const corner = await sharp(buffer).extract({left:520,top:300,width:120,height:100}).raw().toBuffer();
  assert(Math.max(...corner)>95);
  const preview = await deliver(request("photo/a/img-p?share=1"), "photo", photo);
  const previewBuffer = Buffer.from(await preview.arrayBuffer());
  const meta = await sharp(previewBuffer).metadata();
  assert.deepEqual([meta.width,meta.height,meta.format],[1200,630,"jpeg"]);
  const logo = await sharp(previewBuffer).extract({left:1050,top:520,width:150,height:110}).raw().toBuffer();
  assert(Math.max(...logo)>95);
});

test("Pionowe zdjęcie i plakat Sanity zachowują limit 2400 px, a HEAD nie zwraca obrazu", async t => {
  const original = await sharp({create:{width:1000,height:3000,channels:3,background:"#222"}}).jpeg().toBuffer();
  t.mock.method(globalThis, "fetch", async url => {
    assert.equal(url.searchParams.get("h"), "2400");
    assert.equal(url.searchParams.get("fit"), "max");
    return new Response(original,{headers:{"Content-Type":"image/jpeg"}});
  });
  const view = await deliver(request("photo/a/img-p?w=2400"), "photo", photo);
  const bytes = Buffer.from(await view.arrayBuffer());
  const { width, height } = await sharp(bytes).metadata();
  assert.deepEqual([width, height], [800, 2400]);
  const head = await deliver(request("photo/a/poster?w=2400", { method: "HEAD" }), "photo", photo);
  assert.equal(head.status, 200);
  assert.equal(head.body, null);
  assert.equal(head.headers.get("content-length"), String(bytes.length));
});

test("Film playback supports HEAD, seeking and 416 without disclosing CDN headers", async t => {
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url.href, video);
    const headers = { "Content-Type":"video/mp4","Accept-Ranges":"bytes","X-Source":video };
    if (opts.method==="HEAD") return new Response(null,{headers});
    if (opts.headers.get("Range")==="bytes=99-") return new Response(null,{status:416,headers:{"Content-Range":"bytes */10"}});
    assert.equal(opts.headers.get("Range"),"bytes=3-5");
    return new Response("345",{status:206,headers:{...headers,"Content-Length":"3","Content-Range":"bytes 3-5/10"}});
  });
  const play = init => deliver(request("video/concert/film",init), "video", video);
  assert.equal((await play({method:"HEAD"})).status,200);
  const part = await play({headers:{range:"bytes=3-5"}});
  assert.equal(part.status,206);
  assert.equal(await part.text(),"345");
  assert.equal(part.headers.get("content-range"),"bytes 3-5/10");
  assert.equal(part.headers.get("x-source"),null);
  assert.equal((await play({headers:{range:"bytes=99-"}})).status,416);
});

test("WebM zachowuje zakres końcowy, błędny format i żądanie wielu zakresów są odrzucane", async t => {
  const source = video.replace(".mp4", ".webm");
  const upstream = t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url.href, source);
    assert.equal(opts.headers.get("Range"), "bytes=-2");
    return new Response("89", { status: 206, headers: { "Content-Type": "video/webm", "Content-Range": "bytes 8-9/10" } });
  });
  const play = range => deliver(request("video/concert/film", { headers: { range } }), "video", source);
  const response = await play("bytes=-2");
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-type"), "video/webm");
  assert.equal(await response.text(), "89");
  assert.equal((await play("bytes=1-2,5-6")).status, 416);
  assert.equal(upstream.mock.callCount(), 1);
  upstream.mock.mockImplementation(async () => new Response("not a film", { headers: { "Content-Type": "text/html" } }));
  assert.equal((await play("bytes=0-")).status, 502);
});
