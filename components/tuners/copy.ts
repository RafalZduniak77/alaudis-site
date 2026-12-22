// ==========================================================
// STROICIELE — TEKSTY PL / EN / DE / FR / ES / IT
// ==========================================================
// Podstrona /stroiciele: lista poleconych stroicieli (dodawanych
// w panelu: /panel-galerii → Stroiciele) oraz formularz zgłoszenia.
// ==========================================================

export type TunerLanguage = "PL" | "EN" | "DE" | "FR" | "ES" | "IT";

// Zgłoszenia stroicieli trafiają do Rafała Zduniaka.
export const TUNERS_EMAIL = "rafal.zduniak@alaudis.eu";

// Rejony: 16 województw (nazwy własne, takie same we wszystkich językach) + zagranica.
export const VOIVODESHIPS = [
  "dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie", "łódzkie", "małopolskie",
  "mazowieckie", "opolskie", "podkarpackie", "podlaskie", "pomorskie", "śląskie",
  "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie", "zachodniopomorskie",
] as const;
export const ABROAD = "abroad";
export const REGIONS: readonly string[] = [...VOIVODESHIPS, ABROAD];

// Zakres usług — te same klucze w formularzu, w e-mailu i w panelu.
export const SERVICES = ["tuning", "regulation", "voicing", "repairs", "concert"] as const;
export type TunerService = (typeof SERVICES)[number];

// Polskie nazwy usług: e-mail ze zgłoszeniem i panel są po polsku.
export const SERVICE_NAMES_PL: Record<TunerService, string> = {
  tuning: "Strojenie", regulation: "Regulacja mechanizmu", voicing: "Intonacja", repairs: "Naprawy", concert: "Obsługa koncertów",
};

export type Tuner = {
  _id: string; name: string; region: string; city: string; country?: string;
  phone: string; email?: string; website?: string; services?: string[];
  /** Okładka albumu wybranego w panelu: zdjęcie na dużej wizytówce. */
  photo?: { src: string; srcSet: string; width: number; height: number; lqip?: string };
  albumSlug?: string;
};

type Card = { title: string; text: string };

type Copy = {
  hero: { eyebrow: string; title: string; text: string; find: string; join: string; imageAlt: string };
  listEyebrow: string; listTitle: string; listText: string;
  all: string; abroad: string;
  /** 1 stroiciel · 2–4 stroicieli · 5+ stroicieli (inne języki: liczba pojedyncza / mnoga). */
  tunerWords: [string, string, string];
  wanted: string;
  emptyTitle: string; emptyText: string;
  regionEmptyTitle: string; regionEmptyText: string; askUs: string; applyHere: string;
  call: string; write: string; website: string; album: string; direct: string;
  services: Record<TunerService, string>;
  whyEyebrow: string; whyTitle: string; why: Card[];
  stepsEyebrow: string; stepsTitle: string; steps: Card[];
  formEyebrow: string; formTitle: string; formText: string;
  facts: { label: string; value: string }[];
  form: {
    name: string; phone: string; email: string; region: string; city: string; cityPlaceholder: string;
    country: string; experience: string; servicesLabel: string; website: string;
    message: string; messagePlaceholder: string; consentContact: string; consentPublish: string;
    required: string; choose: string; submit: string; sending: string; subject: string;
    doneEyebrow: string; doneTitle: string; doneText: string;
    sentEyebrow: string; sentTitle: string; sentText: string; back: string; error: string;
  };
};

