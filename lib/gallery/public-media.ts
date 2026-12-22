import type { GalleryItem, GalleryPhoto, VideoSummary } from "./types";

// Publiczne adresy wskazują dokument i element galerii. URL pliku źródłowego
// z Sanity zostaje na serwerze także przy stronicowaniu i udostępnianiu stron.
export function mediaPath(kind: "video" | "photo", id: string, key: string) {
  return `/media/${kind}/${encodeURIComponent(id)}/${encodeURIComponent(key)}`;
}

export function publicPhoto(photo: GalleryPhoto, id: string, poster = false) {
  return { ...photo, url: mediaPath("photo", id, poster ? "poster" : "img-" + photo._key) };
}

export function publicFilm<T extends VideoSummary | Extract<GalleryItem, { category: "video" }>>(item: T): T {
  return {
    ...item, cover: publicPhoto(item.cover, item._id, true),
    video: { ...item.video, url: mediaPath("video", item._id, "film") },
  };
}

export function publicItem(item: GalleryItem): GalleryItem {
  return item.category === "video" ? publicFilm(item) : { ...item, cover: publicPhoto(item.cover, item._id) };
}
