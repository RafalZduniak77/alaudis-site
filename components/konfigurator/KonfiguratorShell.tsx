//
// ==========================================================
// KONFIGURATOR SHELL
// ==========================================================
// To jest główny plik logiki konfiguratora.
//
// Za co odpowiada ten plik:
// 1. trzyma cały stan konfiguratora
// 2. pilnuje aktywnej zakładki
// 3. obsługuje wybór opcji
// 4. zmienia zdjęcie preview po kliknięciu
// 5. obsługuje zapis konfiguracji
// 6. obsługuje wysyłkę konfiguracji mailem
// 7. obsługuje eksport PDF
// 8. steruje przewijaniem sekcji
// 9. przesuwa czerwoną linię pod aktywną zakładką
// 10. łączy PreviewPanel i ConfiguratorPanel
// 11. automatycznie zmienia język na podstawie adresu
// 12. tłumaczy nazwy opcji w PDF i mailu
// 13. obsługuje model z adresu:
//     - ?model=178
//     - ?model=214
//     - ?model=275
// ==========================================================

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { recordAction } from "@/lib/engagement";
import { ALAUDIS_MODEL_IDS, getAlaudisModelName } from "@/components/alaudisModels";
import ConfiguratorPanel from "./ConfiguratorPanel";
import PreviewPanel from "./PreviewPanel";
import SendDialog from "./SendDialog";
import { ConfigTab, SelectedState } from "./types";
import {
  type ConfiguratorModel,
  getPreviewImageForModel,
  groupMap,
  normalizeConfiguratorModel,
  options,
  polishOptionLabel,
} from "./data";

type LanguageKey = "PL" | "EN" | "DE" | "FR" | "ES" | "IT";

// --------------------------------------------------------
// TŁUMACZENIA OPCJI DO PDF I MAILA
// --------------------------------------------------------
const optionTranslations: Record<
  Exclude<LanguageKey, "PL">,
  Record<string, string>
