import { appendFileSync, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  realpathSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { hash, inventory, materials, project, seal, signature } from './check-public.mjs';

const read = file => readFileSync(file, 'utf8');
const validHash = value => /^[a-f0-9]{64}$/.test(value);
const video = path => /\.mp4$/i.test(path);
const normal = path => path.normalize('NFC');
const logo = 'public/logo-alaudis.png';
const supported = /\.(jpe?g|png|webp|mp4)$/i;
const outside = (base, child) => child !== base && !child.startsWith(base + sep);

function safeFile(path) {
  if (!lstatSync(path).isFile() || realpathSync(path) !== path) throw Error('Sprawdź położenie pliku ' + path);
}

function writeChanged(file, text, mode = 0o600) {
  if (existsSync(file)) {
    safeFile(file);
    if (read(file) === text) return;
  }
  const temp = join(dirname(file), '.alaudis-' + randomUUID());
  try {
    writeFileSync(temp, text, { flag: 'wx', mode, flush: true });
    renameSync(temp, file);
  } finally { rmSync(temp, { force: true }); }
}

// Kopie ze wszystkich wersji, także usuniętych lub zastąpionych, są weryfikowane przed pracą.
async function history(archive) {
  const file = join(archive, 'manifest.jsonl');
  safeFile(file);
  const raw = read(file);
  if (!raw.trim() || !raw.endsWith('\n')) throw Error('Pusty lub niekompletny manifest Alaudis. Przywróć pełny rejestr.');
  const rows = raw.trimEnd().split('\n').map(line => JSON.parse(line));
  const outputs = new Map(), latest = new Map(), copies = new Map();
  for (const entry of rows) {
    const { source, backup, output, path } = entry;
    if (!validHash(source) || !validHash(output) || !supported.test(path) || !path.startsWith('public/') ||
        path.split('/').some(s => !s || s === '.' || s === '..') || !supported.test(backup) ||
        backup !== 'oryginaly/' + source + extname(backup).toLowerCase() ||
        (outputs.has(output) && outputs.get(output).source !== source)) throw Error('Nieprawidłowy wpis rejestru ' + path);
    outputs.set(output, entry);
    latest.set(normal(path), entry);
    copies.set(backup, source);
  }
  for (const [backup, source] of copies) {
    const path = join(archive, backup);
    safeFile(path);
    if (await hash(path) !== source) throw Error('Uszkodzona kopia oryginału ' + path);
  }
  return { file, rows, latest, outputs, copies };
}

function graphic(path) {
  return /^(logo[.-]|favicon|apple-touch-icon|znak-wodny|watermark|home-mapa\.|og-|tlo-)/i.test(basename(path)) ||
    /\/(?:przyklady\/tla|icons|ikony|male|thumbs|miniatury)\/|-m\.webp$/i.test(path);
}

function probe(file) {
  const result = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_type,width,height:format_tags=comment', '-of', 'json', file],
    { env: { ...process.env, PATH: process.env.PATH + ':/opt/homebrew/bin:/usr/local/bin' } }));
  if (!result.streams.some(s => s.codec_type === 'video' && s.width && s.height)) throw Error('Brak obrazu w filmie ' + file);
  return result.format?.tags?.comment || '';
}

async function classify(root, path, digest, db) {
  if (/^public\/(?:favicon\.ico|google[a-f0-9]+\.html|models\/(?:alaudis-demo|czerwony-polysk)\.glb)$/i.test(path)) return 'asset';
  if (!supported.test(path)) return 'review';
  const file = join(root, path);
  const prior = db.outputs.get(digest);
  const meta = video(path) ? null : await sharp(file).metadata();
  const marker = meta ? (meta.xmp?.toString() || '') : probe(file);
  if (prior) {
    if (!marker.includes('ZnakWWW-v1:alaudis:' + prior.source) ||
        video(prior.path) !== video(path) || (meta && Math.max(meta.width, meta.height) > 2400))
      throw Error('Plik nie spełnia warunków rejestru ' + path);
    return db.latest.get(normal(path))?.output === digest ? 'valid' : 'alias';
  }
  if (/ZnakWWW/i.test(marker) || readFileSync(file).includes('ZnakWWW-'))
    throw Error('Nierozpoznane wcześniejsze oznaczenie. Ustal pochodzenie lub przywróć oryginał ' + path);
  if (!meta) return 'new';
  if (!['webp', 'jpeg', 'png'].includes(meta.format) ||
      extname(path).toLowerCase().replace(/^\.jpg$/, '.jpeg') !== '.' + meta.format) return 'review';
  if (graphic(path)) return 'asset';
  if ((meta.pages || 1) > 1) return 'review';
  if (Math.max(meta.width, meta.height) < 600 || Math.min(meta.width, meta.height) < 250) return 'thumbnail';
  if (meta.hasAlpha && !path.includes('/duze/') && !(await sharp(file).stats()).isOpaque)
    return path.startsWith('public/konfigurator/') ? 'layer' : 'review';
  return 'new';
}

