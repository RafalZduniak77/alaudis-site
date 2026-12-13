// ==========================================================
// POLITYKA PRYWATNOŚCI — TEKSTY (PL / EN / DE / FR / ES / IT)
// ==========================================================
// Tu zmieniasz treść polityki. Każdy język ma te same punkty.
// Po zmianie treści popraw też datę w polu „updated”.
//
// Co opisuje polityka (stan strony na dzień wersji):
// - formularz zwiedzania wysyła e-mail ze strony (bez zapisu na serwerze),
//   konfigurator wysyła konfigurację tak samo (awaryjnie: e-mail w programie odwiedzającego),
// - formularz stroicieli działa tak samo; zaakceptowani stroiciele są publikowani na liście (panel Sanity),
// - formularz prezentacji w Kaliszu wysyła prośbę przez SMTP,
// - statystyki i informacja o źródle zapytania włączają się dopiero po zgodzie,
// - podgląd 360 ładuje się z serwisu Sirv, galeria z Sanity.
// ==========================================================

export type PrivacyLocale = "pl" | "en" | "de" | "fr" | "es" | "it";

export const PRIVACY_EMAIL = "rafal.zduniak@alaudis.eu";
export const PRIVACY_PHONE = "+48 62 501 30 30";

type Section = { title: string; paragraphs: string[] };

