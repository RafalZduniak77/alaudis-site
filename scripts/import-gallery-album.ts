import { createReadStream, existsSync, readFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import { getCliClient } from "sanity/cli";
import { galleryApiVersion, galleryProjectId } from "../lib/gallery/config";

// Dodaje do galerii jeden album opisany w scripts/albums/*.json, ze zdjęciami z podanego folderu.
// Istniejący album (także szkic) o tym samym adresie nigdy nie jest zastępowany.
// Użycie: npx sanity exec scripts/import-gallery-album.ts --with-user-token -- --spec scripts/albums/plik.json --photos "/folder" [--production]
type Text = { pl: string; en: string; de: string; fr: string; es: string; it: string };
type Spec = {
  slug: string; category: string; date?: string; location?: string; author?: string;
  title: Text; description: Text; seoTitle: Text; seoDescription: Text;
  photos: { file: string; alt: Text }[]; // pierwsze zdjęcie jest okładką
};

const argument = (name: string) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? undefined : process.argv[index + 1];
};

async function main() {
  const specPath = argument("--spec");
  const folder = argument("--photos");
  if (!specPath || !folder) throw new Error("Podaj --spec i --photos.");
  const spec = JSON.parse(readFileSync(resolve(specPath), "utf8")) as Spec;
  const files = spec.photos.map(photo => resolve(folder, photo.file));
  const missing = files.filter(file => !existsSync(file));
  if (missing.length) throw new Error(`Brak plików: ${missing.join(", ")}`);

  const dataset = process.argv.includes("--production") ? "gallery" : "gallery_preview";
  const client = getCliClient({ apiVersion: galleryApiVersion }).withConfig({ projectId: galleryProjectId, dataset, useCdn: false });
  if (!client.config().token) throw new Error("Uruchom przez sanity exec z --with-user-token.");

  const id = `gallery-album-${spec.slug}`;
  const existing = await client.fetch<number>('count(*[_type == "galleryAlbum" && (_id in $ids || slug.current == $slug)])', { ids: [id, `drafts.${id}`], slug: spec.slug }, { perspective: "raw" });
  if (existing) { console.log(`Album już istnieje w ${dataset}, pomijam: ${spec.slug}`); return; }

  const string = (value: Text) => ({ _type: "galleryLocalizedString", ...value });
  const text = (value: Text) => ({ _type: "galleryLocalizedText", ...value });
  const photos = [];
  for (const [index, photo] of spec.photos.entries()) {
    const number = String(index + 1).padStart(2, "0");
    const asset = await client.assets.upload("image", createReadStream(files[index]), { filename: `alaudis-${spec.slug}-${number}${extname(photo.file).toLowerCase()}` });
    photos.push({ _type: "image", _key: `photo-${number}`, asset: { _type: "reference", _ref: asset._id }, caption: string(photo.alt), alt: string(photo.alt) });
    console.log(`${number}/${spec.photos.length} ${photo.file}`);
  }
  await client.createIfNotExists({
    _id: id, _type: "galleryAlbum", slug: { _type: "slug", current: spec.slug }, category: spec.category,
    title: string(spec.title), description: text(spec.description), seoTitle: string(spec.seoTitle), seoDescription: text(spec.seoDescription),
    photos, coverKey: photos[0]._key,
    ...(spec.date ? { date: spec.date } : {}), ...(spec.location ? { location: spec.location } : {}), ...(spec.author ? { author: spec.author } : {}),
  });
  console.log(`Dodano album do ${dataset}: ${spec.slug} (${photos.length} zdjęć)`);
}

main().catch(error => { console.error(error instanceof Error ? error.message : "Import nie powiódł się"); process.exitCode = 1; });
