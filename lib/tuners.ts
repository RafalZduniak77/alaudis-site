import "server-only";
import { galleryApiVersion, galleryDataset, galleryProjectId } from "@/lib/gallery/config";
import type { Tuner } from "@/components/tuners/copy";

// ==========================================================
// LISTA STROICIELI
// ==========================================================
// Stroicieli dodaje się w panelu (/panel-galerii → Stroiciele).
// Strona pokazuje tylko opublikowane wpisy; nowy wpis pojawia się
// najpóźniej po minucie. Gdy panel jest niedostępny, lista jest pusta.
// ==========================================================

const QUERY = `*[_type == "tuner" && defined(name) && defined(region)] | order(city asc, name asc){
  _id, name, region, city, country, phone, email, website, services
}`;

export async function getTuners(): Promise<Tuner[]> {
  if (!/^[a-z0-9]+$/.test(galleryProjectId)) return [];
  try {
    const url = new URL(`https://${galleryProjectId}.api.sanity.io/v${galleryApiVersion}/data/query/${galleryDataset}`);
    url.searchParams.set("query", QUERY);
    url.searchParams.set("perspective", "published");
    const response = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) return [];
    const body = await response.json();
    return Array.isArray(body.result) ? (body.result as Tuner[]) : [];
  } catch {
    return [];
  }
}
