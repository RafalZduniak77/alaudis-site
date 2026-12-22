import { defineArrayMember, defineField, defineType } from "sanity";
import CoverInput from "./CoverInput";

const languages = [{ name: "pl", title: "Polski (PL)" }, { name: "en", title: "Angielski (EN)" }, { name: "de", title: "Niemiecki (DE)" }, { name: "fr", title: "Francuski (FR)" }, { name: "es", title: "Hiszpański (ES)" }, { name: "it", title: "Włoski (IT)" }];
const localizedString = defineType({ name: "galleryLocalizedString", title: "Wersje językowe", type: "object", fields: languages.map(lang => defineField({ ...lang, type: "string", validation: rule => rule.max(240) })) });
const localizedText = defineType({ name: "galleryLocalizedText", title: "Wersje językowe", type: "object", fields: languages.map(lang => defineField({ ...lang, type: "text", rows: 3, validation: rule => rule.max(1000) })) });

const album = defineType({
  name: "galleryAlbum", title: "Album", type: "document",
  groups: [{ name: "details", title: "Dane albumu", default: true }, { name: "photos", title: "Zdjęcia" }, { name: "cover", title: "Okładka" }, { name: "seo", title: "SEO albumu" }],
  initialValue: { category: "instruments" },
  fields: [
    defineField({ name: "title", title: "Tytuł albumu", type: "galleryLocalizedString", group: "details", description: "Uzupełnij polski tytuł. Pozostałe wersje językowe możesz dodać później; do tego czasu wyświetli się wersja polska.", validation: rule => rule.custom(value => (value as { pl?: string } | undefined)?.pl?.trim() ? true : "Wpisz polski tytuł albumu.") }),
    defineField({ name: "slug", title: "Adres albumu", type: "slug", group: "details", description: "Kliknij „Generuj” po wpisaniu tytułu. Adres jest wspólny dla wszystkich języków.", options: { source: doc => (doc.title as { pl?: string })?.pl || "album", maxLength: 96 }, validation: rule => rule.required().custom(value => !value?.current || /^[a-z0-9-]{1,96}$/.test(value.current) ? true : "Adres może zawierać małe litery bez polskich znaków, cyfry i myślniki.") }),
    defineField({ name: "category", title: "Dział", type: "string", group: "details", options: { list: [{ title: "Instrumenty", value: "instruments" }, { title: "Rzemiosło", value: "craft" }, { title: "Wydarzenia", value: "events" }], layout: "radio" }, validation: rule => rule.required() }),
    defineField({ name: "date", title: "Data (opcjonalnie)", type: "date", group: "details", options: { dateFormat: "DD.MM.YYYY" } }),
    defineField({ name: "location", title: "Miejsce (opcjonalnie)", type: "string", group: "details", validation: rule => rule.max(150) }),
    defineField({ name: "description", title: "Krótki opis", type: "galleryLocalizedText", group: "details" }),
    defineField({ name: "seoTitle", title: "Tytuł SEO albumu", type: "galleryLocalizedString", group: "seo", description: "Opcjonalny tytuł strony dla wyszukiwarek i karty przeglądarki. Jeśli pozostawisz puste, użyjemy tytułu albumu. Podgląd próbny nie jest indeksowany." }),
    defineField({ name: "seoDescription", title: "Opis SEO albumu", type: "galleryLocalizedText", group: "seo", description: "Krótko opisz temat albumu naturalnym językiem. To opis strony w metadanych; nie zmienia tekstu widocznego pod okładką. Jeśli pole jest puste, użyjemy krótkiego opisu albumu." }),
    defineField({ name: "author", title: "Wspólny autor zdjęć", type: "string", group: "details", description: "Ten podpis pojawi się przy każdym zdjęciu, które nie ma wpisanego własnego autora.", validation: rule => rule.max(160) }),
    defineField({
      name: "photos", title: "Zdjęcia w albumie", type: "array", group: "photos", description: "Przeciągnij tutaj wiele plików jednocześnie (JPG, PNG, WebP lub AVIF). Przesuwaj miniaturki, aby zmienić kolejność. Kliknij zdjęcie, aby uzupełnić SEO i autora. Przed przesłaniem warto nadać plikowi opisową nazwę, np. alaudis-leo-214-mechanizm.jpg.", options: { layout: "grid", sortable: true },
      of: [defineArrayMember({
        type: "image", title: "Zdjęcie", options: { accept: "image/jpeg,image/png,image/webp,image/avif" },
        fields: [
          defineField({ name: "caption", title: "Tytuł zdjęcia (SEO)", type: "galleryLocalizedString", description: "Np. ALAUDIS LEO 214 — mechanizm fortepianowy. Używany w danych opisujących fotografię i w panelu. Nie wyświetla się jako nazwa nad zdjęciem." }),
          defineField({ name: "seoDescription", title: "Opis zdjęcia (SEO)", type: "galleryLocalizedText", description: "Opisz to, co widać na fotografii: instrument, detal, miejsce lub wydarzenie. Opis trafia do danych zdjęcia i jest dostępny dla czytników ekranu. Pisz naturalnie, bez list powtarzanych słów kluczowych." }),
          defineField({ name: "alt", title: "Tekst alternatywny (ALT)", type: "galleryLocalizedString", description: "Krótki opis zawartości zdjęcia dla osób korzystających z czytnika ekranu i wyszukiwarek. Gdy pole jest puste, strona wykorzysta tytuł SEO zdjęcia lub tytuł albumu.", validation: rule => rule.custom(value => (value as { pl?: string } | undefined)?.pl?.trim() ? true : "Warto dodać polski opis zawartości zdjęcia.").warning() }),
          defineField({ name: "author", title: "Autor tego zdjęcia", type: "string", description: "Pozostaw puste, aby użyć wspólnego autora albumu.", validation: rule => rule.max(160) }),
        ],
        preview: { select: { title: "caption.pl", subtitle: "author", media: "asset" }, prepare: ({ title, subtitle, media }) => ({ title: title || "Zdjęcie — kliknij, aby opisać", subtitle: subtitle || "Autor z albumu", media }) },
        validation: rule => rule.required().assetRequired(),
      })],
      validation: rule => rule.required().min(1).max(2000),
    }),
    defineField({ name: "coverKey", title: "Wybierz okładkę", type: "string", group: "cover", description: "Kliknij miniaturkę. Okładka korzysta z tego samego zdjęcia co album — nie przesyłasz pliku ponownie.", components: { input: CoverInput }, validation: rule => rule.required().custom((value, context) => !value || (context.document?.photos as { _key: string }[] | undefined)?.some(photo => photo._key === value) ? true : "Wybrane zdjęcie zostało usunięte. Wybierz nową okładkę.") }),
  ],
  preview: { select: { title: "title.pl", category: "category", media: "photos.0.asset" }, prepare: ({ title, category, media }) => ({ title: title || "Nowy album", subtitle: ({ instruments: "Instrumenty", craft: "Rzemiosło", events: "Wydarzenia" } as Record<string, string>)[category] || "Album", media }) },
});

