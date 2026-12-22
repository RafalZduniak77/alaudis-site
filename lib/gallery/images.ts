import type { GalleryPhoto } from "./types";

const localImageWidths = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];

// Keep even very large photographer originals out of the viewer. The longest
// delivered edge is 2400 px, including portraits and panoramas; zoom uses these bounds.
export function photoDisplaySize(photo: Pick<GalleryPhoto, "width" | "height">) {
  const scale = Math.min(1, 2400 / Math.max(photo.width, photo.height));
  return { width: Math.max(1, Math.round(photo.width * scale)), height: Math.max(1, Math.round(photo.height * scale)) };
}

export function photoUrl(photo: GalleryPhoto, width: number) {
  const maxWidth = photoDisplaySize(photo).width;
  const size = Math.min(width, maxWidth);
  if (photo.url.startsWith("/media/photo/")) {
    const standard = [320, 640, 960, 1200, 1280, 1440, 1600, 1920, 2400];
    // The server also caps both sides, including nonstandard portrait widths.
    return photo.url + "?w=" + (standard.find(value => value >= size) ?? 2400);
  }
  if (/^\/(?!\/)/.test(photo.url)) {
    const available = localImageWidths.filter(value => value <= maxWidth);
    return `/_next/image?url=${encodeURIComponent(photo.url)}&w=${available.find(value => value >= size) || available.at(-1) || 16}&q=75`;
  }
  throw new Error("Expected a published gallery address");
}

export function photoWidths(photo: GalleryPhoto) {
  const maxWidth = photoDisplaySize(photo).width;
  if (photo.url.startsWith("/media/photo/")) return [...new Set([320, 640, 960, 1440, 1920, 2400].map(width => Math.min(width, maxWidth)))];
  const widths = [384, 640, 828, 1080, 1200, 1920, 2048, 3840].filter(width => width <= maxWidth);
  return widths.length ? widths : [localImageWidths.filter(width => width <= maxWidth).at(-1) || 16];
}

