// Jedna suma paczki WWW. Vercel nie potrzebuje prywatnego rejestru ani oryginałów.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, lstatSync, readFileSync, readdirSync, renameSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

export const project = fileURLToPath(new URL('../', import.meta.url));
export const materials = join(homedir(), 'Desktop', 'NOWA STRONA SAP', 'Ochrona-materialow');
export const seal = 'scripts/public.sha256';

export async function hash(file) {
  if (!lstatSync(file).isFile()) throw Error('Oczekiwano zwykłego pliku ' + file);
  const digest = createHash('sha256');
  for await (const chunk of createReadStream(file)) digest.update(chunk);
  return digest.digest('hex');
}

export async function inventory(root) {
  const files = new Map();
  async function visit(name) {
    const dir = join(root, name);
    if (!lstatSync(dir).isDirectory()) throw Error('Nieprawidłowy katalog ' + dir);
    const names = new Set();
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      if (item.name === '.DS_Store') continue;
      const path = name + '/' + item.name;
      const key = item.name.normalize('NFC');
      if (names.has(key)) throw Error('Powtórzona nazwa po ujednoliceniu polskich znaków ' + path);
      names.add(key);
      if (/^public\/(?:historia-video|video)\//i.test(path) && /\.(?:mp4|mov)$/i.test(path))
        throw Error('Katalog filmów źródłowych. Przenieś oryginał poza public ' + path);
      if (item.isSymbolicLink() || /^(?:\.|prywatne$|oryginaly$|kopie$|backup$)|[\r\n*?\[\]\\]/i.test(item.name))
        throw Error('Przenieś poza public lub popraw nazwę ' + path);
      if (item.isDirectory()) await visit(path);
      else files.set(path, await hash(join(root, path)));
    }
  }
  await visit('public');
  return files;
}

export function signature(files) {
  const list = [...files].map(([path, digest]) => path.normalize('NFC') + ':' + digest).sort();
  return createHash('sha256').update(list.join('\n')).digest('hex') + '\n';
}

export async function verifyPublic(root) {
  const files = await inventory(root);
  const actual = signature(files);
  if (!existsSync(join(root, seal)) || readFileSync(join(root, seal), 'utf8') !== actual)
    throw Error('Pliki public różnią się od sprawdzonej wersji. Uruchom PRZYGOTUJ-OCHRONE-ALAUDIS.command na Macu i ponów kompilację z przygotowaną paczką.');
  // macOS zapisuje część polskich znaków oddzielnie. Na Linuksie adres w HTML
  // musi odpowiadać nazwie bajt w bajt. Zmieniamy wyłącznie kopię na Vercel.
  if (process.env.VERCEL === '1' && process.platform === 'linux') {
    const changes = publicRenames(files.keys());
    for (const [from, to] of changes) {
      if (existsSync(join(root, to))) throw Error('Zajęta nazwa ' + to);
      renameSync(join(root, from), join(root, to));
    }
    if (changes.length && signature(await inventory(root)) !== actual) throw Error('Błąd kontroli nazw po zmianie.');
  }
  console.log('ALAUDIS • Pliki public są zgodne z przygotowaną wersją.');
}

export function publicRenames(paths) {
  const changes = new Map();
  for (const path of paths) {
    const parts = path.split('/');
    for (let i = 1; i < parts.length; i++) {
      const target = parts[i].normalize('NFC');
      if (target === parts[i]) continue;
      const dir = parts.slice(0, i).join('/') + '/';
      changes.set(dir + parts[i], dir + target);
    }
  }
  return [...changes].sort(([a],[b]) => b.length - a.length);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    // Prywatne narzędzia są dostępne tylko na komputerze właściciela.
    if (!process.env.VERCEL && !process.env.CI && existsSync(materials) && existsSync(join(project, 'scripts/prepare-media.mjs'))) {
      execFileSync(process.execPath, [join(project, 'scripts/prepare-media.mjs'), '--auto'], { stdio: 'inherit' });
    }
    await verifyPublic(project);
  } catch (error) {
    console.error('ALAUDIS • Wstrzymano kompilację.', error.message);
    process.exitCode = 1;
  }
}
