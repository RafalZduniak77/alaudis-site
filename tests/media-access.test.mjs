import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createJiti } from 'jiti';
import { checkMediaAccess } from '../lib/media-access.mjs';

const trial = (path, headers) => checkMediaAccess(new Request('https://alaudis.eu' + path, { headers }), 1000);

test('Galeria, konfigurator, odtwarzacz i podglądy z własnych stron', () => {
  for (const path of ['/media/photo/123', '/_next/image?url=%2Fhero.png&w=1280', '/konfigurator/mostki-buk.JPG', '/api/gallery/albums']) {
    assert.equal(trial(path, { referer: 'https://alaudis.eu/galeria' }), null);
    assert.equal(trial(path, { referer: 'https://saprenovation.com/pl/', 'sec-fetch-site': 'cross-site' }), null);
    assert.equal(trial(path, { 'sec-fetch-site': 'same-origin' }), null);
    assert.equal(trial(path, { referer: 'https://alaudis.eu.example.org/' }).status, 403);
    assert.equal(trial(path, { 'sec-fetch-site': 'cross-site' }).status, 403);
  }
  assert.equal(trial('/media/photo/123', { referer: 'https://www.google.com/' }), null);
  assert.equal(trial('/og-alaudis.jpg', { 'sec-fetch-site': 'cross-site' }), null);
});

test('Odtwarzanie, indeksowanie i przewijanie bez otwierania pliku w osobnej karcie', () => {
  for (const path of ['/media/video/film', '/historia-video-web/historia-01.mp4']) {
    assert.equal(trial(path, { 'sec-fetch-dest': 'document' }).status, 403);
    assert.equal(trial(path, { 'user-agent': 'Googlebot-Video/1.0' }), null);
    assert.equal(trial(path, { 'sec-fetch-dest': 'video', range: 'bytes=0-' }), null);
    const seek = { 'x-forwarded-for': '192.0.2.3', 'sec-fetch-dest': 'video', range: 'bytes=45000-85000' };
    for (let i = 0; i < 300; i++) assert.equal(trial(path, seek), null);
    assert.equal(trial(path, { ...seek, referer: 'https://example.org/' }).status, 403);
  }
});

test('Limit nie jest współdzielony przez wszystkich użytkowników', () => {
  const headers = { 'x-vercel-forwarded-for': '2001:db8::1' };
  for (let i = 0; i < 480; i++) assert.equal(trial('/media/photo/123', headers), null);
  const denied = trial('/media/photo/123', headers);
  assert.equal(denied.status, 429);
  assert.match(denied.headers.get('cache-control'), /no-store/);
  assert.equal(trial('/media/photo/123', { 'x-vercel-forwarded-for': '2001:db8::2' }), null);
});