export const privacyCopy: Record<PrivacyLocale, {
  eyebrow: string; title: string; lead: string; sections: Section[];
  updated: string; cookieSettings: string; questionsTitle: string; questionsText: string; contact: string;
}> = {
  pl: {
    eyebrow: "ALAUDIS",
    title: "Polityka prywatności",
    lead: "Jak przetwarzamy dane osobowe osób odwiedzających stronę alaudis.eu i kontaktujących się z nami.",
    sections: [
      {
        title: "1. Administrator danych",
        paragraphs: [
          "Administratorem danych osobowych jest SAP Renovation Sp. z o.o., ul. Obozowa 18, 62-800 Kalisz, Polska, wpisana do Krajowego Rejestru Sądowego pod numerem 0000125505, NIP 6181893417 — właściciel marki ALAUDIS.",
          `Kontakt w sprawach danych osobowych: ${PRIVACY_EMAIL}, tel. ${PRIVACY_PHONE}.`,
        ],
      },
      {
        title: "2. Jakie dane przetwarzamy",
        paragraphs: [
          "Przetwarzamy dane, które sam nam podajesz, kontaktując się z nami e-mailem, telefonicznie, SMS-em lub przez WhatsApp, zgłaszając się na zwiedzanie manufaktury albo wysyłając konfigurację fortepianu: imię i nazwisko, adres e-mail, numer telefonu, liczbę osób i proponowane terminy wizyty, wybraną konfigurację instrumentu oraz treść wiadomości.",
          "Formularz zgłoszenia na zwiedzanie wysyła Twoje dane bezpośrednio na naszą skrzynkę e-mail po kliknięciu „Wyślij zgłoszenie” — strona przekazuje je dalej i nie zapisuje ich na serwerze. Tak samo działa okno „Wyślij konfigurację” w konfiguratorze: po kliknięciu „Wyślij” Twoje dane kontaktowe i wybrana konfiguracja trafiają bezpośrednio na naszą skrzynkę e-mail, bez zapisu na serwerze. Tylko gdy wysyłka ze strony jest chwilowo niedostępna, strona przygotowuje gotową wiadomość w Twoim programie pocztowym — wtedy dane trafiają do nas dopiero, gdy sam ją wyślesz.",
          "Prośbę o prywatną prezentację fortepianu w Kaliszu strona wysyła na naszą skrzynkę przez serwer pocztowy (SMTP). Otrzymujemy imię i nazwisko, adres e-mail, język strony, potwierdzenie zgody na kontakt oraz, jeśli je podasz, telefon, model i preferowany termin. Wszystkie formularze działają również bez zgody na statystyki.",
          "Podanie danych jest dobrowolne, ale bez nich nie możemy odpowiedzieć na zapytanie, umówić wizyty ani przygotować wyceny.",
          "Stroiciele zgłaszający się przez formularz na podstronie „Stroiciele” podają imię i nazwisko, numer telefonu, adres e-mail, województwo lub kraj i miejscowość oraz — dobrowolnie — lata doświadczenia, zakres usług, adres strony internetowej i kilka słów o sobie. Zgłoszenie trafia bezpośrednio na naszą skrzynkę e-mail, bez zapisu na serwerze. Po akceptacji zgłoszenia, na podstawie zgody stroiciela (art. 6 ust. 1 lit. a RODO), publikujemy na liście stroicieli jego imię i nazwisko, dane kontaktowe, rejon działania i zakres usług; lista jest przechowywana w serwisie Sanity, z którego korzysta także galeria. Zgodę można wycofać w każdej chwili — wtedy usuwamy wpis z listy.",
        ],
      },
      {
        title: "3. Cele i podstawy prawne",
        paragraphs: [
          "Dane wykorzystujemy, aby odpowiedzieć na zapytanie, umówić wizytę w atelier lub zwiedzanie manufaktury, przygotować wycenę i — jeśli dojdzie do współpracy — zawrzeć i wykonać umowę (art. 6 ust. 1 lit. b RODO).",
          "Po zakończeniu sprawy przechowujemy korespondencję w celu ustalenia, dochodzenia lub obrony roszczeń, co jest naszym prawnie uzasadnionym interesem (art. 6 ust. 1 lit. f RODO). Dane z faktur przetwarzamy, ponieważ wymagają tego przepisy podatkowe i rachunkowe (art. 6 ust. 1 lit. c RODO).",
          "Nie wysyłamy informacji handlowych bez Twojej zgody i nie podejmujemy wobec Ciebie decyzji w sposób zautomatyzowany.",
        ],
      },
      {
        title: "4. Komu przekazujemy dane",
        paragraphs: [
          "Dane powierzamy wyłącznie podmiotom, które pomagają nam prowadzić stronę i obsługiwać zapytania: dostawcy hostingu strony, dostawcom poczty elektronicznej, a przy realizacji zamówienia także firmom transportowym, ubezpieczycielowi i biuru rachunkowemu. Jeśli wybierzesz kontakt przez WhatsApp, wiadomość obsługuje dostawca tej usługi. Nie sprzedajemy danych.",
          "Część dostawców usług technicznych ma siedzibę poza Europejskim Obszarem Gospodarczym, w szczególności w Stanach Zjednoczonych. W takich przypadkach dane są przekazywane na podstawie standardowych klauzul umownych zatwierdzonych przez Komisję Europejską lub decyzji stwierdzającej odpowiedni stopień ochrony.",
        ],
      },
      {
        title: "5. Jak długo przechowujemy dane",
        paragraphs: [
          "Dane z zapytań przechowujemy przez czas prowadzenia korespondencji, a następnie do upływu terminu przedawnienia ewentualnych roszczeń. Dane związane z umową i fakturami przechowujemy przez okres wymagany przepisami prawa.",
        ],
      },
      {
        title: "6. Twoje prawa",
        paragraphs: [
          `Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania i przeniesienia, a także prawo wniesienia sprzeciwu wobec przetwarzania opartego na naszym prawnie uzasadnionym interesie. Aby skorzystać z tych praw, napisz na adres ${PRIVACY_EMAIL}.`,
          "Masz również prawo wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).",
        ],
      },
      {
        title: "7. Pliki cookies, pamięć przeglądarki i statystyki",
        paragraphs: [
          "W przeglądarce zapisujemy Twój wybór dotyczący prywatności i konfigurację fortepianu, jeśli ją zapiszesz. Nie używamy plików cookies do reklam ani do śledzenia między witrynami.",
          "Zgoda na statystyki jest dobrowolna. Po kliknięciu „Akceptuję” włączamy anonimowe statystyki odwiedzin, kliknięć i szybkości strony (Vercel Analytics i Speed Insights). Osobno liczymy kliknięcia przycisków kontaktu i wiadomości z formularzy przyjęte przez serwer pocztowy. Do analityki nie przekazujemy danych kontaktowych ani treści wpisanych w formularzu.",
          "Za Twoją zgodą w pamięci bieżącej karty przeglądarki (sessionStorage) zapisujemy na czas sesji ogólne źródło wizyty i kategorię strony wejścia. Jeśli link zawiera rozpoznane oznaczenia kampanii i miejsca publikacji, np. postu lub relacji, zapisujemy również te oznaczenia. Dołączamy te informacje do wiadomości wysyłanej z formularza, żeby wiedzieć, skąd trafiło do nas zapytanie. Swój wybór możesz zmienić w każdej chwili w „Ustawieniach cookies” na dole strony.",
          "Serwer, na którym działa strona, zapisuje standardowe dane techniczne każdej wizyty (m.in. adres IP, datę i rodzaj przeglądarki) wyłącznie w celu zapewnienia bezpieczeństwa i poprawnego działania strony.",
        ],
      },
      {
        title: "8. Treści z serwisów zewnętrznych",
        paragraphs: [
          "Podgląd fortepianu 360° na podstronie „Odkryj modele” ładuje się z serwisu Sirv, a zdjęcia i filmy w galerii — z serwisu Sanity. Aby je wyświetlić, Twoja przeglądarka łączy się z serwerami tych dostawców i przekazuje im dane techniczne, takie jak adres IP.",
          "Zdjęcie lub film własnego wnętrza, które wgrywasz w podglądzie 3D, pozostają wyłącznie w Twojej przeglądarce — nie są wysyłane na nasz serwer.",
        ],
      },
      {
        title: "9. Zdjęcia i filmy z wydarzeń",
        paragraphs: [
          `W galerii publikujemy fotorelacje i nagrania z koncertów oraz wydarzeń z udziałem ALAUDIS. Jeśli jesteś na nich widoczny i nie chcesz, aby dany materiał był dostępny na stronie, napisz na adres ${PRIVACY_EMAIL} — usuniemy go.`,
        ],
      },
      {
        title: "10. Zmiany polityki",
        paragraphs: [
          "Politykę prywatności możemy aktualizować, gdy zmieni się sposób działania strony lub przepisy. Aktualna wersja jest zawsze dostępna na tej stronie.",
        ],
      },
    ],
    updated: "Wersja z dnia 13 grudnia 2026 r.",
    cookieSettings: "Ustawienia cookies",
    questionsTitle: "Masz pytania?",
    questionsText: "Napisz do nas — chętnie wyjaśnimy, jak dbamy o Twoje dane.",
    contact: "Kontakt",
  },
  en: {
    eyebrow: "ALAUDIS",
    title: "Privacy Policy",
    lead: "How we process the personal data of people who visit alaudis.eu and contact us.",
    sections: [
      {
        title: "1. Data controller",
        paragraphs: [
          "The controller of your personal data is SAP Renovation Sp. z o.o., ul. Obozowa 18, 62-800 Kalisz, Poland, entered in the National Court Register (KRS) under number 0000125505, tax identification number (NIP) 6181893417 — the owner of the ALAUDIS brand.",
          `Contact for personal data matters: ${PRIVACY_EMAIL}, tel. ${PRIVACY_PHONE}.`,
        ],
      },
      {
        title: "2. What data we process",
        paragraphs: [
          "We process the data you give us yourself when you contact us by e-mail, telephone, text message or WhatsApp, apply for a factory tour or send us a piano configuration: your name, e-mail address, telephone number, the number of visitors and proposed dates, the chosen configuration of the instrument and the content of your message.",
          "The tour application form sends your data directly to our e-mail inbox when you click “Send request” — the website passes it on and does not store it on the server. The “Send configuration” window in the configurator works the same way: when you click “Send”, your contact details and the chosen configuration go directly to our e-mail inbox and are not stored on the server. Only if sending from the website is temporarily unavailable does the site prepare a ready message in your own e-mail program — in that case the data reaches us only when you send it yourself.",
          "When you request a private piano presentation in Kalisz, the website sends your request to our inbox via a mail server (SMTP). We receive your name, email address, site language and confirmation that we may contact you. You can also provide your phone number, preferred model and date. All forms work without consent to analytics.",
          "Providing data is voluntary, but without it we cannot answer your enquiry, arrange a visit or prepare a quotation.",
          "Piano tuners who apply through the form on the “Piano tuners” page give their name, telephone number, e-mail address, region or country and town and — optionally — their years of experience, services, website address and a few words about themselves. The application goes directly to our e-mail inbox and is not stored on the server. Once an application is accepted, on the basis of the tuner’s consent (Article 6(1)(a) GDPR), we publish their name, contact details, working region and services in the list of tuners; the list is stored with Sanity, the service also used by the gallery. Consent can be withdrawn at any time — we then remove the entry from the list.",
        ],
      },
      {
        title: "3. Purposes and legal bases",
        paragraphs: [
          "We use the data to answer your enquiry, arrange a visit to the atelier or a factory tour, prepare a quotation and — if we work together — conclude and perform a contract (Article 6(1)(b) GDPR).",
          "Once a matter is closed, we keep the correspondence in order to establish, pursue or defend claims, which is our legitimate interest (Article 6(1)(f) GDPR). We process invoice data because tax and accounting law requires it (Article 6(1)(c) GDPR).",
          "We do not send commercial information without your consent and we do not make automated decisions about you.",
        ],
      },
      {
        title: "4. Who receives the data",
        paragraphs: [
          "We entrust data only to parties that help us run the website and handle enquiries: the website hosting provider and e-mail providers and, when an order is carried out, also transport companies, the insurer and the accounting office. If you choose to contact us through WhatsApp, the message is handled by the provider of that service. We do not sell data.",
          "Some technical service providers are based outside the European Economic Area, in particular in the United States. In such cases data is transferred on the basis of standard contractual clauses approved by the European Commission or an adequacy decision.",
        ],
      },
      {
        title: "5. How long we keep the data",
        paragraphs: [
          "We keep enquiry data for as long as the correspondence lasts and then until any possible claims become time-barred. Data connected with a contract and invoices is kept for the period required by law.",
        ],
      },
      {
        title: "6. Your rights",
        paragraphs: [
          `You have the right to access your data, to have it rectified or erased, to restrict its processing and to data portability, as well as the right to object to processing based on our legitimate interest. To exercise these rights, write to ${PRIVACY_EMAIL}.`,
          "You also have the right to lodge a complaint with the President of the Personal Data Protection Office in Poland (ul. Stawki 2, 00-193 Warsaw).",
        ],
      },
      {
        title: "7. Cookies, browser storage and statistics",
        paragraphs: [
          "Your browser stores your privacy choice and any piano configuration you choose to save. We do not use cookies for advertising or cross-site tracking.",
          "Analytics are optional. When you select “Accept”, we enable anonymous statistics on visits, clicks and site speed (Vercel Analytics and Speed Insights). We count clicks on contact buttons separately from form messages accepted by the mail server. We do not send contact details or text you enter in forms to analytics services.",
          "With your consent, we use sessionStorage in this tab for the duration of the session to store the general source of your visit and the category of the first page you visited. We also store recognised campaign and placement labels, such as a post or story, if present in the link. We include these details in the email sent from the form to understand where enquiries come from. You can change your choice at any time under “Cookie settings” at the bottom of the page.",
          "The server on which the website runs records standard technical data for each visit (including the IP address, date and browser type) solely to keep the site secure and working correctly.",
        ],
      },
      {
        title: "8. Content from external services",
        paragraphs: [
          "The 360° piano viewer on the “Discover the models” page is loaded from the Sirv service, and the photographs and films in the gallery from the Sanity service. To display them, your browser connects to these providers’ servers and passes technical data to them, such as your IP address.",
          "A photograph or film of your own interior that you upload in the 3D viewer stays in your browser only — it is not sent to our server.",
        ],
      },
      {
        title: "9. Photographs and films from events",
        paragraphs: [
          `In the gallery we publish photographs and recordings from concerts and events involving ALAUDIS. If you appear in them and do not want a given item to be available on the website, write to ${PRIVACY_EMAIL} and we will remove it.`,
        ],
      },
      {
        title: "10. Changes to this policy",
        paragraphs: [
          "We may update this privacy policy when the way the website works or the law changes. The current version is always available on this page.",
        ],
      },
    ],
    updated: "Version dated 13 December 2026.",
    cookieSettings: "Cookie settings",
    questionsTitle: "Any questions?",
    questionsText: "Write to us — we will gladly explain how we look after your data.",
    contact: "Contact",
  },
  de: {
    eyebrow: "ALAUDIS",
    title: "Datenschutzerklärung",
    lead: "Wie wir personenbezogene Daten der Besucher von alaudis.eu und der Personen verarbeiten, die mit uns Kontakt aufnehmen.",
    sections: [
      {
        title: "1. Verantwortlicher",
        paragraphs: [
          "Verantwortlicher für die Verarbeitung personenbezogener Daten ist die SAP Renovation Sp. z o.o., ul. Obozowa 18, 62-800 Kalisz, Polen, eingetragen im polnischen Landesgerichtsregister (KRS) unter der Nummer 0000125505, Steuernummer (NIP) 6181893417 — Inhaberin der Marke ALAUDIS.",
          `Kontakt in Datenschutzfragen: ${PRIVACY_EMAIL}, Tel. ${PRIVACY_PHONE}.`,
        ],
      },
      {
        title: "2. Welche Daten wir verarbeiten",
        paragraphs: [
          "Wir verarbeiten die Daten, die Sie uns selbst mitteilen, wenn Sie uns per E-Mail, Telefon, SMS oder WhatsApp kontaktieren, sich für eine Manufakturführung anmelden oder uns eine Flügelkonfiguration senden: Vor- und Nachname, E-Mail-Adresse, Telefonnummer, Personenzahl und Terminvorschläge, die gewählte Konfiguration des Instruments sowie den Inhalt Ihrer Nachricht.",
          "Das Formular zur Anmeldung für die Führung sendet Ihre Daten nach dem Klick auf „Anfrage senden“ direkt an unser E-Mail-Postfach — die Website leitet sie weiter und speichert sie nicht auf dem Server. Genauso funktioniert das Fenster „Konfiguration senden“ im Konfigurator: Nach dem Klick auf „Senden“ gehen Ihre Kontaktdaten und die gewählte Konfiguration direkt an unser E-Mail-Postfach und werden nicht auf dem Server gespeichert. Nur wenn der Versand über die Website vorübergehend nicht verfügbar ist, bereitet die Website eine fertige Nachricht in Ihrem eigenen E-Mail-Programm vor — dann erreichen uns die Daten erst, wenn Sie die Nachricht selbst absenden.",
          "Wenn Sie eine private Präsentation eines Flügels in Kalisz anfragen, sendet die Website die Anfrage über einen Mailserver (SMTP) an unser Postfach. Wir erhalten Ihren Namen, Ihre E-Mail-Adresse, die Sprache der Website und Ihre Zustimmung zur Kontaktaufnahme. Optional können Sie Telefonnummer, Modell und Wunschtermin angeben. Alle Formulare funktionieren auch ohne Einwilligung in die Statistik.",
          "Die Angabe der Daten ist freiwillig; ohne sie können wir jedoch Ihre Anfrage nicht beantworten, keinen Besuch vereinbaren und kein Angebot erstellen.",
          "Klavierstimmer, die sich über das Formular auf der Seite „Klavierstimmer“ bewerben, geben Vor- und Nachnamen, Telefonnummer, E-Mail-Adresse, Region oder Land und Ort sowie — freiwillig — ihre Berufserfahrung in Jahren, ihre Leistungen, die Adresse ihrer Website und ein paar Worte über sich an. Die Bewerbung geht direkt an unser E-Mail-Postfach und wird nicht auf dem Server gespeichert. Nach der Aufnahme veröffentlichen wir auf Grundlage der Einwilligung des Stimmers (Art. 6 Abs. 1 lit. a DSGVO) seinen Namen, seine Kontaktdaten, seine Region und seine Leistungen in der Liste der Stimmer; die Liste wird beim Dienst Sanity gespeichert, den auch die Galerie nutzt. Die Einwilligung kann jederzeit widerrufen werden — wir entfernen den Eintrag dann aus der Liste.",
        ],
      },
      {
        title: "3. Zwecke und Rechtsgrundlagen",
        paragraphs: [
          "Wir nutzen die Daten, um Ihre Anfrage zu beantworten, einen Besuch im Atelier oder eine Manufakturführung zu vereinbaren, ein Angebot zu erstellen und — falls es zur Zusammenarbeit kommt — einen Vertrag zu schließen und zu erfüllen (Art. 6 Abs. 1 lit. b DSGVO).",
          "Nach Abschluss des Vorgangs bewahren wir die Korrespondenz auf, um Ansprüche feststellen, geltend machen oder abwehren zu können; dies ist unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO). Rechnungsdaten verarbeiten wir, weil steuer- und handelsrechtliche Vorschriften dies verlangen (Art. 6 Abs. 1 lit. c DSGVO).",
          "Wir versenden keine Werbung ohne Ihre Einwilligung und treffen keine automatisierten Entscheidungen über Sie.",
        ],
      },
      {
        title: "4. Empfänger der Daten",
        paragraphs: [
          "Wir geben Daten ausschließlich an Stellen weiter, die uns beim Betrieb der Website und bei der Bearbeitung von Anfragen unterstützen: den Hosting-Anbieter der Website und E-Mail-Anbieter sowie, bei der Ausführung eines Auftrags, auch Transportunternehmen, den Versicherer und das Buchhaltungsbüro. Wenn Sie uns über WhatsApp kontaktieren, wird die Nachricht vom Anbieter dieses Dienstes übermittelt. Wir verkaufen keine Daten.",
          "Einige technische Dienstleister haben ihren Sitz außerhalb des Europäischen Wirtschaftsraums, insbesondere in den Vereinigten Staaten. In diesen Fällen erfolgt die Übermittlung auf Grundlage der von der Europäischen Kommission genehmigten Standardvertragsklauseln oder eines Angemessenheitsbeschlusses.",
        ],
      },
      {
        title: "5. Speicherdauer",
        paragraphs: [
          "Daten aus Anfragen speichern wir für die Dauer der Korrespondenz und anschließend bis zum Ablauf der Verjährungsfrist möglicher Ansprüche. Vertrags- und Rechnungsdaten speichern wir für den gesetzlich vorgeschriebenen Zeitraum.",
        ],
      },
      {
        title: "6. Ihre Rechte",
        paragraphs: [
          `Sie haben das Recht auf Auskunft über Ihre Daten, auf Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie das Recht, der Verarbeitung auf Grundlage unseres berechtigten Interesses zu widersprechen. Um diese Rechte auszuüben, schreiben Sie an ${PRIVACY_EMAIL}.`,
          "Sie haben außerdem das Recht, Beschwerde beim Präsidenten des polnischen Amtes für den Schutz personenbezogener Daten (ul. Stawki 2, 00-193 Warschau) einzulegen.",
        ],
      },
      {
        title: "7. Cookies, Browserspeicher und Statistik",
        paragraphs: [
          "Im Browser speichern wir Ihre Datenschutzeinstellungen und die von Ihnen gespeicherte Flügelkonfiguration. Wir verwenden keine Cookies für Werbung oder zur Verfolgung über mehrere Websites hinweg.",
          "Die Einwilligung in die Statistik ist freiwillig. Wenn Sie „Akzeptieren“ wählen, aktivieren wir anonyme Statistiken zu Besuchen, Klicks und Ladezeiten (Vercel Analytics und Speed Insights). Wir zählen Klicks auf Kontaktbuttons und vom Mailserver angenommene Formularnachrichten getrennt. Ihre Kontaktdaten und Texteingaben übermitteln wir nicht an die Analysedienste.",
          "Mit Ihrer Einwilligung speichern wir für die Dauer der Sitzung in diesem Tab (sessionStorage) den Herkunftskanal und die Kategorie der zuerst besuchten Seite. Wir speichern auch erkannte Angaben im Link zur Kampagne und zur Platzierung, etwa in einem Beitrag oder einer Story. Wir fügen diese Angaben der E-Mail aus dem Formular bei, um die Herkunft der Anfrage zu verstehen. Unter „Cookie-Einstellungen“ am Seitenende können Sie Ihre Wahl jederzeit ändern.",
          "Der Server, auf dem die Website läuft, speichert bei jedem Besuch übliche technische Daten (unter anderem IP-Adresse, Datum und Browsertyp), ausschließlich um die Sicherheit und den ordnungsgemäßen Betrieb der Website zu gewährleisten.",
        ],
      },
      {
        title: "8. Inhalte externer Dienste",
        paragraphs: [
          "Die 360°-Ansicht des Flügels auf der Seite „Modelle entdecken“ wird vom Dienst Sirv geladen, Fotos und Filme der Galerie vom Dienst Sanity. Um sie anzuzeigen, verbindet sich Ihr Browser mit den Servern dieser Anbieter und übermittelt ihnen technische Daten wie Ihre IP-Adresse.",
          "Ein Foto oder Film Ihres eigenen Raums, den Sie in der 3D-Ansicht hochladen, bleibt ausschließlich in Ihrem Browser — er wird nicht an unseren Server gesendet.",
        ],
      },
      {
        title: "9. Fotos und Filme von Veranstaltungen",
        paragraphs: [
          `In der Galerie veröffentlichen wir Fotos und Aufnahmen von Konzerten und Veranstaltungen mit ALAUDIS. Wenn Sie darauf zu sehen sind und nicht möchten, dass ein bestimmter Beitrag auf der Website verfügbar ist, schreiben Sie an ${PRIVACY_EMAIL} — wir entfernen ihn.`,
        ],
      },
      {
        title: "10. Änderungen dieser Erklärung",
        paragraphs: [
          "Wir können diese Datenschutzerklärung aktualisieren, wenn sich die Funktionsweise der Website oder die Rechtslage ändert. Die aktuelle Fassung ist stets auf dieser Seite abrufbar.",
        ],
      },
    ],
    updated: "Fassung vom 13. Dezember 2026.",
    cookieSettings: "Cookie-Einstellungen",
    questionsTitle: "Haben Sie Fragen?",
    questionsText: "Schreiben Sie uns — wir erklären gern, wie wir mit Ihren Daten umgehen.",
    contact: "Kontakt",
  },
  fr: {
    eyebrow: "ALAUDIS",
    title: "Politique de confidentialité",
    lead: "Comment nous traitons les données personnelles des personnes qui visitent alaudis.eu et qui nous contactent.",
    sections: [
      {
        title: "1. Responsable du traitement",
        paragraphs: [
          "Le responsable du traitement des données personnelles est SAP Renovation Sp. z o.o., ul. Obozowa 18, 62-800 Kalisz, Pologne, inscrite au Registre judiciaire national polonais (KRS) sous le numéro 0000125505, numéro d’identification fiscale (NIP) 6181893417 — propriétaire de la marque ALAUDIS.",
          `Contact pour les questions relatives aux données personnelles : ${PRIVACY_EMAIL}, tél. ${PRIVACY_PHONE}.`,
        ],
      },
      {
        title: "2. Quelles données nous traitons",
        paragraphs: [
          "Nous traitons les données que vous nous communiquez vous-même en nous contactant par e-mail, par téléphone, par SMS ou via WhatsApp, en vous inscrivant à une visite de la manufacture ou en nous envoyant une configuration de piano : nom et prénom, adresse e-mail, numéro de téléphone, nombre de personnes et dates proposées, configuration choisie de l’instrument et contenu de votre message.",
          "Le formulaire d’inscription à la visite envoie vos données directement à notre boîte e-mail lorsque vous cliquez sur « Envoyer la demande » — le site les transmet et ne les enregistre pas sur le serveur. La fenêtre « Envoyer la configuration » du configurateur fonctionne de la même manière : lorsque vous cliquez sur « Envoyer », vos coordonnées et la configuration choisie sont transmises directement à notre boîte e-mail, sans être enregistrées sur le serveur. C’est seulement lorsque l’envoi depuis le site est momentanément indisponible que le site prépare un message prêt à l’envoi dans votre propre logiciel de messagerie — les données ne nous parviennent alors que lorsque vous l’envoyez vous-même.",
          "Si vous demandez une présentation privée d’un piano à Kalisz, le site nous transmet votre demande par courrier électronique (SMTP). Nous recevons vos nom et prénom, votre adresse e-mail, la langue du site et votre accord pour être contacté. Vous pouvez aussi préciser votre numéro de téléphone, le modèle et la date souhaitée. Tous les formulaires fonctionnent sans consentement aux statistiques.",
          "La communication des données est facultative, mais sans elles nous ne pouvons ni répondre à votre demande, ni organiser une visite, ni établir un devis.",
          "Les accordeurs qui postulent via le formulaire de la page « Accordeurs » indiquent leur nom et prénom, leur numéro de téléphone, leur adresse e-mail, leur région ou leur pays et leur ville ainsi que — à titre facultatif — leurs années d’expérience, leurs prestations, l’adresse de leur site web et quelques mots sur eux. La candidature arrive directement dans notre boîte e-mail, sans être enregistrée sur le serveur. Après acceptation, sur la base du consentement de l’accordeur (article 6, paragraphe 1, point a) du RGPD), nous publions son nom, ses coordonnées, sa région d’activité et ses prestations dans la liste des accordeurs ; la liste est conservée par le service Sanity, également utilisé par la galerie. Le consentement peut être retiré à tout moment — nous supprimons alors l’inscription de la liste.",
        ],
      },
      {
        title: "3. Finalités et bases juridiques",
        paragraphs: [
          "Nous utilisons les données pour répondre à votre demande, organiser une visite de l’atelier ou de la manufacture, établir un devis et — en cas de collaboration — conclure et exécuter un contrat (article 6, paragraphe 1, point b) du RGPD).",
          "Une fois l’affaire close, nous conservons la correspondance afin de constater, d’exercer ou de défendre des droits, ce qui constitue notre intérêt légitime (article 6, paragraphe 1, point f) du RGPD). Nous traitons les données de facturation parce que la législation fiscale et comptable l’exige (article 6, paragraphe 1, point c) du RGPD).",
          "Nous n’envoyons aucune information commerciale sans votre consentement et ne prenons aucune décision automatisée à votre égard.",
        ],
      },
      {
        title: "4. À qui nous transmettons les données",
        paragraphs: [
          "Nous ne confions les données qu’aux entités qui nous aident à exploiter le site et à traiter les demandes : l’hébergeur du site et les fournisseurs de messagerie électronique ainsi que, lors de l’exécution d’une commande, les transporteurs, l’assureur et le cabinet comptable. Si vous choisissez de nous contacter via WhatsApp, le message est acheminé par le fournisseur de ce service. Nous ne vendons pas de données.",
          "Certains prestataires techniques sont établis en dehors de l’Espace économique européen, notamment aux États-Unis. Dans ce cas, les données sont transférées sur la base des clauses contractuelles types approuvées par la Commission européenne ou d’une décision d’adéquation.",
        ],
      },
      {
        title: "5. Durée de conservation",
        paragraphs: [
          "Nous conservons les données issues des demandes pendant la durée de la correspondance, puis jusqu’à l’expiration du délai de prescription d’éventuelles réclamations. Les données liées au contrat et aux factures sont conservées pendant la durée exigée par la loi.",
        ],
      },
      {
        title: "6. Vos droits",
        paragraphs: [
          `Vous disposez d’un droit d’accès à vos données, de rectification, d’effacement, de limitation du traitement et de portabilité, ainsi que du droit de vous opposer au traitement fondé sur notre intérêt légitime. Pour exercer ces droits, écrivez à ${PRIVACY_EMAIL}.`,
          "Vous avez également le droit d’introduire une réclamation auprès du Président de l’Office polonais de protection des données personnelles (ul. Stawki 2, 00-193 Varsovie).",
        ],
      },
      {
        title: "7. Cookies, stockage du navigateur et statistiques",
        paragraphs: [
          "Votre navigateur enregistre votre choix de confidentialité ainsi que la configuration du piano si vous décidez de la sauvegarder. Nous n’utilisons pas de cookies publicitaires ni de suivi entre sites.",
          "Votre consentement aux statistiques est facultatif. Si vous choisissez « J’accepte », nous activons les statistiques anonymes de visites, de clics et de rapidité du site (Vercel Analytics et Speed Insights). Nous comptons séparément les clics sur les boutons de contact et les messages des formulaires acceptés par le serveur de messagerie. Nous ne transmettons aux services d’analyse ni vos coordonnées ni les textes saisis dans les formulaires.",
          "Avec votre accord, nous enregistrons dans la mémoire de cet onglet (sessionStorage), pour la durée de la session, le canal d’origine de votre visite et la catégorie de la première page consultée. Nous enregistrons aussi les indications reconnues dans le lien sur la campagne et son emplacement, par exemple une publication ou une story. Ces informations sont jointes au courriel envoyé depuis le formulaire pour connaître l’origine de votre demande. Vous pouvez modifier votre choix à tout moment dans les « Paramètres des cookies » en bas de page.",
          "Le serveur qui héberge le site enregistre, à chaque visite, des données techniques standard (notamment l’adresse IP, la date et le type de navigateur), uniquement pour assurer la sécurité et le bon fonctionnement du site.",
        ],
      },
      {
        title: "8. Contenus de services externes",
        paragraphs: [
          "La vue à 360° du piano sur la page « Découvrir les modèles » est chargée depuis le service Sirv, et les photographies et films de la galerie depuis le service Sanity. Pour les afficher, votre navigateur se connecte aux serveurs de ces prestataires et leur transmet des données techniques telles que votre adresse IP.",
          "La photographie ou le film de votre propre intérieur que vous importez dans la vue 3D reste uniquement dans votre navigateur — il n’est pas envoyé à notre serveur.",
        ],
      },
      {
        title: "9. Photographies et films d’événements",
        paragraphs: [
          `Dans la galerie, nous publions des photographies et des enregistrements de concerts et d’événements avec ALAUDIS. Si vous y apparaissez et ne souhaitez pas qu’un contenu soit accessible sur le site, écrivez à ${PRIVACY_EMAIL} — nous le retirerons.`,
        ],
      },
      {
        title: "10. Modifications de la politique",
        paragraphs: [
          "Nous pouvons mettre à jour cette politique de confidentialité lorsque le fonctionnement du site ou la législation évolue. La version en vigueur est toujours disponible sur cette page.",
        ],
      },
    ],
    updated: "Version du 13 décembre 2026.",
    cookieSettings: "Paramètres des cookies",
    questionsTitle: "Des questions ?",
    questionsText: "Écrivez-nous — nous vous expliquerons volontiers comment nous protégeons vos données.",
    contact: "Contact",
  },
  es: {
    eyebrow: "ALAUDIS",
    title: "Política de privacidad",
    lead: "Cómo tratamos los datos personales de quienes visitan alaudis.eu y se ponen en contacto con nosotros.",
    sections: [
      {
        title: "1. Responsable del tratamiento",
        paragraphs: [
          "El responsable del tratamiento de los datos personales es SAP Renovation Sp. z o.o., ul. Obozowa 18, 62-800 Kalisz, Polonia, inscrita en el Registro Judicial Nacional polaco (KRS) con el número 0000125505, número de identificación fiscal (NIP) 6181893417, titular de la marca ALAUDIS.",
          `Contacto para cuestiones relativas a los datos personales: ${PRIVACY_EMAIL}, tel. ${PRIVACY_PHONE}.`,
        ],
      },
      {
        title: "2. Qué datos tratamos",
        paragraphs: [
          "Tratamos los datos que usted nos facilita directamente al ponerse en contacto con nosotros por correo electrónico, por teléfono, por SMS o por WhatsApp, al solicitar una visita a la manufactura o al enviarnos una configuración de piano: nombre y apellidos, dirección de correo electrónico, número de teléfono, número de personas y fechas propuestas para la visita, la configuración elegida del instrumento y el contenido de su mensaje.",
          "El formulario de solicitud de visita envía sus datos directamente a nuestro buzón de correo electrónico cuando hace clic en «Enviar solicitud»: el sitio web los transmite y no los guarda en el servidor. La ventana «Enviar la configuración» del configurador funciona del mismo modo: al hacer clic en «Enviar», sus datos de contacto y la configuración elegida llegan directamente a nuestro buzón de correo electrónico, sin guardarse en el servidor. Solo cuando el envío desde el sitio web no está disponible temporalmente, el sitio prepara un mensaje listo para enviar en su propio programa de correo: en ese caso, los datos solo nos llegan cuando es usted quien lo envía.",
          "Cuando solicita una presentación privada de un piano en Kalisz, el sitio nos envía la solicitud por correo electrónico (SMTP). Recibimos su nombre y apellidos, su dirección de correo electrónico, el idioma del sitio y su autorización para contactar con usted. También puede indicar su teléfono, el modelo y la fecha que prefiere. Todos los formularios funcionan sin consentimiento para las estadísticas.",
          "Facilitar los datos es voluntario, pero sin ellos no podemos responder a su consulta, concertar una visita ni preparar un presupuesto.",
          "Los afinadores que envían su solicitud mediante el formulario de la página «Afinadores» indican su nombre y apellidos, número de teléfono, dirección de correo electrónico, región o país y localidad y, de forma voluntaria, sus años de experiencia, sus servicios, la dirección de su sitio web y unas palabras sobre sí mismos. La solicitud llega directamente a nuestro buzón de correo electrónico, sin guardarse en el servidor. Una vez aceptada, sobre la base del consentimiento del afinador (artículo 6, apartado 1, letra a) del RGPD), publicamos su nombre, sus datos de contacto, su región de trabajo y sus servicios en la lista de afinadores; la lista se conserva en el servicio Sanity, que también utiliza la galería. El consentimiento puede retirarse en cualquier momento; en ese caso eliminamos la inscripción de la lista.",
        ],
      },
      {
        title: "3. Fines y bases jurídicas",
        paragraphs: [
          "Utilizamos los datos para responder a su consulta, concertar una visita al atelier o a la manufactura, preparar un presupuesto y, si llegamos a colaborar, celebrar y ejecutar un contrato (artículo 6, apartado 1, letra b), del RGPD).",
          "Una vez concluido el asunto, conservamos la correspondencia para la formulación, el ejercicio o la defensa de reclamaciones, lo que constituye nuestro interés legítimo (artículo 6, apartado 1, letra f), del RGPD). Tratamos los datos de facturación porque así lo exige la normativa fiscal y contable (artículo 6, apartado 1, letra c), del RGPD).",
          "No enviamos comunicaciones comerciales sin su consentimiento ni adoptamos decisiones automatizadas que le afecten.",
        ],
      },
      {
        title: "4. A quién comunicamos los datos",
        paragraphs: [
          "Solo confiamos los datos a entidades que nos ayudan a gestionar el sitio web y a atender las consultas: el proveedor de alojamiento del sitio y los proveedores de correo electrónico, así como, cuando se ejecuta un pedido, las empresas de transporte, la aseguradora y la asesoría contable. Si decide ponerse en contacto con nosotros por WhatsApp, el mensaje lo gestiona el proveedor de ese servicio. No vendemos datos.",
          "Algunos proveedores de servicios técnicos tienen su sede fuera del Espacio Económico Europeo, en particular en Estados Unidos. En esos casos, los datos se transfieren sobre la base de las cláusulas contractuales tipo aprobadas por la Comisión Europea o de una decisión de adecuación.",
        ],
      },
      {
        title: "5. Plazo de conservación",
        paragraphs: [
          "Conservamos los datos de las consultas mientras dure la correspondencia y, después, hasta que prescriban las posibles reclamaciones. Los datos relacionados con el contrato y las facturas se conservan durante el plazo que exige la ley.",
        ],
      },
      {
        title: "6. Sus derechos",
        paragraphs: [
          `Tiene derecho a acceder a sus datos, a su rectificación, a su supresión, a la limitación del tratamiento y a la portabilidad de los datos, así como a oponerse al tratamiento basado en nuestro interés legítimo. Para ejercer estos derechos, escriba a ${PRIVACY_EMAIL}.`,
          "También tiene derecho a presentar una reclamación ante el presidente de la Oficina de Protección de Datos Personales de Polonia (ul. Stawki 2, 00-193 Varsovia).",
        ],
      },
      {
        title: "7. Cookies, almacenamiento del navegador y estadísticas",
        paragraphs: [
          "El navegador guarda su elección de privacidad y la configuración del piano si decide guardarla. No usamos cookies publicitarias ni de seguimiento entre sitios web.",
          "El consentimiento para las estadísticas es voluntario. Si pulsa «Aceptar», activamos las estadísticas anónimas de visitas, clics y velocidad del sitio (Vercel Analytics y Speed Insights). Contamos por separado los clics en los botones de contacto y los mensajes de los formularios aceptados por el servidor de correo. No enviamos sus datos de contacto ni los textos que escribe en los formularios a los servicios de análisis.",
          "Con su consentimiento, durante la sesión guardamos en la memoria de esta pestaña (sessionStorage) el canal de procedencia de la visita y la categoría de la primera página visitada. Si el enlace incluye etiquetas reconocidas de campaña y de ubicación, como una publicación o una historia, también las guardamos. Incluimos estos datos en el correo enviado desde el formulario para saber de dónde procede su consulta. Puede cambiar su elección en cualquier momento en «Configuración de cookies», al pie de la página.",
          "El servidor en el que se aloja el sitio web registra los datos técnicos habituales de cada visita (entre otros, la dirección IP, la fecha y el tipo de navegador) con el único fin de garantizar la seguridad y el correcto funcionamiento del sitio.",
        ],
      },
      {
        title: "8. Contenidos de servicios externos",
        paragraphs: [
          "La vista de 360° del piano en la página «Descubra los modelos» se carga desde el servicio Sirv, y las fotografías y los vídeos de la galería, desde el servicio Sanity. Para mostrarlos, su navegador se conecta a los servidores de estos proveedores y les transmite datos técnicos, como su dirección IP.",
          "La fotografía o el vídeo de su propio espacio que cargue en la vista 3D permanece únicamente en su navegador: no se envía a nuestro servidor.",
        ],
      },
      {
        title: "9. Fotografías y vídeos de eventos",
        paragraphs: [
          `En la galería publicamos reportajes fotográficos y grabaciones de conciertos y eventos en los que participa ALAUDIS. Si aparece en ellos y no desea que un determinado material esté disponible en el sitio web, escriba a ${PRIVACY_EMAIL} y lo retiraremos.`,
        ],
      },
      {
        title: "10. Cambios en la política",
        paragraphs: [
          "Podemos actualizar esta política de privacidad cuando cambie el funcionamiento del sitio web o la normativa. La versión vigente está siempre disponible en esta página.",
        ],
      },
    ],
    updated: "Versión del 13 de diciembre de 2026.",
    cookieSettings: "Configuración de cookies",
    questionsTitle: "¿Tiene alguna pregunta?",
    questionsText: "Escríbanos: le explicaremos con mucho gusto cómo cuidamos sus datos.",
    contact: "Contacto",
  },
  it: {
    eyebrow: "ALAUDIS",
    title: "Informativa sulla privacy",
    lead: "Come trattiamo i dati personali di chi visita alaudis.eu e di chi ci contatta.",
    sections: [
      {
        title: "1. Titolare del trattamento",
        paragraphs: [
          "Il titolare del trattamento dei dati personali è SAP Renovation Sp. z o.o., ul. Obozowa 18, 62-800 Kalisz, Polonia, iscritta al Registro giudiziario nazionale polacco (KRS) con il numero 0000125505, numero di identificazione fiscale (NIP) 6181893417, proprietaria del marchio ALAUDIS.",
          `Contatto per le questioni relative ai dati personali: ${PRIVACY_EMAIL}, tel. ${PRIVACY_PHONE}.`,
        ],
      },
      {
        title: "2. Quali dati trattiamo",
        paragraphs: [
          "Trattiamo i dati che l’utente ci fornisce direttamente quando ci contatta via e-mail, per telefono, tramite SMS o WhatsApp, quando richiede una visita alla manifattura o ci invia la configurazione di un pianoforte: nome e cognome, indirizzo e-mail, numero di telefono, numero di persone e date proposte per la visita, configurazione scelta per lo strumento e contenuto del messaggio.",
          "Il modulo di richiesta della visita invia i dati dell’utente direttamente alla nostra casella di posta elettronica dopo il clic su «Invia la richiesta»: il sito li inoltra e non li salva sul server. La finestra «Invia la configurazione» del configuratore funziona allo stesso modo: dopo il clic su «Invia», i recapiti dell’utente e la configurazione scelta arrivano direttamente alla nostra casella di posta elettronica, senza essere salvati sul server. Solo quando l’invio dal sito è temporaneamente non disponibile, il sito prepara un messaggio già pronto nel programma di posta dell’utente: in tal caso i dati ci arrivano soltanto quando è l’utente stesso a inviarlo.",
          "Quando si richiede una presentazione privata di un pianoforte a Kalisz, il sito invia la richiesta alla nostra casella di posta elettronica tramite un server di posta (SMTP). Riceviamo nome e cognome, indirizzo e-mail, lingua del sito e consenso a essere contattati. È possibile indicare anche il numero di telefono, il modello e la data preferita. Tutti i moduli funzionano anche senza il consenso alle statistiche.",
          "Il conferimento dei dati è facoltativo, ma senza di essi non possiamo rispondere alla richiesta, fissare una visita né preparare un preventivo.",
          "Gli accordatori che si candidano tramite il modulo della pagina «Accordatori» indicano nome e cognome, numero di telefono, indirizzo e-mail, regione o Paese e località e — facoltativamente — anni di esperienza, servizi, indirizzo del sito web e qualche parola su di sé. La candidatura arriva direttamente alla nostra casella e-mail, senza essere salvata sul server. Dopo l’accettazione, sulla base del consenso dell’accordatore (art. 6, par. 1, lett. a) del GDPR), pubblichiamo nell’elenco degli accordatori il suo nome, i suoi recapiti, la sua zona di attività e i suoi servizi; l’elenco è conservato presso il servizio Sanity, utilizzato anche dalla galleria. Il consenso può essere revocato in qualsiasi momento: in tal caso rimuoviamo l’iscrizione dall’elenco.",
        ],
      },
      {
        title: "3. Finalità e basi giuridiche",
        paragraphs: [
          "Utilizziamo i dati per rispondere alla richiesta, fissare una visita all’atelier o una visita guidata alla manifattura, preparare un preventivo e, qualora si avvii una collaborazione, concludere ed eseguire un contratto (art. 6, par. 1, lett. b) del GDPR).",
          "Una volta conclusa la pratica, conserviamo la corrispondenza per accertare, esercitare o difendere un diritto in sede giudiziaria, il che costituisce un nostro legittimo interesse (art. 6, par. 1, lett. f) del GDPR). Trattiamo i dati di fatturazione perché lo richiede la normativa fiscale e contabile (art. 6, par. 1, lett. c) del GDPR).",
          "Non inviamo comunicazioni commerciali senza il consenso dell’interessato e non adottiamo nei suoi confronti decisioni basate unicamente sul trattamento automatizzato.",
        ],
      },
      {
        title: "4. A chi comunichiamo i dati",
        paragraphs: [
          "Affidiamo i dati esclusivamente a soggetti che ci aiutano a gestire il sito e a rispondere alle richieste: il fornitore di hosting del sito e i fornitori di posta elettronica nonché, in caso di esecuzione di un ordine, le imprese di trasporto, l’assicuratore e lo studio contabile. Se l’utente sceglie di contattarci tramite WhatsApp, il messaggio è gestito dal fornitore di tale servizio. Non vendiamo dati.",
          "Alcuni fornitori di servizi tecnici hanno sede al di fuori dello Spazio economico europeo, in particolare negli Stati Uniti. In tali casi i dati sono trasferiti sulla base delle clausole contrattuali tipo approvate dalla Commissione europea o di una decisione di adeguatezza.",
        ],
      },
      {
        title: "5. Periodo di conservazione",
        paragraphs: [
          "Conserviamo i dati delle richieste per la durata della corrispondenza e, successivamente, fino alla scadenza del termine di prescrizione di eventuali pretese. I dati relativi al contratto e alle fatture sono conservati per il periodo previsto dalla legge.",
        ],
      },
      {
        title: "6. Diritti dell’interessato",
        paragraphs: [
          `L’interessato ha il diritto di accedere ai propri dati, di ottenerne la rettifica, la cancellazione, la limitazione del trattamento e la portabilità, nonché il diritto di opporsi al trattamento fondato sul nostro legittimo interesse. Per esercitare questi diritti è sufficiente scrivere a ${PRIVACY_EMAIL}.`,
          "L’interessato ha inoltre il diritto di proporre reclamo al Presidente dell’Ufficio polacco per la protezione dei dati personali (ul. Stawki 2, 00-193 Varsavia).",
        ],
      },
      {
        title: "7. Cookie, memoria del browser e statistiche",
        paragraphs: [
          "Il browser memorizza la scelta in materia di privacy e la configurazione del pianoforte se si decide di salvarla. Non usiamo cookie pubblicitari o di tracciamento tra siti.",
          "Il consenso alle statistiche è facoltativo. Se si seleziona «Accetto», attiviamo le statistiche anonime su visite, clic e velocità del sito (Vercel Analytics e Speed Insights). Contiamo separatamente i clic sui pulsanti di contatto e i messaggi dei moduli accettati dal server di posta. Non inviamo ai servizi di analisi i recapiti o i testi inseriti nei moduli.",
          "Con il consenso dell’utente registriamo nella memoria di questa scheda (sessionStorage), per la durata della sessione, il canale di provenienza della visita e la categoria della prima pagina visitata. Memorizziamo anche le etichette riconosciute nel link che indicano la campagna e il tipo di pubblicazione, ad esempio un post o una storia. Includiamo questi dati nell’e-mail inviata dal modulo per conoscere l’origine della richiesta. È possibile cambiare scelta in qualsiasi momento in «Impostazioni dei cookie» in fondo alla pagina.",
          "Il server su cui è ospitato il sito registra i dati tecnici standard di ogni visita (tra cui l’indirizzo IP, la data e il tipo di browser) al solo scopo di garantire la sicurezza e il corretto funzionamento del sito.",
        ],
      },
      {
        title: "8. Contenuti di servizi esterni",
        paragraphs: [
          "L’anteprima a 360° del pianoforte nella pagina «Scopri i modelli» viene caricata dal servizio Sirv, mentre le fotografie e i video della galleria dal servizio Sanity. Per visualizzarli, il browser dell’utente si collega ai server di questi fornitori e trasmette loro dati tecnici, come l’indirizzo IP.",
          "La fotografia o il video del proprio ambiente che l’utente carica nell’anteprima 3D rimane esclusivamente nel suo browser: non viene inviato al nostro server.",
        ],
      },
      {
        title: "9. Fotografie e video degli eventi",
        paragraphs: [
          `Nella galleria pubblichiamo reportage fotografici e registrazioni di concerti ed eventi con la partecipazione di ALAUDIS. Chi vi compare e non desidera che un determinato contenuto sia disponibile sul sito può scrivere a ${PRIVACY_EMAIL}: lo rimuoveremo.`,
        ],
      },
      {
        title: "10. Modifiche all’informativa",
        paragraphs: [
          "Possiamo aggiornare la presente informativa sulla privacy quando cambiano il funzionamento del sito o la normativa. La versione in vigore è sempre disponibile in questa pagina.",
        ],
      },
    ],
    updated: "Versione del 13 dicembre 2026.",
    cookieSettings: "Impostazioni dei cookie",
    questionsTitle: "Domande?",
    questionsText: "Basta scriverci: spiegheremo volentieri come ci prendiamo cura dei dati personali.",
    contact: "Contatti",
  },
};