> = {
  EN: {
    "Bialy poliester połysk": "White high-gloss polyester",
    "Czarny Poliester połysk": "Black high-gloss polyester",
    "Ferrari poliester połysk": "Red high-gloss polyester (Ferrari red)",
    "Heban polerowany": "Polished ebony",
    "Okleina Jabłoń Indyjska -połysk": "Indian apple veneer, high gloss",

    "Dno rezonansowe Strunz": "Strunz soundboard",
    "Dno rezonansowe Ciresa": "Ciresa soundboard",
    "Lakierowanie dna rezonansowego mat": "Matte soundboard finish",
    "Lakierowanie dna rezonansowego połysk": "High-gloss soundboard finish",
    "Mostki rezonansowe klon": "Maple bridges",
    "Mostki rezonansowe buk": "Beech bridges",
    "Kolor ramy złoty": "Gold frame colour",
    "Kolor ramy srebrny": "Silver frame colour",
    "Struny stalowe Röslau": "Röslau steel strings",
    "Struny stalowe Paulello": "Paulello steel strings",
    "Struny basowe Heller": "Heller bass strings",
    "Struny basowe SAP Renovation": "SAP Renovation bass strings",
    "Kołki stroikowe niklowane": "Nickel-plated tuning pins",
    "Kołki stroikowe Blau": "Blau tuning pins",
    "Kolor sukna czerwony": "Red felt colour",
    "Kolor sukna biały": "White felt colour",
    "Kolor sukna czarny": "Black felt colour",

    "Klawiatura Alaudis SAP Renovation": "Alaudis SAP Renovation keyboard",
    "Klawiatura Kluge": "Kluge keyboard",
    "Mechanizm Alaudis SAP Renovation": "Alaudis SAP Renovation action",
    "Mechanizm Louis Renner": "Louis Renner action",
    "Mechanizm Abel": "Abel action",
    "Młotki Alaudis": "Alaudis hammers",
    "Młotki Louis Renner": "Louis Renner hammers",
    "Młotki Abel": "Abel hammers",
    "Tłumiki Alaudis": "Alaudis dampers",
    "Tłumiki Louis Renner": "Louis Renner dampers",
    "Tłumiki Abel": "Abel dampers",
  },

  DE: {
    "Bialy poliester połysk": "Weißer Polyester Hochglanz",
    "Czarny Poliester połysk": "Schwarzer Polyester Hochglanz",
    "Ferrari poliester połysk": "Roter Polyester Hochglanz (Ferrari-Rot)",
    "Heban polerowany": "Polierter Ebenholz",
    "Okleina Jabłoń Indyjska -połysk":
      "Indisches Apfelbaumfurnier, Hochglanz",

    "Dno rezonansowe Strunz": "Resonanzboden Strunz",
    "Dno rezonansowe Ciresa": "Resonanzboden Ciresa",
    "Lakierowanie dna rezonansowego mat": "Matt lackierter Resonanzboden",
    "Lakierowanie dna rezonansowego połysk":
      "Glänzend lackierter Resonanzboden",
    "Mostki rezonansowe klon": "Stege aus Ahorn",
    "Mostki rezonansowe buk": "Stege aus Buche",
    "Kolor ramy złoty": "Rahmenfarbe Gold",
    "Kolor ramy srebrny": "Rahmenfarbe Silber",
    "Struny stalowe Röslau": "Stahlsaiten Röslau",
    "Struny stalowe Paulello": "Stahlsaiten Paulello",
    "Struny basowe Heller": "Basssaiten Heller",
    "Struny basowe SAP Renovation": "Basssaiten SAP Renovation",
    "Kołki stroikowe niklowane": "Vernickelte Stimmwirbel",
    "Kołki stroikowe Blau": "Stimmwirbel Blau",
    "Kolor sukna czerwony": "Filzfarbe Rot",
    "Kolor sukna biały": "Filzfarbe Weiß",
    "Kolor sukna czarny": "Filzfarbe Schwarz",

    "Klawiatura Alaudis SAP Renovation": "Klaviatur Alaudis SAP Renovation",
    "Klawiatura Kluge": "Klaviatur Kluge",
    "Mechanizm Alaudis SAP Renovation": "Mechanik Alaudis SAP Renovation",
    "Mechanizm Louis Renner": "Mechanik Louis Renner",
    "Mechanizm Abel": "Mechanik Abel",
    "Młotki Alaudis": "Hammerköpfe Alaudis",
    "Młotki Louis Renner": "Hammerköpfe Louis Renner",
    "Młotki Abel": "Hammerköpfe Abel",
    "Tłumiki Alaudis": "Dämpfer Alaudis",
    "Tłumiki Louis Renner": "Dämpfer Louis Renner",
    "Tłumiki Abel": "Dämpfer Abel",
  },

  FR: {
    "Bialy poliester połysk": "Polyester blanc brillant",
    "Czarny Poliester połysk": "Polyester noir brillant",
    "Ferrari poliester połysk": "Polyester rouge brillant (rouge Ferrari)",
    "Heban polerowany": "Ébène poli",
    "Okleina Jabłoń Indyjska -połysk": "Placage pommier indien, brillant",

    "Dno rezonansowe Strunz": "Table d’harmonie Strunz",
    "Dno rezonansowe Ciresa": "Table d’harmonie Ciresa",
    "Lakierowanie dna rezonansowego mat":
      "Finition mate de la table d’harmonie",
    "Lakierowanie dna rezonansowego połysk":
      "Finition brillante de la table d’harmonie",
    "Mostki rezonansowe klon": "Chevalets en érable",
    "Mostki rezonansowe buk": "Chevalets en hêtre",
    "Kolor ramy złoty": "Couleur du cadre dorée",
    "Kolor ramy srebrny": "Couleur du cadre argentée",
    "Struny stalowe Röslau": "Cordes acier Röslau",
    "Struny stalowe Paulello": "Cordes acier Paulello",
    "Struny basowe Heller": "Cordes basses Heller",
    "Struny basowe SAP Renovation": "Cordes basses SAP Renovation",
    "Kołki stroikowe niklowane": "Chevilles nickelées",
    "Kołki stroikowe Blau": "Chevilles Blau",
    "Kolor sukna czerwony": "Couleur du feutre rouge",
    "Kolor sukna biały": "Couleur du feutre blanche",
    "Kolor sukna czarny": "Couleur du feutre noire",

    "Klawiatura Alaudis SAP Renovation": "Clavier Alaudis SAP Renovation",
    "Klawiatura Kluge": "Clavier Kluge",
    "Mechanizm Alaudis SAP Renovation": "Mécanique Alaudis SAP Renovation",
    "Mechanizm Louis Renner": "Mécanique Louis Renner",
    "Mechanizm Abel": "Mécanique Abel",
    "Młotki Alaudis": "Marteaux Alaudis",
    "Młotki Louis Renner": "Marteaux Louis Renner",
    "Młotki Abel": "Marteaux Abel",
    "Tłumiki Alaudis": "Étouffoirs Alaudis",
    "Tłumiki Louis Renner": "Étouffoirs Louis Renner",
    "Tłumiki Abel": "Étouffoirs Abel",
  },

  ES: {
    "Bialy poliester połysk": "Poliéster blanco, alto brillo",
    "Czarny Poliester połysk": "Poliéster negro, alto brillo",
    "Ferrari poliester połysk": "Poliéster rojo, alto brillo (rojo Ferrari)",
    "Heban polerowany": "Ébano pulido",
    "Okleina Jabłoń Indyjska -połysk":
      "Chapa de manzano indio, alto brillo",

    "Dno rezonansowe Strunz": "Tabla armónica Strunz",
    "Dno rezonansowe Ciresa": "Tabla armónica Ciresa",
    "Lakierowanie dna rezonansowego mat": "Barnizado mate de la tabla armónica",
    "Lakierowanie dna rezonansowego połysk":
      "Barnizado brillante de la tabla armónica",
    "Mostki rezonansowe klon": "Puentes de arce",
    "Mostki rezonansowe buk": "Puentes de haya",
    "Kolor ramy złoty": "Color del bastidor: dorado",
    "Kolor ramy srebrny": "Color del bastidor: plateado",
    "Struny stalowe Röslau": "Cuerdas de acero Röslau",
    "Struny stalowe Paulello": "Cuerdas de acero Paulello",
    "Struny basowe Heller": "Cuerdas graves Heller",
    "Struny basowe SAP Renovation": "Cuerdas graves SAP Renovation",
    "Kołki stroikowe niklowane": "Clavijas de afinación niqueladas",
    "Kołki stroikowe Blau": "Clavijas de afinación Blau",
    "Kolor sukna czerwony": "Color del fieltro: rojo",
    "Kolor sukna biały": "Color del fieltro: blanco",
    "Kolor sukna czarny": "Color del fieltro: negro",

    "Klawiatura Alaudis SAP Renovation": "Teclado Alaudis SAP Renovation",
    "Klawiatura Kluge": "Teclado Kluge",
    "Mechanizm Alaudis SAP Renovation": "Mecanismo Alaudis SAP Renovation",
    "Mechanizm Louis Renner": "Mecanismo Louis Renner",
    "Mechanizm Abel": "Mecanismo Abel",
    "Młotki Alaudis": "Macillos Alaudis",
    "Młotki Louis Renner": "Macillos Louis Renner",
    "Młotki Abel": "Macillos Abel",
    "Tłumiki Alaudis": "Apagadores Alaudis",
    "Tłumiki Louis Renner": "Apagadores Louis Renner",
    "Tłumiki Abel": "Apagadores Abel",
  },

  IT: {
    "Bialy poliester połysk": "Poliestere bianco, lucido a specchio",
    "Czarny Poliester połysk": "Poliestere nero, lucido a specchio",
    "Ferrari poliester połysk":
      "Poliestere rosso, lucido a specchio (rosso Ferrari)",
    "Heban polerowany": "Ebano lucidato",
    "Okleina Jabłoń Indyjska -połysk":
      "Impiallacciatura di melo indiano, lucida",

    "Dno rezonansowe Strunz": "Tavola armonica Strunz",
    "Dno rezonansowe Ciresa": "Tavola armonica Ciresa",
    "Lakierowanie dna rezonansowego mat":
      "Verniciatura opaca della tavola armonica",
    "Lakierowanie dna rezonansowego połysk":
      "Verniciatura lucida della tavola armonica",
    "Mostki rezonansowe klon": "Ponticelli in acero",
    "Mostki rezonansowe buk": "Ponticelli in faggio",
    "Kolor ramy złoty": "Colore del telaio: oro",
    "Kolor ramy srebrny": "Colore del telaio: argento",
    "Struny stalowe Röslau": "Corde in acciaio Röslau",
    "Struny stalowe Paulello": "Corde in acciaio Paulello",
    "Struny basowe Heller": "Corde dei bassi Heller",
    "Struny basowe SAP Renovation": "Corde dei bassi SAP Renovation",
    "Kołki stroikowe niklowane": "Caviglie nichelate",
    "Kołki stroikowe Blau": "Caviglie Blau",
    "Kolor sukna czerwony": "Colore del feltro: rosso",
    "Kolor sukna biały": "Colore del feltro: bianco",
    "Kolor sukna czarny": "Colore del feltro: nero",

    "Klawiatura Alaudis SAP Renovation": "Tastiera Alaudis SAP Renovation",
    "Klawiatura Kluge": "Tastiera Kluge",
    "Mechanizm Alaudis SAP Renovation": "Meccanica Alaudis SAP Renovation",
    "Mechanizm Louis Renner": "Meccanica Louis Renner",
    "Mechanizm Abel": "Meccanica Abel",
    "Młotki Alaudis": "Martelletti Alaudis",
    "Młotki Louis Renner": "Martelletti Louis Renner",
    "Młotki Abel": "Martelletti Abel",
    "Tłumiki Alaudis": "Smorzatori Alaudis",
    "Tłumiki Louis Renner": "Smorzatori Louis Renner",
    "Tłumiki Abel": "Smorzatori Abel",
  },
};

