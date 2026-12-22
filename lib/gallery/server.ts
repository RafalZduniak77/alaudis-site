import "server-only";
import { mediaPath, publicPhoto, publicFilm, publicItem } from "./public-media";
import { cache } from "react";
import { galleryApiVersion, galleryDataset, galleryProjectId } from "./config";
import { demoAlbums } from "./demo";
import { ALBUM_BATCH_SIZE, PHOTO_BATCH_SIZE, type AlbumList, type AlbumPageData, type GalleryItem, type GalleryFilter, type GalleryPhoto, type LocalizedText, type VideoPageData, type VideoSummary, VIDEO_ID_PREFIX } from "./types";

export const galleryIsDemo = !galleryProjectId;

import { publishedVideo, photoProjection, albumProjection, published, galleryItemsFilter, galleryItemProjection, galleryItemsOrder, craftVideosQuery, videoPageQuery, videoListQuery, gallerySitemapQuery } from "./queries";

async function query<T>(groq: string, params: Record<string, unknown> = {}, revalidate?: number): Promise<T> {
  if (!/^[a-z0-9]+$/.test(galleryProjectId)) throw new Error("Gallery project is not configured");
  const url = new URL(`https://${galleryProjectId}.api.sanity.io/v${galleryApiVersion}/data/query/${galleryDataset}`);
  url.searchParams.set("query", groq);
  url.searchParams.set("perspective", "published");
  for (const [key, value] of Object.entries(params)) url.searchParams.set(`$${key}`, JSON.stringify(value));
  // Tylko mapa ma bufor godzinny. Strony, API i chronione media zawsze czytają bieżące dane.
  const policy: RequestInit = revalidate ? { next: { revalidate } } : { cache: "no-store" };
  const response = await fetch(url, { ...policy, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Gallery read failed (${response.status})`);
  const body = await response.json();
  return body.result as T;
}

export async function getAlbums(category?: GalleryFilter, offset = 0): Promise<AlbumList> {
  if (galleryIsDemo) {
    const albums = demoAlbums.filter(a => !category || a.category === category);
    return { items: albums.slice(offset, offset + ALBUM_BATCH_SIZE).map(album => ({
      _id: album._id, _updatedAt: album._updatedAt, slug: album.slug, title: album.title,
      description: album.description, category: album.category, date: album.date,
      location: album.location, author: album.author, cover: album.cover, photoCount: album.photoCount,
    })), total: albums.length, demo: true };
  }
  const data = await query<{ items: GalleryItem[]; total: number }>(`{
    "total": count(*[${galleryItemsFilter}]),
    "items": *[${galleryItemsFilter}] | order(${galleryItemsOrder}) [${offset}...${offset + ALBUM_BATCH_SIZE}]{${galleryItemProjection}}
  }`, { category: category || null });
  return { ...data, items: data.items.map(publicItem), demo: false };
}

// Deduplicate metadata and page reads within a single server render, never across requests.
export const getAlbum = cache(async (slug: string): Promise<AlbumPageData | null> => {
  if (galleryIsDemo) {
    const album = demoAlbums.find(a => a.slug === slug);
    return album ? { ...album, photos: album.photos.slice(0, PHOTO_BATCH_SIZE) } : null;
  }
  const album = await query<AlbumPageData | null>(`*[${published} && slug.current == $slug][0]{
    ${albumProjection}, "photos": photos[defined(asset->url)][0...${PHOTO_BATCH_SIZE}]${photoProjection}
  }`, { slug });
  return album && { ...album, cover: publicPhoto(album.cover, album._id), photos: album.photos.map(photo => publicPhoto(photo, album._id)) };
});

export async function getAlbumPhotos(slug: string, offset: number) {
  if (galleryIsDemo) {
    const album = demoAlbums.find(a => a.slug === slug);
    return album ? { revision: album._updatedAt, total: album.photoCount, photos: album.photos.slice(offset, offset + PHOTO_BATCH_SIZE) } : null;
  }
  const batch = await query<{ _id: string; revision: string; total: number; photos: GalleryPhoto[] } | null>(`*[${published} && slug.current == $slug][0]{
    _id, "revision": _updatedAt, "total": count(photos[defined(asset->url)]),
    "photos": photos[defined(asset->url)][${offset}...${offset + PHOTO_BATCH_SIZE}]${photoProjection}
  }`, { slug });
  return batch && { ...batch, photos: batch.photos.map(photo => publicPhoto(photo, batch._id)) };
}


// One film for its own page. The address carries the document id without the common prefix.
export const getVideo = cache(async (slug: string): Promise<VideoPageData | null> => {
  if (galleryIsDemo) return null;
  const video = await query<VideoPageData | null>(videoPageQuery, { ids: [`${VIDEO_ID_PREFIX}${slug}`, slug] });
  return video && publicFilm(video);
});

// Przy awarii odrzucamy cały odczyt. ISR zachowa poprzednią mapę przy błędzie odświeżenia.
export async function getGallerySitemap(revalidate: number) {
  if (galleryIsDemo) {
    return { albums: demoAlbums.map(a => ({ slug: a.slug, updatedAt: a._updatedAt })), films: [] };
  }
  const { albums, films } = await query<{
    albums: { slug: string; updatedAt: string }[];
    films: VideoSummary[];
  }>(gallerySitemapQuery, {}, revalidate);
  return { albums: albums.filter(a => /^[a-z0-9-]{1,96}$/.test(a.slug)), films: films.map(publicFilm) };
}

// All published films for the „more films” section.
export const getVideoList = cache(async (): Promise<VideoSummary[]> => {
  if (galleryIsDemo) return [];
  return (await query<VideoSummary[]>(videoListQuery)).map(publicFilm);
});

export type CmsCraftVideo = { _id: string; title: LocalizedText; description?: LocalizedText; duration?: number; mimeType: string; src: string; poster: string };

// Production films for the Craft page. Returns [] when the CMS is not configured.
export async function getCraftVideos(): Promise<CmsCraftVideo[]> {
  if (galleryIsDemo) return [];
  const videos = await query<Omit<CmsCraftVideo, "src" | "poster">[]>(craftVideosQuery);
  return videos.map(item => ({ ...item, src: mediaPath("video", item._id, "film"), poster: mediaPath("photo", item._id, "poster") }));
}

// Ten sam filtr publikacji, co na stronie. Klient nie podaje adresu serwera ani pliku.
export async function publishedAsset(id: string, part: string) {
  if (!/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,127}$/.test(id)) return null;
  if (part === "film" || part === "poster") {
    const field = part === "film" ? "video" : "poster";
    return query<string | null>(`*[_id == $id && ${publishedVideo}][0].${field}.asset->url`, { id });
  }
  if (!/^img-[a-zA-Z0-9_-]{1,128}$/.test(part)) return null;
  return query<string | null>(`*[_id == $id && ${published}][0].photos[_key == $key][0].asset->url`, { id, key: part.slice(4) });
}
