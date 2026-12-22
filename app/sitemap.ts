import type { MetadataRoute } from "next";
import { getGallerySitemap } from "@/lib/gallery/server";
import { photoUrl } from "@/lib/gallery/images";
import { galleryPath, localize, videoPath } from "@/lib/gallery/types";
import {
  SITE_URL,
  languageAlternates,
  pageUrl,
  seoLocales,
  seoPages,
  type SeoLocale,
} from "@/lib/seo";

// Mapa strony odświeża się co godzinę, aby nowe albumy galerii
// trafiały do wyszukiwarek bez ponownego wdrożenia.
export const revalidate = 3600;

function entries(
  urlFor: (locale: SeoLocale) => string,
  options: Pick<MetadataRoute.Sitemap[number], "priority" | "changeFrequency" | "lastModified">,
): MetadataRoute.Sitemap {
  const languages = languageAlternates(urlFor);
  return seoLocales.map((locale) => ({
    url: urlFor(locale),
    alternates: { languages },
    ...options,
  }));
}

// Wpisy „video” trafiają do pliku bez zmian, dlatego znaki specjalne XML zamieniamy sami.
const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = seoPages.flatMap((page) =>
    entries((locale) => pageUrl(locale, page), {
      changeFrequency: "monthly",
      priority: page === "home" ? 1 : page.startsWith("model") ? 0.9 : 0.7,
    }),
  );

  const gallery = entries((locale) => `${SITE_URL}${galleryPath(locale)}`, {
    changeFrequency: "weekly",
    priority: 0.6,
  });

  const media = await getGallerySitemap(revalidate);
  const albums = media.albums.flatMap(({ slug, updatedAt }) =>
    entries((locale) => `${SITE_URL}${galleryPath(locale)}/${slug}`, {
      changeFrequency: "monthly",
      priority: 0.5,
      lastModified: updatedAt,
    }),
  );

  // Każdy film ma własną stronę; wpis „video” mówi Google, co jest na niej do obejrzenia.
  const films = media.films.flatMap((video) => {
    const languages = languageAlternates((locale) => `${SITE_URL}${videoPath(locale, video._id)}`);
    return seoLocales.map((locale) => ({
      url: `${SITE_URL}${videoPath(locale, video._id)}`,
      alternates: { languages },
      changeFrequency: "monthly" as const,
      priority: video.section === "craft" ? 0.4 : 0.6,
      lastModified: video._updatedAt,
      videos: [{
        title: xml(localize(video.title, locale).slice(0, 100)),
        thumbnail_loc: xml(new URL(photoUrl(video.cover, 1280), SITE_URL).href),
        description: xml((localize(video.description, locale) || localize(video.title, locale)).slice(0, 2000)),
        content_loc: xml(new URL(video.video.url, SITE_URL).href),
        ...(video.duration ? { duration: Math.round(video.duration) } : {}),
        publication_date: video.date ? `${video.date}T12:00:00+01:00` : video._createdAt,
      }],
    }));
  });

  return [...pages, ...gallery, ...albums, ...films];
}