// --------------------------------------------------------
// TŁUMACZENIE POJEDYNCZEJ OPCJI
// --------------------------------------------------------
function translateOption(value: string, language: LanguageKey) {
  if (!value) return "";

  if (language === "PL") {
    return polishOptionLabel(value);
  }

  return optionTranslations[language]?.[value] || value;
}

// --------------------------------------------------------
// TŁUMACZENIE LISTY OPCJI
// --------------------------------------------------------
function getTranslatedValues(
  values: Record<string, string>,
  language: LanguageKey
) {
  return Object.values(values)
    .map((item) => translateOption(item, language))
    .filter(Boolean);
}

// --------------------------------------------------------
// FORMAT LISTY DO MAILA
// --------------------------------------------------------
function formatMailList(values: Record<string, string>, language: LanguageKey) {
  const translatedValues = getTranslatedValues(values, language);

  if (translatedValues.length === 0) {
    return "";
  }

  return translatedValues.map((item) => `- ${item}`).join("\n");
}

// --------------------------------------------------------
// ROZPOZNAWANIE JĘZYKA
// --------------------------------------------------------
function getLanguageFromPathname(pathname: string): LanguageKey {
  const path = pathname.toLowerCase();

  if (path === "/en" || path.startsWith("/en/")) {
    return "EN";
  }

  if (path === "/de" || path.startsWith("/de/")) {
    return "DE";
  }

  if (path === "/fr" || path.startsWith("/fr/")) {
    return "FR";
  }

  if (path === "/es" || path.startsWith("/es/")) {
    return "ES";
  }

  if (path === "/it" || path.startsWith("/it/")) {
    return "IT";
  }

  return "PL";
}

