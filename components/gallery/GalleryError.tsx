"use client";

import { usePathname } from "next/navigation";
import { galleryCopy } from "@/lib/gallery/i18n";
import { isGalleryLocale } from "@/lib/gallery/types";
import GalleryHeader from "./GalleryHeader";
import styles from "./Gallery.module.css";

// Błąd odczytu CMS trafia do granicy błędu Next.js. Brak dokumentu w CMS nadal oznacza 404.
export default function GalleryError({ retry }: { retry: () => void }) {
  const language = usePathname().split("/")[1];
  const locale = isGalleryLocale(language) ? language : "pl";
  const copy = galleryCopy[locale];
  return (
    <main className={styles.page} lang={locale}>
      <GalleryHeader locale={locale} />
      <div className={styles.unavailable}>
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h1>{copy.unavailable}</h1>
        <button className={styles.button} onClick={retry}>{copy.tryAgain}</button>
      </div>
    </main>
  );
}
