// Utrudnia osadzanie plików na obcych stronach. Nagłówki przeglądarki
// i liczniki jednej instancji nie zapewniają prywatności pliku.
const partners = new Set([
  'saprenovation.com', 'www.saprenovation.com', 'dealers.saprenovation.com',
  'saprenovation.eu', 'www.saprenovation.eu', 'alaudis.eu', 'www.alaudis.eu',
]);
const preview = /^(?:(?:www|images)\.google\.(?:com|pl|de|co\.uk|fr|it|es)|www\.bing\.com|www\.facebook\.com|www\.linkedin\.com)$/;
// Te same rozszerzenia filmów obejmuje statyczny matcher w proxy.ts.
const videoFile = /\.(?:mp4|webm|mov|m4v|ogv|avi|mkv|mpe?g|wmv)$/i;

function allowedSource(value, origin) {
  if (!URL.canParse(value)) return false;
  const source = new URL(value);
  return source.origin === origin || (source.protocol === 'https:' &&
    (partners.has(source.hostname) || preview.test(source.hostname)));
}

// Budżet IP na jednej instancji. Duża galeria SAP zawiera 147 miniaturek.
// Bez zapisu na dysk i logowania. Po minucie bezczynności wpis wygasa.
const visitors = new Map();
const capacity = 480;
function limited(ip, cost, now) {
  if (!ip || ip.length > 45) return false;
  const previous = visitors.get(ip);
  const available = previous ? Math.min(capacity, previous.remaining + (now - previous.time) / 125) : capacity;
  visitors.delete(ip);
  while (visitors.size) {
    const [oldest, record] = visitors.entries().next().value;
    if (visitors.size < 2048 && now - record.time < 60_000) break;
    visitors.delete(oldest);
  }
  const denied = available < cost;
  visitors.set(ip, { time: now, remaining: denied ? available : available - cost });
  return denied;
}

function reject(status) {
  const headers = new Headers({ 'Cache-Control': 'private, no-store' });
  if (status === 429) headers.set('Retry-After', '5');
  return new Response(null, { status, headers });
}

/** @param {Request} request */
export function checkMediaAccess(request, now = Date.now()) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const { pathname, origin } = new URL(request.url);
  const headers = request.headers;
  const site = headers.get('sec-fetch-site');
  const source = headers.get('origin') || headers.get('referer');
  const video = pathname.startsWith('/media/video/') || videoFile.test(pathname);
  const document = headers.get('sec-fetch-dest') === 'document';
  // Zachowaj podglądy udostępnianych linków i wejścia z wyszukiwarki.
  if (pathname === '/og-alaudis.jpg' || pathname === '/assets/og-default.jpg') return null;
  if (document && video) return reject(403);
  if (!document && site !== 'same-origin' &&
      (source ? !allowedSource(source, origin) : site === 'cross-site')) return reject(403);

  // Brak Referer jest normalny u robotów i przy ustawieniach prywatności.
  // Bez wyjątków zależnych od deklarowanej nazwy User-Agent.
  if (request.method === 'HEAD') return null;
  if (process.env.VERCEL === '1' && headers.get('x-vercel-verified-bot') === 'true' &&
      ['search_engine_crawler', 'preview'].includes(headers.get('x-vercel-bot-category'))) return null;
  const ip = headers.get('x-vercel-forwarded-for') || headers.get('x-forwarded-for')?.split(',')[0].trim();
  const seek = video && /^bytes=[1-9]\d*-\d*$/i.test(headers.get('range') || '');
  const cost = seek ? 0.25 : video ? 6 : 1;
  return limited(ip, cost, now) ? reject(429) : null;
}