// --------------------------------------------------------
// TEKSTY JĘZYKOWE
// --------------------------------------------------------
function getLabels(language: LanguageKey) {
  if (language === "EN") {
    return {
      configTitleFallback: "Alaudis configuration",
      saveAlert: "Configuration saved ✅",
      cabinet: "Cabinet",
      acoustics: "Acoustics",
      action: "Action",
      model: "Model",
      pdfFileName: "alaudis",
      pdfBadge: "CONFIGURATION",
      exportDate: "Export date",
      mailSubjectFallback: "Alaudis configuration",
      composeText: (
        offerTitle: string,
        selected: SelectedState,
        modelName: string
      ) => `
Alaudis configuration: ${offerTitle}

Model: ${modelName}

Cabinet: ${translateOption(selected.obudowa, language) || ""}

Acoustics:
${formatMailList(selected.akustyka, language)}

Action:
${formatMailList(selected.mechanizm, language)}
`,
    };
  }

  if (language === "DE") {
    return {
      configTitleFallback: "Alaudis Konfiguration",
      saveAlert: "Konfiguration gespeichert ✅",
      cabinet: "Gehäuse",
      acoustics: "Akustik",
      action: "Mechanik",
      model: "Modell",
      pdfFileName: "alaudis",
      pdfBadge: "KONFIGURATION",
      exportDate: "Exportdatum",
      mailSubjectFallback: "Alaudis Konfiguration",
      composeText: (
        offerTitle: string,
        selected: SelectedState,
        modelName: string
      ) => `
Alaudis Konfiguration: ${offerTitle}

Modell: ${modelName}

Gehäuse: ${translateOption(selected.obudowa, language) || ""}

Akustik:
${formatMailList(selected.akustyka, language)}

Mechanik:
${formatMailList(selected.mechanizm, language)}
`,
    };
  }

  if (language === "FR") {
    return {
      configTitleFallback: "Configuration Alaudis",
      saveAlert: "Configuration enregistrée ✅",
      cabinet: "Caisse",
      acoustics: "Acoustique",
      action: "Mécanique",
      model: "Modèle",
      pdfFileName: "alaudis",
      pdfBadge: "CONFIGURATION",
      exportDate: "Date d’export",
      mailSubjectFallback: "Configuration Alaudis",
      composeText: (
        offerTitle: string,
        selected: SelectedState,
        modelName: string
      ) => `
Configuration Alaudis : ${offerTitle}

Modèle : ${modelName}

Caisse : ${translateOption(selected.obudowa, language) || ""}

Acoustique :
${formatMailList(selected.akustyka, language)}

Mécanique :
${formatMailList(selected.mechanizm, language)}
`,
    };
  }

  if (language === "ES") {
    return {
      configTitleFallback: "Configuración Alaudis",
      saveAlert: "Configuración guardada ✅",
      cabinet: "Mueble",
      acoustics: "Acústica",
      action: "Mecanismo",
      model: "Modelo",
      pdfFileName: "alaudis",
      pdfBadge: "CONFIGURACIÓN",
      exportDate: "Fecha de exportación",
      mailSubjectFallback: "Configuración Alaudis",
      composeText: (
        offerTitle: string,
        selected: SelectedState,
        modelName: string
      ) => `
Configuración Alaudis: ${offerTitle}

Modelo: ${modelName}

Mueble: ${translateOption(selected.obudowa, language) || ""}

Acústica:
${formatMailList(selected.akustyka, language)}

Mecanismo:
${formatMailList(selected.mechanizm, language)}
`,
    };
  }

  if (language === "IT") {
    return {
      configTitleFallback: "Configurazione Alaudis",
      saveAlert: "Configurazione salvata ✅",
      cabinet: "Mobile",
      acoustics: "Acustica",
      action: "Meccanica",
      model: "Modello",
      pdfFileName: "alaudis",
      pdfBadge: "CONFIGURAZIONE",
      exportDate: "Data di esportazione",
      mailSubjectFallback: "Configurazione Alaudis",
      composeText: (
        offerTitle: string,
        selected: SelectedState,
        modelName: string
      ) => `
Configurazione Alaudis: ${offerTitle}

Modello: ${modelName}

Mobile: ${translateOption(selected.obudowa, language) || ""}

Acustica:
${formatMailList(selected.akustyka, language)}

Meccanica:
${formatMailList(selected.mechanizm, language)}
`,
    };
  }

  return {
    configTitleFallback: "Alaudis konfiguracja",
    saveAlert: "Zapisano konfigurację ✅",
    cabinet: "Obudowa",
    acoustics: "Akustyka",
    action: "Mechanizm",
    model: "Model",
    pdfFileName: "alaudis",
    pdfBadge: "KONFIGURACJA",
    exportDate: "Data eksportu",
    mailSubjectFallback: "Alaudis konfiguracja",
    composeText: (
      offerTitle: string,
      selected: SelectedState,
      modelName: string
    ) => `
Alaudis konfiguracja: ${offerTitle}

Model: ${modelName}

Obudowa: ${translateOption(selected.obudowa, language) || ""}

Akustyka:
${formatMailList(selected.akustyka, language)}

Mechanizm:
${formatMailList(selected.mechanizm, language)}
`,
  };
}