export const tunersCopy: Record<TunerLanguage, Copy> = {
  PL: {
    hero: {
      eyebrow: "Sieć stroicieli ALAUDIS",
      title: "Stroiciele",
      text: "Fortepian brzmi tak dobrze, jak jest nastrojony. Dlatego budujemy sieć zaufanych stroicieli — fachowców, których możemy polecić właścicielom fortepianów ALAUDIS w każdym regionie.",
      find: "Znajdź stroiciela", join: "Jestem stroicielem",
      imageAlt: "Stroiciel fortepianów — sieć stroicieli ALAUDIS",
    },
    listEyebrow: "Dla właścicieli instrumentów", listTitle: "Znajdź stroiciela w swoim regionie",
    listText: "Wybierz województwo, aby zobaczyć stroicieli, z którymi współpracujemy. Każde zgłoszenie sprawdzamy osobiście, zanim trafi na listę.",
    all: "Wszystkie regiony", abroad: "Poza Polską",
    tunerWords: ["stroiciel", "stroicieli", "stroicieli"],
    wanted: "Szukamy stroiciela",
    emptyTitle: "Sieć właśnie powstaje",
    emptyText: "Pierwsi stroiciele pojawią się tutaj wkrótce. Szukasz fachowca już teraz? Napisz do nas — pomożemy.",
    regionEmptyTitle: "W tym regionie nie mamy jeszcze stroiciela",
    regionEmptyText: "Napisz do nas — pomożemy znaleźć fachowca. Jesteś stroicielem z tego regionu? Bądź pierwszy na liście.",
    askUs: "Zapytaj nas", applyHere: "Zgłoś się jako stroiciel",
    call: "Zadzwoń", write: "Napisz", website: "Strona www", album: "Zobacz album", direct: "Zadzwoń bezpośrednio",
    services: { tuning: "Strojenie", regulation: "Regulacja mechanizmu", voicing: "Intonacja", repairs: "Naprawy", concert: "Obsługa koncertów" },
    whyEyebrow: "Dla stroicieli", whyTitle: "Dlaczego warto dołączyć",
    why: [
      { title: "Klienci z Twojego regionu", text: "Właściciele fortepianów pytają nas o sprawdzonego stroiciela w swojej okolicy. Chcemy móc wskazać właśnie Ciebie." },
      { title: "Bezpośredni kontakt z manufakturą", text: "Znasz ludzi, którzy zbudowali instrument. W sprawach regulacji, intonacji i części masz do kogo zadzwonić." },
      { title: "Twoje nazwisko przy polskiej marce", text: "Wpis na liście stroicieli ALAUDIS jest bezpłatny i widoczny w sześciu wersjach językowych strony." },
    ],
    stepsEyebrow: "Jak to działa", stepsTitle: "Od zgłoszenia do wpisu na liście",
    steps: [
      { title: "Zgłoszenie", text: "Wypełnij formularz: imię i nazwisko, telefon, e-mail oraz rejon, w którym pracujesz." },
      { title: "Rozmowa", text: "Oddzwonimy, żeby się poznać i porozmawiać o Twoim doświadczeniu." },
      { title: "Wpis na liście", text: "Po akceptacji dodamy Cię do listy stroicieli w Twoim województwie." },
    ],
    formEyebrow: "Formularz zgłoszenia", formTitle: "Dołącz do sieci stroicieli",
    formText: "Wyślij zgłoszenie — odezwiemy się do Ciebie. Zgłoszenie nie oznacza jeszcze wpisu: na listę dodajemy stroicieli po rozmowie.",
    facts: [{ label: "Wpis na liście", value: "bezpłatny" }, { label: "Decyzja", value: "po rozmowie" }],
    form: {
      name: "Imię i nazwisko", phone: "Telefon", email: "E-mail", region: "Województwo",
      city: "Miejscowość", cityPlaceholder: "Np. Kalisz", country: "Kraj",
      experience: "Lata doświadczenia", servicesLabel: "Zakres usług", website: "Strona www",
      message: "Kilka słów o sobie", messagePlaceholder: "Np. wykształcenie, marki instrumentów, z którymi pracujesz, zasięg dojazdu…",
      consentContact: "Wyrażam zgodę na kontakt ze strony ALAUDIS / SAP Renovation w sprawie mojego zgłoszenia.",
      consentPublish: "Zgadzam się, aby po akceptacji zgłoszenia moje imię i nazwisko, dane kontaktowe i rejon działania zostały opublikowane na liście stroicieli na stronie alaudis.eu. Zgodę mogę wycofać w każdej chwili.",
      required: "* pola wymagane", choose: "Wybierz…",
      submit: "Wyślij zgłoszenie", sending: "Wysyłanie…", subject: "Zgłoszenie stroiciela — ALAUDIS",
      doneEyebrow: "Dziękujemy", doneTitle: "Zgłoszenie zostało wysłane",
      doneText: "Odezwiemy się do Ciebie telefonicznie lub e-mailem. W razie pytań napisz na adres",
      sentEyebrow: "Prawie gotowe", sentTitle: "Wiadomość czeka w Twoim programie pocztowym",
      sentText: "Otworzyliśmy gotową wiadomość ze zgłoszeniem — wystarczy ją wysłać. Jeśli program pocztowy się nie otworzył, napisz bezpośrednio na adres",
      back: "Wróć do formularza",
      error: "Nie udało się wysłać zgłoszenia. Spróbuj ponownie za chwilę albo napisz bezpośrednio na adres",
    },
  },
  EN: {
    hero: {
      eyebrow: "The ALAUDIS tuner network",
      title: "Piano tuners",
      text: "A grand piano sounds only as good as it is tuned. That is why we are building a network of trusted tuners — professionals we can recommend to ALAUDIS owners in every region.",
      find: "Find a tuner", join: "I am a tuner",
      imageAlt: "A piano tuner — the ALAUDIS tuner network",
    },
    listEyebrow: "For piano owners", listTitle: "Find a tuner in your region",
    listText: "Choose a region of Poland to see the tuners we work with. We check every application in person before it appears on the list.",
    all: "All regions", abroad: "Outside Poland",
    tunerWords: ["tuner", "tuners", "tuners"],
    wanted: "Tuner wanted",
    emptyTitle: "The network is just taking shape",
    emptyText: "The first tuners will appear here soon. Looking for a professional right now? Write to us — we will help.",
    regionEmptyTitle: "We do not have a tuner in this region yet",
    regionEmptyText: "Write to us — we will help you find a professional. Are you a tuner from this region? Be the first on the list.",
    askUs: "Ask us", applyHere: "Apply as a tuner",
    call: "Call", write: "E-mail", website: "Website", album: "View album", direct: "Call directly",
    services: { tuning: "Tuning", regulation: "Action regulation", voicing: "Voicing", repairs: "Repairs", concert: "Concert service" },
    whyEyebrow: "For tuners", whyTitle: "Why join",
    why: [
      { title: "Clients from your region", text: "Piano owners ask us for a proven tuner in their area. We would like to be able to point to you." },
      { title: "A direct line to the manufactory", text: "You know the people who built the instrument. For regulation, voicing and parts, you have someone to call." },
      { title: "Your name beside a Polish piano maker", text: "A listing among the ALAUDIS tuners is free of charge and visible in all six language versions of the site." },
    ],
    stepsEyebrow: "How it works", stepsTitle: "From application to listing",
    steps: [
      { title: "Application", text: "Fill in the form: your name, phone, e-mail and the region where you work." },
      { title: "Conversation", text: "We will call you back to get to know you and talk about your experience." },
      { title: "Listing", text: "Once accepted, we add you to the list of tuners for your region." },
    ],
    formEyebrow: "Application form", formTitle: "Join the tuner network",
    formText: "Send your application — we will get back to you. An application is not yet a listing: we add tuners after a conversation.",
    facts: [{ label: "Listing", value: "free of charge" }, { label: "Decision", value: "after a conversation" }],
    form: {
      name: "Full name", phone: "Phone", email: "E-mail", region: "Region",
      city: "Town or city", cityPlaceholder: "E.g. Kalisz", country: "Country",
      experience: "Years of experience", servicesLabel: "Services", website: "Website",
      message: "A few words about you", messagePlaceholder: "E.g. training, piano makes you work with, how far you travel…",
      consentContact: "I agree to be contacted by ALAUDIS / SAP Renovation about my application.",
      consentPublish: "I agree that, once my application is accepted, my name, contact details and working region will be published in the list of tuners on alaudis.eu. I can withdraw this consent at any time.",
      required: "* required fields", choose: "Choose…",
      submit: "Send application", sending: "Sending…", subject: "Tuner application — ALAUDIS",
      doneEyebrow: "Thank you", doneTitle: "Your application has been sent",
      doneText: "We will contact you by phone or e-mail. If you have any questions, write to",
      sentEyebrow: "Almost done", sentTitle: "The message is waiting in your e-mail app",
      sentText: "We have opened a ready-made message with your application — just send it. If your e-mail app did not open, write directly to",
      back: "Back to the form",
      error: "The application could not be sent. Please try again in a moment or write directly to",
    },
  },
  DE: {
    hero: {
      eyebrow: "Das ALAUDIS Stimmer-Netzwerk",
      title: "Klavierstimmer",
      text: "Ein Flügel klingt nur so gut, wie er gestimmt ist. Deshalb bauen wir ein Netzwerk vertrauenswürdiger Klavierstimmer auf — Fachleute, die wir Besitzern eines ALAUDIS-Flügels in jeder Region empfehlen können.",
      find: "Stimmer finden", join: "Ich bin Klavierstimmer",
      imageAlt: "Ein Klavierstimmer — das ALAUDIS Stimmer-Netzwerk",
    },
    listEyebrow: "Für Besitzer eines Instruments", listTitle: "Finden Sie einen Stimmer in Ihrer Region",
    listText: "Wählen Sie eine Region Polens, um die Stimmer zu sehen, mit denen wir zusammenarbeiten. Jede Bewerbung prüfen wir persönlich, bevor sie auf der Liste erscheint.",
    all: "Alle Regionen", abroad: "Außerhalb Polens",
    tunerWords: ["Stimmer", "Stimmer", "Stimmer"],
    wanted: "Stimmer gesucht",
    emptyTitle: "Das Netzwerk entsteht gerade",
    emptyText: "Die ersten Stimmer erscheinen hier in Kürze. Sie suchen schon jetzt einen Fachmann? Schreiben Sie uns — wir helfen Ihnen.",
    regionEmptyTitle: "In dieser Region haben wir noch keinen Stimmer",
    regionEmptyText: "Schreiben Sie uns — wir helfen Ihnen, einen Fachmann zu finden. Sie sind Stimmer aus dieser Region? Seien Sie der Erste auf der Liste.",
    askUs: "Fragen Sie uns", applyHere: "Als Stimmer bewerben",
    call: "Anrufen", write: "E-Mail", website: "Website", album: "Album ansehen", direct: "Direkt anrufen",
    services: { tuning: "Stimmung", regulation: "Regulierung der Mechanik", voicing: "Intonation", repairs: "Reparaturen", concert: "Konzertbetreuung" },
    whyEyebrow: "Für Klavierstimmer", whyTitle: "Warum es sich lohnt",
    why: [
      { title: "Kunden aus Ihrer Region", text: "Besitzer von Flügeln fragen uns nach einem bewährten Stimmer in ihrer Nähe. Wir möchten Sie nennen können." },
      { title: "Direkter Draht zur Manufaktur", text: "Sie kennen die Menschen, die das Instrument gebaut haben. Bei Fragen zu Regulierung, Intonation und Teilen wissen Sie, wen Sie anrufen." },
      { title: "Ihr Name neben einer polnischen Flügelmarke", text: "Der Eintrag in der Liste der ALAUDIS-Stimmer ist kostenlos und in allen sechs Sprachversionen der Website sichtbar." },
    ],
    stepsEyebrow: "So funktioniert es", stepsTitle: "Von der Bewerbung zum Eintrag",
    steps: [
      { title: "Bewerbung", text: "Füllen Sie das Formular aus: Name, Telefon, E-Mail und die Region, in der Sie arbeiten." },
      { title: "Gespräch", text: "Wir rufen Sie zurück, um Sie kennenzulernen und über Ihre Erfahrung zu sprechen." },
      { title: "Eintrag", text: "Nach der Aufnahme tragen wir Sie in die Liste der Stimmer Ihrer Region ein." },
    ],
    formEyebrow: "Bewerbungsformular", formTitle: "Werden Sie Teil des Stimmer-Netzwerks",
    formText: "Senden Sie Ihre Bewerbung — wir melden uns bei Ihnen. Eine Bewerbung ist noch kein Eintrag: Wir nehmen Stimmer nach einem Gespräch in die Liste auf.",
    facts: [{ label: "Eintrag", value: "kostenlos" }, { label: "Entscheidung", value: "nach einem Gespräch" }],
    form: {
      name: "Vor- und Nachname", phone: "Telefon", email: "E-Mail", region: "Region",
      city: "Ort", cityPlaceholder: "Z. B. Kalisz", country: "Land",
      experience: "Jahre Berufserfahrung", servicesLabel: "Leistungen", website: "Website",
      message: "Ein paar Worte über Sie", messagePlaceholder: "Z. B. Ausbildung, Marken, mit denen Sie arbeiten, Anfahrtsradius…",
      consentContact: "Ich bin damit einverstanden, dass ALAUDIS / SAP Renovation mich wegen meiner Bewerbung kontaktiert.",
      consentPublish: "Ich bin damit einverstanden, dass nach der Aufnahme mein Name, meine Kontaktdaten und meine Region in der Liste der Stimmer auf alaudis.eu veröffentlicht werden. Diese Einwilligung kann ich jederzeit widerrufen.",
      required: "* Pflichtfelder", choose: "Bitte wählen…",
      submit: "Bewerbung senden", sending: "Wird gesendet…", subject: "Bewerbung als Klavierstimmer — ALAUDIS",
      doneEyebrow: "Vielen Dank", doneTitle: "Ihre Bewerbung wurde gesendet",
      doneText: "Wir melden uns telefonisch oder per E-Mail bei Ihnen. Bei Fragen schreiben Sie an",
      sentEyebrow: "Fast fertig", sentTitle: "Die Nachricht wartet in Ihrem E-Mail-Programm",
      sentText: "Wir haben eine fertige Nachricht mit Ihrer Bewerbung geöffnet — Sie müssen sie nur noch senden. Falls sich Ihr E-Mail-Programm nicht geöffnet hat, schreiben Sie direkt an",
      back: "Zurück zum Formular",
      error: "Die Bewerbung konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal oder schreiben Sie direkt an",
    },
  },
  FR: {
    hero: {
      eyebrow: "Le réseau d’accordeurs ALAUDIS",
      title: "Accordeurs",
      text: "Un piano à queue ne sonne jamais mieux que son accord. C’est pourquoi nous créons un réseau d’accordeurs de confiance — des professionnels que nous pouvons recommander aux propriétaires d’un ALAUDIS dans chaque région.",
      find: "Trouver un accordeur", join: "Je suis accordeur",
      imageAlt: "Un accordeur de pianos — le réseau d’accordeurs ALAUDIS",
    },
    listEyebrow: "Pour les propriétaires d’un instrument", listTitle: "Trouvez un accordeur dans votre région",
    listText: "Choisissez une région de Pologne pour voir les accordeurs avec lesquels nous travaillons. Nous examinons personnellement chaque candidature avant de l’inscrire sur la liste.",
    all: "Toutes les régions", abroad: "Hors de Pologne",
    tunerWords: ["accordeur", "accordeurs", "accordeurs"],
    wanted: "Accordeur recherché",
    emptyTitle: "Le réseau est en train de naître",
    emptyText: "Les premiers accordeurs apparaîtront ici prochainement. Vous cherchez un professionnel dès maintenant ? Écrivez-nous — nous vous aiderons.",
    regionEmptyTitle: "Nous n’avons pas encore d’accordeur dans cette région",
    regionEmptyText: "Écrivez-nous — nous vous aiderons à trouver un professionnel. Vous êtes accordeur dans cette région ? Soyez le premier sur la liste.",
    askUs: "Nous écrire", applyHere: "Postuler comme accordeur",
    call: "Appeler", write: "E-mail", website: "Site web", album: "Voir l’album", direct: "Appeler directement",
    services: { tuning: "Accord", regulation: "Réglage de la mécanique", voicing: "Harmonisation", repairs: "Réparations", concert: "Service de concert" },
    whyEyebrow: "Pour les accordeurs", whyTitle: "Pourquoi nous rejoindre",
    why: [
      { title: "Des clients de votre région", text: "Les propriétaires de pianos nous demandent un accordeur éprouvé près de chez eux. Nous aimerions pouvoir vous recommander." },
      { title: "Un contact direct avec la manufacture", text: "Vous connaissez ceux qui ont construit l’instrument. Pour le réglage, l’harmonisation et les pièces, vous savez qui appeler." },
      { title: "Votre nom aux côtés d’une marque polonaise", text: "L’inscription sur la liste des accordeurs ALAUDIS est gratuite et visible dans les six versions linguistiques du site." },
    ],
    stepsEyebrow: "Comment ça marche", stepsTitle: "De la candidature à l’inscription",
    steps: [
      { title: "Candidature", text: "Remplissez le formulaire : nom, téléphone, e-mail et région dans laquelle vous travaillez." },
      { title: "Échange", text: "Nous vous rappelons pour faire connaissance et parler de votre expérience." },
      { title: "Inscription", text: "Après acceptation, nous vous ajoutons à la liste des accordeurs de votre région." },
    ],
    formEyebrow: "Formulaire de candidature", formTitle: "Rejoignez le réseau d’accordeurs",
    formText: "Envoyez votre candidature — nous vous répondrons. Une candidature n’est pas encore une inscription : nous ajoutons les accordeurs après un échange.",
    facts: [{ label: "Inscription", value: "gratuite" }, { label: "Décision", value: "après un échange" }],
    form: {
      name: "Prénom et nom", phone: "Téléphone", email: "E-mail", region: "Région",
      city: "Ville", cityPlaceholder: "Par ex. Kalisz", country: "Pays",
      experience: "Années d’expérience", servicesLabel: "Prestations", website: "Site web",
      message: "Quelques mots sur vous", messagePlaceholder: "Par ex. formation, marques sur lesquelles vous travaillez, rayon de déplacement…",
      consentContact: "J’accepte d’être contacté par ALAUDIS / SAP Renovation au sujet de ma candidature.",
      consentPublish: "J’accepte qu’après acceptation de ma candidature, mon nom, mes coordonnées et ma région d’activité soient publiés dans la liste des accordeurs sur alaudis.eu. Je peux retirer ce consentement à tout moment.",
      required: "* champs obligatoires", choose: "Choisir…",
      submit: "Envoyer la candidature", sending: "Envoi…", subject: "Candidature d’accordeur — ALAUDIS",
      doneEyebrow: "Merci", doneTitle: "Votre candidature a été envoyée",
      doneText: "Nous vous contacterons par téléphone ou par e-mail. Pour toute question, écrivez à",
      sentEyebrow: "Presque terminé", sentTitle: "Le message vous attend dans votre messagerie",
      sentText: "Nous avons ouvert un message prêt à l’envoi avec votre candidature — il suffit de l’envoyer. Si votre messagerie ne s’est pas ouverte, écrivez directement à",
      back: "Retour au formulaire",
      error: "La candidature n’a pas pu être envoyée. Réessayez dans un instant ou écrivez directement à",
    },
  },
  ES: {
    hero: {
      eyebrow: "La red de afinadores ALAUDIS",
      title: "Afinadores",
      text: "Un piano de cola suena tan bien como esté afinado. Por eso estamos creando una red de afinadores de confianza: profesionales a los que podemos recomendar a los propietarios de un ALAUDIS en cada región.",
      find: "Buscar un afinador", join: "Soy afinador",
      imageAlt: "Un afinador de pianos: la red de afinadores ALAUDIS",
    },
    listEyebrow: "Para propietarios de un instrumento", listTitle: "Encuentre un afinador en su región",
    listText: "Elija una región de Polonia para ver los afinadores con los que trabajamos. Revisamos personalmente cada solicitud antes de incluirla en la lista.",
    all: "Todas las regiones", abroad: "Fuera de Polonia",
    tunerWords: ["afinador", "afinadores", "afinadores"],
    wanted: "Buscamos afinador",
    emptyTitle: "La red está naciendo",
    emptyText: "Los primeros afinadores aparecerán aquí en breve. ¿Busca un profesional ahora mismo? Escríbanos: le ayudaremos.",
    regionEmptyTitle: "Todavía no tenemos afinador en esta región",
    regionEmptyText: "Escríbanos: le ayudaremos a encontrar un profesional. ¿Es usted afinador de esta región? Sea el primero de la lista.",
    askUs: "Escríbanos", applyHere: "Solicitar como afinador",
    call: "Llamar", write: "Correo", website: "Sitio web", album: "Ver álbum", direct: "Llamar directamente",
    services: { tuning: "Afinación", regulation: "Regulación del mecanismo", voicing: "Armonización", repairs: "Reparaciones", concert: "Servicio de conciertos" },
    whyEyebrow: "Para afinadores", whyTitle: "Por qué unirse",
    why: [
      { title: "Clientes de su región", text: "Los propietarios de pianos nos preguntan por un afinador de confianza en su zona. Queremos poder recomendarle a usted." },
      { title: "Contacto directo con la manufactura", text: "Conoce a quienes construyeron el instrumento. Para la regulación, la armonización y las piezas, tiene a quién llamar." },
      { title: "Su nombre junto a una marca polaca", text: "La inscripción en la lista de afinadores ALAUDIS es gratuita y visible en las seis versiones lingüísticas del sitio." },
    ],
    stepsEyebrow: "Cómo funciona", stepsTitle: "De la solicitud a la lista",
    steps: [
      { title: "Solicitud", text: "Rellene el formulario: nombre, teléfono, correo electrónico y la región en la que trabaja." },
      { title: "Conversación", text: "Le llamaremos para conocernos y hablar de su experiencia." },
      { title: "Inscripción", text: "Una vez aceptada la solicitud, le añadimos a la lista de afinadores de su región." },
    ],
    formEyebrow: "Formulario de solicitud", formTitle: "Únase a la red de afinadores",
    formText: "Envíe su solicitud y nos pondremos en contacto con usted. Una solicitud aún no es una inscripción: añadimos a los afinadores tras una conversación.",
    facts: [{ label: "Inscripción", value: "gratuita" }, { label: "Decisión", value: "tras una conversación" }],
    form: {
      name: "Nombre y apellidos", phone: "Teléfono", email: "Correo electrónico", region: "Región",
      city: "Localidad", cityPlaceholder: "P. ej., Kalisz", country: "País",
      experience: "Años de experiencia", servicesLabel: "Servicios", website: "Sitio web",
      message: "Unas palabras sobre usted", messagePlaceholder: "P. ej., formación, marcas con las que trabaja, radio de desplazamiento…",
      consentContact: "Acepto que ALAUDIS / SAP Renovation se ponga en contacto conmigo en relación con mi solicitud.",
      consentPublish: "Acepto que, una vez aceptada mi solicitud, mi nombre, mis datos de contacto y mi región de trabajo se publiquen en la lista de afinadores de alaudis.eu. Puedo retirar este consentimiento en cualquier momento.",
      required: "* campos obligatorios", choose: "Elegir…",
      submit: "Enviar solicitud", sending: "Enviando…", subject: "Solicitud de afinador — ALAUDIS",
      doneEyebrow: "Gracias", doneTitle: "Su solicitud ha sido enviada",
      doneText: "Nos pondremos en contacto con usted por teléfono o por correo electrónico. Si tiene alguna pregunta, escriba a",
      sentEyebrow: "Casi listo", sentTitle: "El mensaje le espera en su programa de correo",
      sentText: "Hemos abierto un mensaje ya preparado con su solicitud: solo tiene que enviarlo. Si su programa de correo no se ha abierto, escriba directamente a",
      back: "Volver al formulario",
      error: "No se ha podido enviar la solicitud. Inténtelo de nuevo en un momento o escriba directamente a",
    },
  },
  IT: {
    hero: {
      eyebrow: "La rete di accordatori ALAUDIS",
      title: "Accordatori",
      text: "Un pianoforte a coda suona bene quanto è accordato. Per questo stiamo creando una rete di accordatori di fiducia: professionisti che possiamo consigliare ai proprietari di un ALAUDIS in ogni regione.",
      find: "Trova un accordatore", join: "Sono un accordatore",
      imageAlt: "Un accordatore di pianoforti: la rete di accordatori ALAUDIS",
    },
    listEyebrow: "Per i proprietari di uno strumento", listTitle: "Trova un accordatore nella tua regione",
    listText: "Scegli una regione della Polonia per vedere gli accordatori con cui collaboriamo. Verifichiamo di persona ogni candidatura prima di inserirla nell’elenco.",
    all: "Tutte le regioni", abroad: "Fuori dalla Polonia",
    tunerWords: ["accordatore", "accordatori", "accordatori"],
    wanted: "Cerchiamo un accordatore",
    emptyTitle: "La rete sta nascendo",
    emptyText: "I primi accordatori compariranno qui a breve. Cerchi un professionista già adesso? Scrivici: ti aiuteremo.",
    regionEmptyTitle: "In questa regione non abbiamo ancora un accordatore",
    regionEmptyText: "Scrivici: ti aiuteremo a trovare un professionista. Sei un accordatore di questa regione? Sii il primo dell’elenco.",
    askUs: "Scrivici", applyHere: "Candidati come accordatore",
    call: "Chiama", write: "E-mail", website: "Sito web", album: "Sfoglia l’album", direct: "Chiama direttamente",
    services: { tuning: "Accordatura", regulation: "Regolazione della meccanica", voicing: "Intonazione", repairs: "Riparazioni", concert: "Servizio concerti" },
    whyEyebrow: "Per gli accordatori", whyTitle: "Perché unirsi",
    why: [
      { title: "Clienti della tua regione", text: "I proprietari di pianoforti ci chiedono un accordatore affidabile nella loro zona. Vorremmo poter indicare proprio te." },
      { title: "Un contatto diretto con la manifattura", text: "Conosci chi ha costruito lo strumento. Per regolazione, intonazione e ricambi sai chi chiamare." },
      { title: "Il tuo nome accanto a un marchio polacco", text: "L’iscrizione all’elenco degli accordatori ALAUDIS è gratuita e visibile in tutte le sei versioni linguistiche del sito." },
    ],
    stepsEyebrow: "Come funziona", stepsTitle: "Dalla candidatura all’elenco",
    steps: [
      { title: "Candidatura", text: "Compila il modulo: nome, telefono, e-mail e la regione in cui lavori." },
      { title: "Colloquio", text: "Ti richiamiamo per conoscerci e parlare della tua esperienza." },
      { title: "Iscrizione", text: "Dopo l’accettazione ti aggiungiamo all’elenco degli accordatori della tua regione." },
    ],
    formEyebrow: "Modulo di candidatura", formTitle: "Entra nella rete di accordatori",
    formText: "Invia la tua candidatura: ti ricontatteremo. Una candidatura non è ancora un’iscrizione: aggiungiamo gli accordatori dopo un colloquio.",
    facts: [{ label: "Iscrizione", value: "gratuita" }, { label: "Decisione", value: "dopo un colloquio" }],
    form: {
      name: "Nome e cognome", phone: "Telefono", email: "E-mail", region: "Regione",
      city: "Località", cityPlaceholder: "Ad es. Kalisz", country: "Paese",
      experience: "Anni di esperienza", servicesLabel: "Servizi", website: "Sito web",
      message: "Qualche parola su di te", messagePlaceholder: "Ad es. formazione, marchi con cui lavori, raggio di spostamento…",
      consentContact: "Acconsento a essere contattato da ALAUDIS / SAP Renovation in merito alla mia candidatura.",
      consentPublish: "Acconsento a che, dopo l’accettazione della candidatura, il mio nome, i miei recapiti e la mia zona di attività siano pubblicati nell’elenco degli accordatori su alaudis.eu. Posso revocare il consenso in qualsiasi momento.",
      required: "* campi obbligatori", choose: "Scegli…",
      submit: "Invia la candidatura", sending: "Invio…", subject: "Candidatura accordatore — ALAUDIS",
      doneEyebrow: "Grazie", doneTitle: "La candidatura è stata inviata",
      doneText: "Ti contatteremo per telefono o via e-mail. Per qualsiasi domanda scrivi a",
      sentEyebrow: "Quasi fatto", sentTitle: "Il messaggio ti aspetta nel programma di posta",
      sentText: "Abbiamo aperto un messaggio già pronto con la tua candidatura: basta inviarlo. Se il programma di posta non si è aperto, scrivi direttamente a",
      back: "Torna al modulo",
      error: "Non è stato possibile inviare la candidatura. Riprova tra poco oppure scrivi direttamente a",
    },
  },
};