async function plan(root, archive) {
  const db = await history(archive);
  const files = await inventory(root);
  if (!files.has(logo)) throw Error('Brak oryginalnego logo ALAUDIS w public.');
  const groups = { valid: [], new: [], alias: [], asset: [], thumbnail: [], layer: [], review: [] };
  for (const [path, digest] of files) {
    const group = await classify(root, path, digest, db);
    groups[group].push(path);
  }
  const mp4 = groups.valid.filter(video).length;
  console.log('Plan ALAUDIS • zdjęcia zgodne', groups.valid.length - mp4, '• filmy zgodne', mp4,
    '• sprawdzone kopie', db.copies.size);
  console.log('Do oznaczenia', groups.new.length, '• znane wersje pod inną nazwą', groups.alias.length,
    '• grafiki i pliki techniczne', groups.asset.length, '• miniatury', groups.thumbnail.length, '• warstwy', groups.layer.length);
  for (const path of groups.new) console.log('Kopia i oznaczenie •', path);
  for (const path of groups.alias) console.log('Dopisanie ścieżki bez kodowania •', path);
  for (const path of groups.review) console.error('Oddzielna decyzja przed publikacją •', path);
  if (groups.review.length) throw Error('Nieobsługiwane formaty lub warstwy. Przenieś wskazane pliki poza public do czasu decyzji.');
  return { files, db, groups };
}

// Najpierw zabezpiecz cały zestaw. Nawet przy awarii ostatniej kopii pierwszy plik WWW pozostaje nietknięty.
async function backupAll(root, archive, { files, groups }) {
  for (const path of groups.new) {
    const source = files.get(path);
    const copy = join(archive, 'oryginaly', source + extname(path).toLowerCase());
    if (!existsSync(copy)) {
      writeFileSync(copy, readFileSync(join(root, path)), { mode: 0o600, flag: 'wx', flush: true });
    }
    safeFile(copy);
    if (await hash(copy) !== source) throw Error('Nieprawidłowa kopia ' + copy);
  }
  if (signature(files) !== signature(await inventory(root))) throw Error('Pliki public zmieniono po ustaleniu planu. Powtórz kontrolę.');
}

function encode(root, base) {
  // Wspólne znak.mjs szuka sharp najpierw obok starej kopii projektu.
  // Izolujemy oba narzędzia, by używały biblioteki i logo z aktualnego projektu.
  const tools = mkdtempSync(join(tmpdir(), 'alaudis-narzedzia-'));
  try {
    for (const name of ['zabezpiecz.mjs', 'znak.mjs']) copyFileSync(join(base, 'narzedzia', name), join(tools, name));
    execFileSync(process.execPath, [join(tools, 'zabezpiecz.mjs'), 'alaudis', root, join(base, 'prywatne')], {
      stdio: 'inherit', env: { ...process.env, ALAUDIS_PROJECT: project },
    });
  } finally { rmSync(tools, { recursive: true, force: true }); }
}

function archivePage(root, archive, { db, files }) {
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const currentFiles = new Map([...files].map(([path, digest]) => [normal(path), digest]));
  const links = db.rows.slice().reverse().map(r => {
    const current = currentFiles.get(normal(r.path)) === r.output;
    const preview = current ? '<a href="' + pathToFileURL(join(root, r.path)).href + '">Podgląd WWW</a>' : 'Starsza wersja';
    return '<li><span>' + escape(r.path) + '</span> ' + preview + ' <a href="' + escape(r.backup) +
      '" download="' + escape(basename(r.path)) + '">Zapisz oryginał</a></li>';
  });
  const html = '<!doctype html><html lang="pl"><meta charset="utf-8"><title>Archiwum ALAUDIS</title>' +
    '<style>body{font:16px/1.6 system-ui;max-width:1100px;margin:4% auto;padding:1em;background:#faf9f5;color:#182b2c}' +
    'li{padding:10px;border-bottom:1px solid #ddd}span{display:inline-block;width:64%;overflow-wrap:anywhere}a{margin-left:1em;color:#006849}</style>' +
    '<h1>ALAUDIS • Archiwum prywatne</h1><p>Wyszukaj nazwę przez ⌘F. Najnowsze wpisy są na górze. Zapisuj oryginały poza folderem public.</p><ol>' +
    links.join('\n') + '</ol></html>';
  writeChanged(join(archive, 'Archiwum-ALAUDIS.html'), html);
}

