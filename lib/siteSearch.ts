import type { SeoLocale, SeoPage } from "./seo";

type SearchItem = {
  page: SeoPage | "gallery" | "sound";
  label: string;
  title?: string;
  description: string;
};

// Skojarzenia używane wyłącznie w lupce, niezależnie od publicznych metadanych.
const pricing = "cena ceny cenę cennik ile kosztuje koszt zakupu wycena zapytaj o wycenę oferta ofertę na zamówienie";
const model = `modelu nowy fortepianu akustyczny ${pricing}`;
const polishTerms: Partial<Record<SearchItem["page"], string>> = {
  home: "kosmiczny skowronek modele",
  historia: "skowronek skowronka skowronki alauda nazwa marki",
  model178: model,
  model214: model,
  model275: model,
  kontakt: `${pricing} numer telefonu telefony zadzwoń dzwonić e-mail email napisz WhatsApp SMS sprzedaż handlowiec`,
  odwiedzAtelier: "próba próby prezentacja prezentację fortepianu umów wizytę wypróbować zagrać na fortepianie odsłuch",
  sound: "fortepian ALAUDIS posłuchaj nagrania koncerty odsłuch prezentacje",
};

function fold(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function searchSite<T extends SearchItem>(entries: T[], query: string, locale: SeoLocale): T[] {
  const normalized = fold(query);
  if (!normalized) return entries;
  const words = normalized.split(" ").map(word => {
    if (locale === "pl" && word === "polki") return "polski";
    if (locale === "pl" && word === "foretepian") return "fortepian";
    return word;
  });

  // Najpierw pasujące nazwy, np. ONE 178 przed wzmianką o 178 na stronie głównej.
  const named: T[] = [];
  const related: T[] = [];
  for (const entry of entries) {
    const terms = locale === "pl" ? polishTerms[entry.page] ?? "" : "";
    const text = fold(`${entry.label} ${entry.title ?? ""} ${entry.description} ${terms}`);
    // W polskich tekstach „tel” nie powinno pasować do „atelier”.
    const matches = locale === "pl"
      ? words.every(word => ` ${text}`.includes(` ${word}`))
      : words.every(word => text.includes(word));
    if (!matches) continue;
    const label = fold(entry.label).split(" ");
    const inName = words.some(word => word !== "alaudis" && label.includes(word));
    if (inName) named.push(entry);
    else related.push(entry);
  }
  return [...named, ...related];
}