const video = defineType({
  name: "galleryVideo", title: "Wideo", type: "document",
  groups: [{ name: "details", title: "Dane filmu", default: true }, { name: "media", title: "Film i miniatura" }],
  fields: [
    defineField({ name: "title", title: "Tytuł filmu", type: "galleryLocalizedString", group: "details", description: "Wpisz polski tytuł, np. Koncert w Pile. Tłumaczenia możesz dodać później.", validation: rule => rule.custom(value => (value as { pl?: string } | undefined)?.pl?.trim() ? true : "Wpisz polski tytuł filmu.") }),
    defineField({ name: "section", title: "Dział", type: "string", group: "details", description: "Brzmienie — film trafia do galerii (koncerty, nagrania). Rzemiosło — film z produkcji, pokazywany na podstronie „Rzemiosło”.", options: { list: [{ title: "Brzmienie (koncerty i nagrania)", value: "sound" }, { title: "Rzemiosło (filmy z produkcji)", value: "craft" }], layout: "radio" }, initialValue: "sound" }),
    defineField({ name: "description", title: "Krótki opis", type: "galleryLocalizedText", group: "details" }),
    defineField({ name: "location", title: "Miejsce (opcjonalnie)", type: "string", group: "details", validation: rule => rule.max(150) }),
    defineField({ name: "date", title: "Data (opcjonalnie)", type: "date", group: "details", options: { dateFormat: "DD.MM.YYYY" } }),
    defineField({ name: "author", title: "Autor nagrania (opcjonalnie)", type: "string", group: "details", validation: rule => rule.max(160) }),
    defineField({ name: "video", title: "Plik wideo", type: "file", group: "media", options: { accept: "video/mp4,video/webm" }, description: "Przeciągnij film MP4 (H.264 z dźwiękiem AAC) lub WebM. Dla plików MOV wybierz najpierw eksport do MP4. Film zachowuje oryginalne proporcje i jest wczytywany dopiero po otwarciu przez widza.", validation: rule => rule.required().assetRequired() }),
    defineField({ name: "poster", title: "Miniatura filmu", type: "image", group: "media", options: { accept: "image/jpeg,image/png,image/webp,image/avif" }, description: "Dodaj kadr z filmu lub zdjęcie z koncertu. Miniatura pojawi się w galerii przed rozpoczęciem odtwarzania.", fields: [
      defineField({ name: "alt", title: "Opis miniatury (ALT)", type: "galleryLocalizedString", description: "Krótki opis tego, co widać na miniaturze. Puste pole korzysta z tytułu filmu." }),
    ], validation: rule => rule.required().assetRequired() }),
    defineField({ name: "order", title: "Kolejność (opcjonalnie)", type: "number", group: "details", description: "Mniejsza liczba = wyżej w dziale „Brzmienie”, np. 1 dla filmu, który ma być pierwszy. Filmy bez numeru pojawiają się dalej, od najnowszego.", validation: rule => rule.integer().min(1) }),
    defineField({ name: "duration", title: "Czas trwania w sekundach (opcjonalnie)", type: "number", group: "media", description: "Np. 96 dla filmu trwającego 1 minutę i 36 sekund. Puste pole ukrywa czas na miniaturze.", validation: rule => rule.positive() }),
  ],
  preview: { select: { title: "title.pl", location: "location", section: "section", media: "poster" }, prepare: ({ title, location, section, media }) => ({ title: title || "Nowy film", subtitle: section === "craft" ? "Film z produkcji" : location ? `Wideo · ${location}` : "Wideo", media }) },
});