// Konfigurator startuje od białego fortepianu z zaznaczoną białą obudową.
const DEFAULT_FINISH = "Bialy poliester połysk";

// Obudowa, od której startuje każdy model: ONE biały, LEO czarny, DREAM w okleinie.
const START_FINISH: Record<ConfiguratorModel, string> = {
  "178": DEFAULT_FINISH,
  "214": "Czarny Poliester połysk",
  "275": "Okleina Jabłoń Indyjska -połysk",
};

// Klucz, pod którym przeglądarka klienta trzyma zapisaną konfigurację.
const SAVED_KEY = "alaudis-config";

// Odczyt zapisanej konfiguracji. Zwraca tylko opcje, które nadal są w ofercie.
function readSavedConfiguration(): { model?: ConfiguratorModel; title: string; config: SelectedState } | null {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { model?: unknown; title?: unknown; config?: Partial<SelectedState> };
    const config = saved?.config;
    if (!config || typeof config !== "object") return null;

    const pick = (tab: "akustyka" | "mechanizm") => {
      const result: Record<string, string> = {};
      const source = config[tab];
      if (source && typeof source === "object") {
        for (const [group, value] of Object.entries(source)) {
          if (typeof value === "string" && options[tab].includes(value) && groupMap[value] === group) {
            result[group] = value;
          }
        }
      }
      return result;
    };

    return {
      model: ALAUDIS_MODEL_IDS.find(id => getAlaudisModelName(id) === saved.model),
      title: typeof saved.title === "string" ? saved.title.slice(0, 200) : "",
      config: {
        obudowa:
          typeof config.obudowa === "string" && options.obudowa.includes(config.obudowa)
            ? config.obudowa
            : DEFAULT_FINISH,
        akustyka: pick("akustyka"),
        mechanizm: pick("mechanizm"),
      },
    };
  } catch {
    return null;
  }
}

