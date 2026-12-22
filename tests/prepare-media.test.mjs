import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { hash, materials, project, publicRenames, verifyPublic } from '../scripts/check-public.mjs';
import { prepare } from '../scripts/prepare-media.mjs';

const tool = name => join(materials, 'narzedzia', name);
const photo = () => sharp({ create: { width: 2700, height: 900, channels: 3, background: '#222' } }).jpeg().toBuffer();

test('Nazwy w kopii na Vercel odpowiadają adresom NFC w HTML', () => {
  const path = 'public/historia/5 Wykończenie.jpg';
  const folder = 'public/zdjęcia';
  assert.deepEqual(publicRenames([path]), []);
  assert.deepEqual(publicRenames([path.normalize('NFD')]), [[path.normalize('NFD'), path]]);
  const paths = [folder + '/Naciąg.jpg', folder + '/2.jpg'].map(p => p.normalize('NFD'));
  assert.deepEqual(publicRenames(paths), [
    [paths[0], folder.normalize('NFD') + '/Naciąg.jpg'], [folder.normalize('NFD'), folder]
  ]);
});

async function fixture(t) {
  const temp = mkdtempSync(join(tmpdir(), 'alaudis-test-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const base = join(temp, 'ochrona'), root = join(temp, 'strona');
  const archive = join(base, 'prywatne', 'alaudis');
  for (const dir of [join(root,'public','konfigurator'),join(root,'scripts'),join(base,'narzedzia'),join(archive,'oryginaly')])
    mkdirSync(dir, {recursive:true});
  writeFileSync(join(root, 'package.json'), '{"name":"alaudis-site"}');
  copyFileSync(join(project,'public/logo-alaudis.png'),join(root,'public/logo-alaudis.png'));
  // Symulacja istniejącej historii po usunięciu starego pliku WWW.
  const source = join(temp,'stary.jpg');
  await sharp({create:{width:700,height:350,channels:3,background:'#345'}}).jpeg().toFile(source);
  const digest = await hash(source);
  const backup = 'oryginaly/' + digest + '.jpg';
  copyFileSync(source,join(archive,backup));
  const manifest = join(archive,'manifest.jsonl');
  const historic = {path:'public/stary.jpg',source:digest,backup,output:'e'.repeat(64)};
  writeFileSync(manifest, JSON.stringify(historic)+'\n');
  return {root,base,archive,manifest,backup:join(archive,backup), pic:join(root,'public','nowy.jpg')};
}

test('Przed zapisem zatrzymaj błędne kopie, nieznane oznaczenia, nowy format i brak rejestru', async t => {
  const f = await fixture(t);
  const original = await photo();
  writeFileSync(f.pic,original);
  const other = join(f.root,'public','inne.webp');
  await sharp(original).withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/">ZnakWWW-v1:alaudis:abc</x:xmpmeta>').webp().toFile(other);
  await assert.rejects(prepare(f), /wcześniejsze oznaczenie/);
  rmSync(other);
  const unsupported = join(f.root,'public','do-oceny.AVIF');
  writeFileSync(unsupported,'x');
  await assert.rejects(prepare(f), /Nieobsługiwane/);
  rmSync(unsupported);
  writeFileSync(f.backup,'uszkodzenie');
  await assert.rejects(prepare(f), /Uszkodzona kopia/);
  writeFileSync(f.manifest,'');
  await assert.rejects(prepare(f), /Pusty/);
  rmSync(f.manifest);
  await assert.rejects(prepare(f), /manifest.jsonl/);
  assert.deepEqual(readFileSync(f.pic),original);
  assert.equal(existsSync(join(f.root,'.vercelignore')),false);
});

test('Dwa przebiegi dla zdjęcia i MP4. Kopie, logo, warstwa, miniatura, zmiana nazwy i kompilacja', {
  skip: !existsSync(tool('zabezpiecz.mjs')) && 'Test wymaga narzędzi właściciela na Macu',
}, async t => {
  const f = await fixture(t);
  for (const name of ['zabezpiecz.mjs','znak.mjs']) copyFileSync(tool(name),join(f.base,'narzedzia',name));
  const film = join(f.root,'public','test.MP4');
  const thumb = join(f.root,'public','maly.jpg');
  const layer = join(f.root,'public','konfigurator','warstwa.png');
  writeFileSync(f.pic,await photo());
  await sharp(f.pic).resize(300).toFile(thumb);
  await sharp({ create:{width:800,height:500,channels:4,background:'#0000'} }).png().toFile(layer);
  execFileSync('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','color=c=gray:s=640x360:r=10:d=1',
    '-f','lavfi','-i','sine=frequency=440:duration=1','-c:v','libx264','-c:a','aac',film]);
  const inputs = [f.pic,film,thumb,layer];
  const before = await Promise.all(inputs.map(hash));
  const historic = readFileSync(f.manifest,'utf8');
  assert.equal(await prepare({...f,check:true}),false);
  assert.deepEqual(await Promise.all(inputs.map(hash)),before);
  assert.equal(readFileSync(f.manifest,'utf8'),historic);
  assert(!existsSync(join(f.archive, 'Archiwum-ALAUDIS.html')));
  await prepare(f);
  const encoded = await Promise.all(inputs.map(hash));
  assert.deepEqual(encoded.slice(2),before.slice(2));
  const lines=readFileSync(f.manifest,'utf8');
  assert(lines.startsWith(historic));
  const entries = lines.trim().split('\n').slice(1).map(s=>JSON.parse(s));
  assert.equal(entries.length,2);
  for (const [i,file] of [f.pic,film].entries()) {
    const row=entries.find(x=>x.source===before[i]);
    assert.notEqual(before[i],encoded[i]);
    assert.equal(await hash(join(f.archive,row.backup)),before[i]);
    assert.equal(row.output,await hash(file));
  }
  assert.equal((await sharp(f.pic).metadata()).width,2400);
  const crop=await sharp(f.pic).extract({left:2230,top:650,width:170,height:150}).raw().toBuffer();
  assert(Math.max(...crop)>90);
  const frame=execFileSync('ffmpeg',['-v','error','-i',film,'-frames:v','1','-vf','crop=100:80:540:280','-pix_fmt','gray','-f','rawvideo','-']);
  assert(Math.max(...frame)>160);
  const tracked = [...inputs, f.manifest,join(f.archive,'przebiegi.jsonl'),join(f.archive,'raport.json')];
  const stamp = () => tracked.map(x=>statSync(x,{bigint:true}).mtimeNs);
  const first=stamp();
  await prepare(f);
  assert.deepEqual(stamp(),first);
  assert.equal(await prepare({...f,check:true}),true);
  await verifyPublic(f.root);
  const copy=join(f.root,'public','kopia.jpg');
  copyFileSync(f.pic,copy);
  await assert.rejects(verifyPublic(f.root),/różnią/);
  await prepare(f);
  assert.equal(await hash(copy),encoded[0]);
  assert.equal(JSON.parse(readFileSync(f.manifest,'utf8').trim().split('\n').at(-1)).path,'public/kopia.jpg');
  await verifyPublic(f.root);
});
