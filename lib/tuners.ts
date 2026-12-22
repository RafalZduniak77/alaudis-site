import "server-only";
import { galleryApiVersion, galleryDataset, galleryProjectId } from "@/lib/gallery/config";
import { photoUrl, photoWidths } from "@/lib/gallery/images";
import { mediaPath } from "@/lib/gallery/public-media";
import { published } from "@/lib/gallery/queries";
import type { GalleryPhoto } from "@/lib/gallery/types";
import type { Tuner } from "@/components/tuners/copy";

// ==========================================================
// LISTA STROICIELI
// ==========================================================
// Stroicieli dodaje się w panelu (/panel-galerii → Stroiciele).
// Strona pokazuje tylko opublikowane wpisy; nowy wpis pojawia się
// najpóźniej po minucie. Gdy panel jest niedostępny, lista jest pusta.
// Stroiciel z wybranym albumem dostaje dużą wizytówkę: zdjęciem jest
// okładka albumu (ten sam chroniony adres /media co w galerii).
// ==========================================================

type Cover = { _key: string; width: number; height: number; lqip?: string };
type Row = Omit<Tuner, "photo" | "albumSlug"> & { album?: { _id: string; slug: string; cover?: Cover } | null };

const QUERY = `*[_type == "tuner" && defined(name) && defined(region)] | order(city asc, name asc){
  _id, name, region, city, country, phone, email, website, services,
  "album": *[${published} && _id == ^.album._ref][0]{
    _id, "slug": slug.current,
    "cover": coalesce(photos[_key == ^.coverKey && defined(asset->url)][0], photos[defined(asset->url)][0]){
      _key, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip
    }
  }
}`;

function withPhoto({ album, ...tuner }: Row): Tuner {
  const cover = album?.cover;
  if (!album || !cover?.width || !cover.height || !/^[a-z0-9-]{1,96}$/.test(album.slug)) return tuner;
  const photo = { ...cover, url: mediaPath("photo", album._id, "img-" + cover._key) } as GalleryPhoto;
  return {
    ...tuner, albumSlug: album.slug,
    photo: {
      src: photoUrl(photo, 1280), srcSet: photoWidths(photo).map(width => `${photoUrl(photo, width)} ${width}w`).join(", "),
      width: cover.width, height: cover.height, lqip: cover.lqip,
    },
  };
}

export async function getTuners(): Promise<Tuner[]> {
  if (!/^[a-z0-9]+$/.test(galleryProjectId)) return [];
  try {
    const url = new URL(`https://${galleryProjectId}.api.sanity.io/v${galleryApiVersion}/data/query/${galleryDataset}`);
    url.searchParams.set("query", QUERY);
    url.searchParams.set("perspective", "published");
    const response = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) return [];
    const body = await response.json();
    return Array.isArray(body.result) ? (body.result as Row[]).map(withPhoto) : [];
  } catch {
    return [];
  }
}