// Jawna lista zapobiega wysyłaniu nowych katalogów roboczych, raportów i nieprzygotowanych plików.
function vercelIgnore(files) {
  const sources = ['app', 'components', 'lib', 'sanity'];
  const paths = [...new Set([...files.keys(), ...[...files.keys()].map(normal)])].sort();
  const dirs = new Set(['public', 'scripts']);
  for (const path of paths) {
    for (let dir = dirname(path); dir !== '.'; dir = dirname(dir)) dirs.add(dir);
  }
  return [
    '# ALAUDIS • Plik tworzony przez scripts/prepare-media.mjs', '*',
    ...sources.flatMap(dir => ['!' + dir, '!' + dir + '/**']),
    ...['package.json', 'package-lock.json', 'tsconfig.json', 'next.config.ts', 'proxy.ts', 'sanity.config.ts',
      'sanity.cli.ts', 'eslint.config.mjs', 'postcss.config.mjs'].map(p => '!' + p),
    ...[...dirs].sort().flatMap(dir => ['!' + dir, dir + '/*']),
    '!scripts/check-public.mjs', '!' + seal, ...paths.map(p => '!' + p),
    '**/.DS_Store', '**/.swift', '**/.env*', '**/*.pem', '**/*.key', '**/prywatne/**', '**/oryginaly/**', '**/manifest.jsonl', ''
  ].join('\n');
}

export async function prepare({ root = project, base = materials, check = false, automatic = false } = {}) {
  root = realpathSync(root);
  if (JSON.parse(read(join(root, 'package.json'))).name !== 'alaudis-site') throw Error('To nie jest projekt ALAUDIS.');
  const archive = join(realpathSync(base), 'prywatne', 'alaudis');
  if (realpathSync(archive) !== archive || realpathSync(join(archive,'oryginaly')) !== join(archive,'oryginaly') ||
      !outside(root, archive) || !outside(archive, root)) throw Error('Wymagane osobne archiwum Alaudis bez dowiązań.');
  for (const file of ['raport.json', 'przebiegi.jsonl']) {
    const path = join(archive, file);
    if (existsSync(path)) safeFile(path);
  }
  let state = await plan(root, archive);
  const { groups, files, db } = state;
  const count = groups.new.length + groups.alias.length;
  const pending = () => [[join(root, seal), signature(state.files)],
    [join(root, '.vercelignore'), vercelIgnore(state.files)]];
  const changed = pending().some(([file, value]) => !existsSync(file) || read(file) !== value);
  if (check) {
    console.log('Kontrola bez zapisu.', count || changed ? 'Uruchom przygotowanie przed publikacją.' : 'Wszystkie pliki są gotowe.');
    return !(count || changed);
  }
  const lock = join(archive, '.przygotowanie-alaudis');
  if (existsSync(lock)) throw Error('Trwa przygotowanie lub pozostała blokada po przerwaniu pracy ' + lock);
  if (count) {
    mkdirSync(lock, { mode: 0o700 });
    try {
      await backupAll(root, archive, state);
      if (groups.new.length) {
        console.log('Kopie wszystkich nowych oryginałów zweryfikowane. Rozpoczynam oznaczanie.');
        encode(root, base);
      }
      for (const path of groups.alias) {
        const entry = db.outputs.get(files.get(path));
        appendFileSync(db.file, JSON.stringify({ ...entry, path }) + '\n', { flush: true });
      }
      state = await plan(root, archive);
      if (state.groups.new.length || state.groups.alias.length) throw Error('Nie wszystkie pozycje zostały przygotowane.');
    } finally { rmdirSync(lock); }
  }
  if (!automatic || count) {
    archivePage(root, archive, state);
    console.log('Prywatne podglądy i oryginały •', join(archive, 'Archiwum-ALAUDIS.html'));
  }
  for (const [file, value] of pending()) writeChanged(file, value, 0o644);
  console.log('Gotowe • oznaczono', groups.new.length, '• dopisano ścieżki', groups.alias.length, '• niczego nie opublikowano.');
  return true;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.length && (args.length !== 1 || !['--check', '--auto'].includes(args[0]))) throw Error('Dozwolony parametr to --check.');
    if (!await prepare({ check: args[0] === '--check', automatic: args[0] === '--auto' })) process.exitCode = 2;
  } catch (error) {
    console.error('ALAUDIS • Wstrzymano przygotowanie.', error.message);
    process.exitCode = 1;
  }
}
