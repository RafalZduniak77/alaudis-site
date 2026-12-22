import sharp from "sharp";
import mark from "./mark.json" with { type: "json" };

const brand = Buffer.from(mark, "base64");
const widths = new Set([320, 640, 960, 1000, 1200, 1280, 1440, 1600, 1920, 2400]);

function fail(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}

// Klient otrzymuje jedynie pochodny obraz z logo. Nie przekazujemy parametrów
// od użytkownika do Sanity, w tym żądań zwrócenia pliku źródłowego.
async function image(request: Request, url: URL, width: number, share: boolean) {
  const height = share ? 630 : 2400;
  url.search = new URLSearchParams({ w: String(width), h: String(height), fit: share ? "crop" : "max", fm: "jpg", q: "90" }).toString();
  const response = await fetch(url, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) return fail(502);
  const source = sharp(Buffer.from(await response.arrayBuffer()), { limitInputPixels: 2400 * 2400 });
  const { data, info } = await source.rotate().resize(width, height, { fit: share ? "cover" : "inside", withoutEnlargement: !share })
    .raw().toBuffer({ resolveWithObject: true });
  const side = Math.min(info.width, info.height);
  const margin = Math.round(side * 0.02);
  const logo = await sharp(brand).resize({
    width: Math.min(Math.ceil(info.width / 4), Math.max(70, Math.round(side * 0.15))),
    height: Math.max(1, Math.round(info.height / 5)), fit: "inside",
  }).png().toBuffer({ resolveWithObject: true });
  const stamped = sharp(data, { raw: info }).composite([{ input: logo.data,
    left: info.width - margin - logo.info.width, top: info.height - margin - logo.info.height }]);
  const bytes = await (share ? stamped.jpeg({ quality: 87 }) : stamped.webp({ quality: 84 })).toBuffer();
  return new Response(request.method === "HEAD" ? null : new Uint8Array(bytes), { headers: {
    "Content-Type": share ? "image/jpeg" : "image/webp", "Content-Length": String(bytes.length),
    "Cache-Control": "public, max-age=300, s-maxage=600", "X-Content-Type-Options": "nosniff",
  } });
}

// Przewijanie na iOS i w innych przeglądarkach wymaga obsługi pojedynczych
// zakresów bajtów. Wideo przesyłamy strumieniowo bez buforowania dużych plików.
async function film(request: Request, url: URL) {
  const range = request.headers.get("range");
  if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) return fail(416);
  const headers = new Headers({ "Accept-Encoding": "identity" });
  if (range) headers.set("Range", range);
  const response = await fetch(url, {
    method: request.method, headers, cache: "no-store", redirect: "error", signal: request.signal,
  });
  const result = new Headers({ "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" });
  for (const name of ["Content-Type", "Content-Length", "Content-Range", "Accept-Ranges"]) {
    const value = response.headers.get(name);
    if (value) result.set(name, value);
  }
  if (response.status === 416) {
    await response.body?.cancel();
    result.delete("Content-Length");
    return new Response(null, { status: 416, headers: result });
  }
  if (![200, 206].includes(response.status) || !/^video\/(mp4|webm)(;|$)/i.test(result.get("Content-Type") || "")) {
    await response.body?.cancel();
    return fail(502);
  }
  return new Response(response.body, { status: response.status, headers: result });
}

export async function mediaResponse(request: Request, kind: "photo" | "video", project: string, dataset: string, lookup: () => Promise<string | null>) {
  const params = new URL(request.url).searchParams;
  const share = params.get("share") === "1";
  const width = share ? 1200 : Number(params.get("w") ?? 1920);
  if (!widths.has(width) || params.size > 1 || (params.size && (kind === "video" || (!share && !params.has("w"))))) return fail(400);
  try {
    const source = await lookup();
    if (!source) return fail(404);
    const url = new URL(source);
    const prefix = kind === "video" ? "files" : "images";
    if (url.origin !== "https://cdn.sanity.io" || url.username || url.password ||
        !url.pathname.startsWith(`/${prefix}/${project}/${dataset}/`)) return fail(404);
    return await (kind === "video" ? film(request, url) : image(request, url, width, share));
  } catch {
    return fail(502);
  }
}