export default function KonfiguratorShell() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();

  const language = getLanguageFromPathname(pathname);
  const labels = useMemo(() => getLabels(language), [language]);

  // --------------------------------------------------------
  // MODEL KONFIGURATORA Z ADRESU
  // --------------------------------------------------------
  const requestedModel = searchParams.get("model");
  const [restoredModel, setRestoredModel] = useState<ConfiguratorModel | null>(null);
  const configuratorModel = normalizeConfiguratorModel(requestedModel ?? restoredModel);
  const modelName = getAlaudisModelName(configuratorModel);

  // --------------------------------------------------------
  // GŁÓWNE STANY
  // --------------------------------------------------------
  const [activeTab, setActiveTab] = useState<ConfigTab>("obudowa");
  const [offerTitle, setOfferTitle] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  // Ostatnio kliknięta opcja: jej zdjęcie widać w podglądzie. Zdjęcie zależy też od modelu,
  // więc po zmianie modelu podgląd od razu pokazuje tę samą opcję dla nowego modelu.
  const [previewOption, setPreviewOption] = useState<string>(START_FINISH[configuratorModel]);
  const previewImage = getPreviewImageForModel(previewOption, configuratorModel);

  const [selected, setSelected] = useState<SelectedState>({
    obudowa: START_FINISH[configuratorModel],
    akustyka: {},
    mechanizm: {},
  });

  // Zmiana modelu przyciskiem u góry: nowy model startuje od swojej obudowy
  // (pozostałe wybory zostają bez zmian).
  const [finishModel, setFinishModel] = useState(configuratorModel);
  if (finishModel !== configuratorModel) {
    setFinishModel(configuratorModel);
    setSelected((prev) => ({ ...prev, obudowa: START_FINISH[configuratorModel] }));
    setPreviewOption(START_FINISH[configuratorModel]);
  }

  // --------------------------------------------------------
  // PRZYWRÓCENIE ZAPISANEJ KONFIGURACJI
  // --------------------------------------------------------
  // „Zapisz konfigurację” zapisuje wybór w przeglądarce klienta. Po powrocie
  // na stronę przywracamy go, o ile zapisane opcje nadal istnieją w ofercie.
  useEffect(() => {
    const saved = readSavedConfiguration();
    const explicit = new URLSearchParams(location.search).get("model");
    if (!saved || (explicit && saved.model && explicit !== saved.model)) return;
    // Czekamy na koniec pierwszego renderu, żeby strona z serwera i z przeglądarki były zgodne.
    const frame = requestAnimationFrame(() => {
      if (!explicit && saved.model) {
        setRestoredModel(saved.model);
        setFinishModel(saved.model);
      }
      setSelected(saved.config);
      setOfferTitle(saved.title);
      setPreviewOption(saved.config.obudowa);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // --------------------------------------------------------
  // REFY DO SCROLLA I ZAKŁADEK
  // --------------------------------------------------------
  const scrollRef = useRef<HTMLDivElement>(null);
  const obudowaRef = useRef<HTMLDivElement>(null);
  const akustykaRef = useRef<HTMLDivElement>(null);
  const mechanizmRef = useRef<HTMLDivElement>(null);
  const underlineRef = useRef<HTMLDivElement>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  const obudowaTabRef = useRef<HTMLButtonElement>(null);
  const akustykaTabRef = useRef<HTMLButtonElement>(null);
  const mechanizmTabRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useMemo(
    () => ({
      obudowa: obudowaTabRef,
      akustyka: akustykaTabRef,
      mechanizm: mechanizmTabRef,
    }),
    []
  );

  // --------------------------------------------------------
  // USTALANIE AKTYWNEJ ZAKŁADKI PODCZAS SCROLLA
  // --------------------------------------------------------
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const activationY =
        container.getBoundingClientRect().top + Math.min(96, container.clientHeight / 3);

      const sections = [
        { ref: obudowaRef, name: "obudowa" },
        { ref: akustykaRef, name: "akustyka" },
        { ref: mechanizmRef, name: "mechanizm" },
      ];

      let closest: ConfigTab = "obudowa";

      sections.forEach((s) => {
        if (!s.ref.current) return;

        if (s.ref.current.getBoundingClientRect().top <= activationY) {
          closest = s.name as ConfigTab;
        }
      });

      // Sekcje są niskie, więc ostatnia może nie dojść do linii aktywacji:
      // na samym dole listy aktywna jest zawsze ostatnia zakładka.
      const overflow = container.scrollHeight - container.clientHeight;
      if (overflow > 1 && container.scrollTop >= overflow - 2) {
        closest = "mechanizm";
      }

      setActiveTab(closest);
    };

    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener("scroll", onScroll);
    handleScroll();

    return () => container.removeEventListener("scroll", onScroll);
  }, []);

  // --------------------------------------------------------
  // PRZESUWANIE LINII POD AKTYWNĄ ZAKŁADKĄ
  // --------------------------------------------------------
  useEffect(() => {
    const el = tabRefs[activeTab].current;
    const underline = underlineRef.current;
    const container = tabsContainerRef.current;

    if (!el || !underline || !container) return;

    const updateUnderline = () => {
      const elRect = el.getBoundingClientRect();
      const parentRect = container.getBoundingClientRect();

      underline.style.width = `${elRect.width}px`;
      underline.style.transform = `translateX(${elRect.left - parentRect.left}px)`;
    };

    updateUnderline();
    const observer = new ResizeObserver(updateUnderline);
    observer.observe(container);
    return () => observer.disconnect();
  }, [activeTab, tabRefs]);

  // --------------------------------------------------------
  // WYBÓR OPCJI
  // --------------------------------------------------------
  const handleSelect = (tab: ConfigTab, value: string) => {
    if (tab === "obudowa") {
      setSelected((prev) => ({ ...prev, obudowa: value }));
    } else {
      const group = groupMap[value];
      setSelected((prev) => ({
        ...prev,
        [tab]: {
          ...prev[tab],
          [group]: value,
        },
      }));
    }

    setPreviewOption(value);
  };

  // --------------------------------------------------------
  // ZAPIS KONFIGURACJI
  // --------------------------------------------------------
  const handleSave = () => {
    try {
      localStorage.setItem(
        SAVED_KEY,
        JSON.stringify({
          title: offerTitle,
          model: modelName,
          config: selected,
          language,
        })
      );
    } catch {
      // Przeglądarka blokuje zapis (tryb prywatny, pełna pamięć): nie udajemy, że się udało.
      return;
    }

    alert(labels.saveAlert);
  };

  // --------------------------------------------------------
  // WYSYŁKA KONFIGURACJI
  // --------------------------------------------------------
  // Otwiera okno z danymi kontaktowymi; wysyłkę wykonuje strona (SendDialog).
  const [sendOpen, setSendOpen] = useState(false);
  const handleSend = () => {
    recordAction("configuration_open");
    setSendOpen(true);
  };
  const closeSend = useCallback(() => setSendOpen(false), []);
  const sendTitle = offerTitle.trim() || `${modelName} - ${labels.configTitleFallback}`;

  // --------------------------------------------------------
  // EXPORT PDF
  // --------------------------------------------------------
  const handlePDF = async () => {
    let jsPDF: typeof import("jspdf").jsPDF;
    try {
      ({ jsPDF } = await import("jspdf"));
    } catch {
      // Biblioteka PDF się nie pobrała (np. zerwane połączenie): klient może spróbować ponownie.
      return;
    }

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1240;
    canvas.height = 1754;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pageWidth = canvas.width;
    const pageHeight = canvas.height;

    const safeText = (value: unknown) => String(value ?? "").trim();

    const title = safeText(
      offerTitle || `${modelName} - ${labels.configTitleFallback}`
    );

    const cabinet = translateOption(safeText(selected.obudowa), language) || "";

    const acoustics = getTranslatedValues(selected.akustyka, language);
    const mechanism = getTranslatedValues(selected.mechanizm, language);

    const localeMap: Record<LanguageKey, string> = {
      PL: "pl-PL",
      EN: "en-GB",
      DE: "de-DE",
      FR: "fr-FR",
      ES: "es-ES",
      IT: "it-IT",
    };

    const currentLocale = localeMap[language] || "pl-PL";
    const date = new Intl.DateTimeFormat(currentLocale).format(new Date());

    const drawWrappedText = (
      text: string,
      x: number,
      startY: number,
      maxWidth: number,
      lineHeight: number
    ) => {
      const words = text.split(" ");
      let line = "";
      let y = startY;

      words.forEach((word) => {
        const testLine = line ? `${line} ${word}` : word;
        const width = ctx.measureText(testLine).width;

        if (width > maxWidth && line) {
          ctx.fillText(line, x, y);
          line = word;
          y += lineHeight;
        } else {
          line = testLine;
        }
      });

      if (line) {
        ctx.fillText(line, x, y);
      }

      return y + lineHeight;
    };

    const drawSectionTitle = (text: string, y: number) => {
      ctx.fillStyle = "#1e7f43";
      ctx.fillRect(70, y - 34, 10, 44);

      ctx.fillStyle = "#111111";
      ctx.font = "700 34px Arial, Helvetica, sans-serif";
      ctx.fillText(text, 95, y);

      ctx.strokeStyle = "#e3e3e3";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(70, y + 22);
      ctx.lineTo(pageWidth - 70, y + 22);
      ctx.stroke();

      return y + 70;
    };

    const drawBullet = (text: string, y: number) => {
      ctx.fillStyle = "#1e7f43";
      ctx.beginPath();
      ctx.arc(92, y - 9, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#222222";
      ctx.font = "400 30px Arial, Helvetica, sans-serif";

      const nextY = drawWrappedText(text, 120, y, pageWidth - 190, 40);
      return nextY + 6;
    };

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageWidth, pageHeight);

    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, pageWidth, 190);

    ctx.fillStyle = "#c8a45d";
    ctx.font = "700 54px Arial, Helvetica, sans-serif";
    ctx.fillText("ALAUDIS", 70, 92);

    ctx.fillStyle = "#ffffff";
    ctx.font = "400 24px Arial, Helvetica, sans-serif";
    ctx.fillText("Polish Grand Piano", 72, 130);

    ctx.fillStyle = "#1e7f43";
    ctx.fillRect(pageWidth - 390, 62, 320, 58);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 22px Arial, Helvetica, sans-serif";
    ctx.fillText(labels.pdfBadge, pageWidth - 340, 99);

    let y = 270;

    ctx.fillStyle = "#111111";
    ctx.font = "700 44px Arial, Helvetica, sans-serif";
    y = drawWrappedText(title, 70, y, pageWidth - 140, 56);

    ctx.fillStyle = "#777777";
    ctx.font = "400 24px Arial, Helvetica, sans-serif";
    ctx.fillText(`${labels.exportDate}: ${date}`, 70, y + 10);

    y += 90;

    // ------------------------------------------------------
    // MODEL
    // ------------------------------------------------------
    y = drawSectionTitle(labels.model, y);

    ctx.fillStyle = "#f7f7f7";
    ctx.fillRect(70, y - 25, pageWidth - 140, 90);

    ctx.strokeStyle = "#e5e5e5";
    ctx.lineWidth = 2;
    ctx.strokeRect(70, y - 25, pageWidth - 140, 90);

    ctx.fillStyle = "#222222";
    ctx.font = "700 30px Arial, Helvetica, sans-serif";
    drawWrappedText(modelName, 100, y + 28, pageWidth - 200, 38);

    y += 130;

    // ------------------------------------------------------
    // OBUDOWA
    // ------------------------------------------------------
    y = drawSectionTitle(labels.cabinet, y);

    ctx.fillStyle = "#f7f7f7";
    ctx.fillRect(70, y - 25, pageWidth - 140, 90);

    ctx.strokeStyle = "#e5e5e5";
    ctx.lineWidth = 2;
    ctx.strokeRect(70, y - 25, pageWidth - 140, 90);

    ctx.fillStyle = "#222222";
    ctx.font = "700 30px Arial, Helvetica, sans-serif";
    drawWrappedText(cabinet, 100, y + 28, pageWidth - 200, 38);

    y += 130;

    // ------------------------------------------------------
    // AKUSTYKA
    // ------------------------------------------------------
    y = drawSectionTitle(labels.acoustics, y);

    if (acoustics.length > 0) {
      acoustics.forEach((item) => {
        y = drawBullet(item, y);
      });
    } else {
      y = drawBullet("", y);
    }

    y += 45;

    // ------------------------------------------------------
    // MECHANIZM
    // ------------------------------------------------------
    y = drawSectionTitle(labels.action, y);

    if (mechanism.length > 0) {
      mechanism.forEach((item) => {
        y = drawBullet(item, y);
      });
    } else {
      y = drawBullet("", y);
    }

    ctx.strokeStyle = "#e3e3e3";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, pageHeight - 120);
    ctx.lineTo(pageWidth - 70, pageHeight - 120);
    ctx.stroke();

    ctx.fillStyle = "#777777";
    ctx.font = "400 22px Arial, Helvetica, sans-serif";
    ctx.fillText("alaudis.eu", 70, pageHeight - 75);

    ctx.fillStyle = "#1e7f43";
    ctx.font = "700 22px Arial, Helvetica, sans-serif";
    ctx.fillText("Alaudis Atelier", pageWidth - 250, pageHeight - 75);

    const imageData = canvas.toDataURL("image/jpeg", 0.96);
    doc.addImage(imageData, "JPEG", 0, 0, 210, 297);

    const fileName =
      safeText(title)
        .replace(/[\\/:*?"<>|]+/g, "-")
        .trim() || `${labels.pdfFileName}-${configuratorModel}`;

    doc.save(`${fileName}.pdf`);
  };

  // --------------------------------------------------------
  // SCROLL DO WYBRANEJ SEKCJI
  // --------------------------------------------------------
  const scrollToSection = (tab: ConfigTab) => {
    const map = {
      obudowa: obudowaRef,
      akustyka: akustykaRef,
      mechanizm: mechanizmRef,
    };

    setActiveTab(tab);
    const container = scrollRef.current;
    const section = map[tab].current;
    if (container && section) {
      const top =
        container.scrollTop +
        section.getBoundingClientRect().top -
        container.getBoundingClientRect().top -
        parseFloat(getComputedStyle(container).paddingTop);
      container.scrollTo({ top, behavior: "smooth" });
    }
  };

  // --------------------------------------------------------
  // RENDER
  // --------------------------------------------------------
  return (
    <main data-model={configuratorModel} className="h-dvh overflow-hidden bg-black text-white">
      <section className="configurator-layout relative grid h-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden lg:block">
        <PreviewPanel imageSrc={previewImage} />

        <ConfiguratorPanel
          model={configuratorModel}
          modelName={modelName}
          offerTitle={offerTitle}
          setOfferTitle={setOfferTitle}
          activeTab={activeTab}
          selected={selected}
          options={options}
          groupMap={groupMap}
          scrollRef={scrollRef}
          obudowaRef={obudowaRef}
          akustykaRef={akustykaRef}
          mechanizmRef={mechanizmRef}
          underlineRef={underlineRef}
          tabsContainerRef={tabsContainerRef}
          tabRefs={tabRefs}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          onSelect={handleSelect}
          onScrollToSection={scrollToSection}
          onSave={handleSave}
          onSend={handleSend}
          onPdf={handlePDF}
        />
      </section>

      {sendOpen && (
        <SendDialog
          language={language}
          model={modelName}
          title={offerTitle.trim()}
          // Pracownia dostaje konfigurację po polsku, niezależnie od języka strony.
          summary={getLabels("PL").composeText(offerTitle.trim() || modelName, selected, modelName).trim()}
          mailSubject={sendTitle}
          mailBody={labels.composeText(sendTitle, selected, modelName)}
          onClose={closeSend}
        />
      )}
    </main>
  );
}