// Stroiciel na podstronie /stroiciele. Wpis dodajemy po akceptacji zgłoszenia z formularza.
// Wartości „region” i „services” muszą zgadzać się z components/tuners/copy.ts.
const tunerRegions = ["dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie", "łódzkie", "małopolskie", "mazowieckie", "opolskie", "podkarpackie", "podlaskie", "pomorskie", "śląskie", "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie", "zachodniopomorskie"];
const tuner = defineType({
  name: "tuner", title: "Stroiciel", type: "document",
  fields: [
    defineField({ name: "name", title: "Imię i nazwisko", type: "string", validation: rule => rule.required().max(120) }),
    defineField({ name: "region", title: "Województwo", type: "string", description: "Rejon, w którym stroiciel pojawi się na liście.", options: { list: [...tunerRegions.map(value => ({ title: value, value })), { title: "Poza Polską", value: "abroad" }] }, validation: rule => rule.required() }),
    defineField({ name: "country", title: "Kraj", type: "string", description: "Tylko dla stroicieli spoza Polski, np. Niemcy.", hidden: ({ document }) => document?.region !== "abroad", validation: rule => rule.max(80).custom((value, context) => context.document?.region === "abroad" && !value ? "Wpisz kraj." : true) }),
    defineField({ name: "city", title: "Miejscowość", type: "string", description: "Np. Kalisz.", validation: rule => rule.required().max(120) }),
    defineField({ name: "phone", title: "Telefon", type: "string", description: "Widoczny na stronie, np. +48 600 000 000.", validation: rule => rule.required().max(40) }),
    defineField({ name: "email", title: "E-mail (opcjonalnie)", type: "string", description: "Jeśli wpiszesz adres, na stronie pojawi się przycisk „Napisz”. Zostaw puste, aby pokazać tylko telefon.", validation: rule => rule.email() }),
    defineField({ name: "website", title: "Strona www (opcjonalnie)", type: "string", validation: rule => rule.max(200) }),
    defineField({ name: "album", title: "Album ze zdjęciami (opcjonalnie)", type: "reference", to: [{ type: "galleryAlbum" }], description: "Wybierz album stroiciela z galerii. Okładka albumu stanie się zdjęciem na dużej wizytówce, a pod danymi pojawi się przycisk prowadzący do albumu." }),
    defineField({ name: "services", title: "Zakres usług (opcjonalnie)", type: "array", of: [defineArrayMember({ type: "string" })], options: { list: [{ title: "Strojenie", value: "tuning" }, { title: "Regulacja mechanizmu", value: "regulation" }, { title: "Intonacja", value: "voicing" }, { title: "Naprawy", value: "repairs" }, { title: "Obsługa koncertów", value: "concert" }] } }),
  ],
  preview: { select: { title: "name", city: "city", region: "region", country: "country" }, prepare: ({ title, city, region, country }) => ({ title: title || "Nowy stroiciel", subtitle: [city, region === "abroad" ? country || "poza Polską" : region].filter(Boolean).join(" · ") }) },
});

export const gallerySchema = [localizedString, localizedText, album, video, tuner];
