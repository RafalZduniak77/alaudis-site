export const photoProjection = `{
  _key, caption, seoDescription, alt, author,
  "url": asset->url,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  "lqip": asset->metadata.lqip
}`;
export const albumProjection = `
  _id, _updatedAt, "slug": slug.current, title, description, seoTitle, seoDescription, category, date, location, author,
  "photoCount": count(photos[defined(asset->url)]),
  "cover": coalesce(photos[_key == ^.coverKey && defined(asset->url)][0], photos[defined(asset->url)][0])${photoProjection}
`;
export const published = `_type == "galleryAlbum" && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && defined(slug.current) && count(photos[defined(asset->url)]) > 0`;

export const publishedVideo = `_type == "galleryVideo" && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && defined(title.pl) && defined(video.asset->url) && video.asset->mimeType in ["video/mp4", "video/webm"] && defined(poster.asset->url)`;
// Keep existing photo albums first in “All”; videos have their own filter as well.
export const galleryItemsFilter = `(((${published}) && (!defined($category) || category == $category)) || ((${publishedVideo}) && coalesce(section, "sound") != "craft" && (!defined($category) || $category == "video")))`;
export const galleryItemProjection = `
  ${albumProjection},
  _type == "galleryVideo" => {
    "category": "video", duration,
    "cover": poster${photoProjection},
    "video": video.asset->{url, mimeType}
  }
`;
// Production films shown on the Craft page (/rzemioslo); kept out of the gallery lists above.
export const craftVideosQuery = `*[${publishedVideo} && section == "craft"] | order(coalesce(order, 1000000) asc, _createdAt asc) {
  _id, title, description, duration,
  "mimeType": video.asset->mimeType
}`;
// Videos with an editor-set order come first; the rest stay newest first.
export const galleryItemsOrder = `_type asc, coalesce(order, 1000000) asc, coalesce(date, _createdAt) desc, _id asc`;


// Film pages (/galeria/film/<slug>), the video sitemap and „more films” lists.
export const videoPageProjection = `{
  _id, _createdAt, _updatedAt, title, description, date, location, author, duration,
  "section": coalesce(section, "sound"),
  "cover": poster${photoProjection},
  "video": video.asset->{url, mimeType, size}
}`;
export const videoPageQuery = `*[${publishedVideo} && _id in $ids][0]${videoPageProjection}`;
export const videoListQuery = `*[${publishedVideo}] | order(coalesce(section, "sound") desc, coalesce(order, 1000000) asc, coalesce(date, _createdAt) desc, _id asc)${videoPageProjection}`;

// Jeden odczyt dla całej mapy, niezależny od stronicowania kart w galerii.
export const gallerySitemapQuery = `{
  "albums": *[${published}] | order(${galleryItemsOrder}) {
    "slug": slug.current, "updatedAt": _updatedAt
  },
  "films": ${videoListQuery}
}`;