test('Proxy Next rozpoznaje formaty i wielkość liter, pomija strony, formularze i panel', async () => {
  globalThis.AsyncLocalStorage ??= AsyncLocalStorage;
  const { default: { unstable_doesMiddlewareMatch: match } } = await import('next/experimental/testing/server.js');
  const { config, proxy } = await createJiti(import.meta.url, { fsCache: false }).import('../proxy.ts');
  const images = ['jpg', 'JPG', 'JpEg', 'JFIF', 'PNG', 'apng', 'WEBP', 'Avif', 'GIF', 'HEIC', 'heif', 'TIF', 'tiff', 'svg', 'Bmp', 'jxl'];
  const videos = ['MP4', 'WebM', 'mov', 'M4V', 'OGV', 'avi', 'mkv', 'mpeg', 'mpg', 'WMV'];
  const other = ['mp3', 'M4A', 'ogg', 'wav', 'flac', 'aac', 'GLB', 'gltf', 'usdz'];
  for (const ext of [...images, ...videos, ...other]) {
    const url = '/nowy%20album/01.' + ext + '?v=2';
    assert.ok(match({ config, url }), url);
    const headers = { 'sec-fetch-site': 'cross-site', referer: 'https://example.org/' };
    const denied = proxy(new Request('https://alaudis.eu' + url, { headers }));
    assert.equal(denied.status, 403, url);
    assert.match(denied.headers.get('cache-control'), /no-store/);
    if (videos.includes(ext)) {
      assert.equal(trial(url, { 'sec-fetch-dest': 'document' }).status, 403, url);
      assert.equal(trial(url, { 'sec-fetch-dest': 'video', range: 'bytes=0-63' }), null, url);
    }
  }
  for (const url of ['/media/video/id/film', '/media/photo/id/img-x?w=640', '/api/gallery/albums', '/_next/image?url=%2Fhero.png&w=640&q=75']) {
    assert.ok(match({ config, url }), url);
  }
  for (const url of ['/robots.txt', '/sitemap.xml', '/api/configuration', '/api/presentation',
    '/panel-galerii', '/panel-galerii/album.JPG', '/_next/static/main.js', '/it/fortepiany/alaudis-178', '/it/polityka-prywatnosci']) {
    assert.equal(match({ config, url }), false, url);
  }
  for (const prefix of ['', '/en', '/de', '/fr', '/es', '/it']) {
    for (const path of ['/galeria', '/kontakt', '/konfigurator?model=178', '/odkryj-modele?model=275']) {
      assert.equal(match({ config, url: prefix + path }), false, prefix + path);
    }
  }
  const vary = proxy(new Request('https://alaudis.eu/hero.png')).headers.get('vary');
  for (const key of ['Accept', 'Sec-Fetch-Dest', 'Sec-Fetch-Site', 'Origin', 'Referer']) assert.ok(vary.split(', ').includes(key));
});

test('Partnerzy SAP, wyszukiwarki i podglądy korzystają z właściwych domen HTTPS', () => {
  const share = '/media/photo/album/img-cover?share=1';
  for (const host of ['saprenovation.com', 'www.saprenovation.com', 'dealers.saprenovation.com',
    'saprenovation.eu', 'www.saprenovation.eu', 'www.alaudis.eu', 'www.google.pl', 'images.google.fr',
    'www.facebook.com', 'www.linkedin.com', 'www.bing.com']) {
    assert.equal(trial(share, { 'sec-fetch-site': 'cross-site', referer: 'https://' + host + '/' }), null, host);
  }
  for (const origin of ['http://saprenovation.com', 'https://saprenovation.com.example.org', 'https://www.facebook.com.example.org', 'null']) {
    assert.equal(trial(share, { origin, referer: 'https://saprenovation.com/' }).status, 403);
  }
  assert.equal(trial('/media/video/id/film', { origin: 'https://saprenovation.com', range: 'bytes=5-80' }), null);
  assert.equal(trial(share, { 'user-agent': 'facebookexternalhit/1.1' }), null);
  assert.equal(trial(share, { 'user-agent': 'Googlebot', referer: 'https://example.org/' }).status, 403);
});

test('Limit uwzględnia przewijanie, odnawia się i rozróżnia status bota od samej nazwy', t => {
  t.mock.property(process, 'env', { ...process.env, VERCEL: '0' });
  const path = '/film.MOV';
  const headers = { 'x-vercel-forwarded-for': '192.0.2.21', 'user-agent': 'Googlebot' };
  for (let i = 0; i < 80; i++) assert.equal(trial(path, headers), null);
  const denied = trial(path, headers);
  assert.equal(denied.status, 429);
  assert.equal(denied.headers.get('retry-after'), '5');
  const bot = { ...headers, 'x-vercel-verified-bot': 'true', 'x-vercel-bot-category': 'search_engine_crawler' };
  assert.equal(trial(path, bot).status, 429);
  process.env.VERCEL = '1';
  assert.equal(trial(path, headers).status, 429);
  assert.equal(trial(path, bot), null);
  assert.equal(trial(path, { ...bot, 'x-vercel-bot-category': 'preview' }), null);
  assert.equal(trial(path, { ...bot, 'x-vercel-bot-category': 'other' }).status, 429);
  const request = new Request('https://alaudis.eu' + path, { headers });
  assert.equal(checkMediaAccess(request, 1500).status, 429);
  assert.equal(checkMediaAccess(new Request(request, { headers: { ...headers, range: 'bytes=120-320' } }), 1500), null);
  assert.equal(checkMediaAccess(request, 6000), null);
});
