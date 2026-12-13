import type { SeoLocale } from "@/lib/seo";

export type PresentationCopy = {
  title: string; intro: string; model: string; undecided: string; when: string; hint: string;
  name: string; phone: string; consent: string; required: string; submit: string;
  sending: string; done: string; error: string;
};

export const presentationCopy: Record<SeoLocale, PresentationCopy> = {
  pl: {
    title: "Umów prywatną prezentację",
    intro: "Posłuchaj fortepianu ALAUDIS w naszym atelier w Kaliszu. Napisz, kiedy możesz nas odwiedzić. Skontaktujemy się z Tobą, aby uzgodnić termin i potwierdzić dostępność instrumentu.",
    model: "Model fortepianu", undecided: "Chcę wybrać z doradcą",
    when: "Dogodny termin", hint: "Np. w piątek po południu",
    name: "Imię i nazwisko", phone: "Telefon",
    consent: "Zgadzam się na kontakt ze strony ALAUDIS / SAP Renovation w sprawie prezentacji.",
    required: "* Pola wymagane", submit: "Zapytaj o termin", sending: "Wysyłanie…",
    done: "Dziękujemy za zgłoszenie. Odezwiemy się, aby wspólnie ustalić i potwierdzić termin prezentacji.",
    error: "Nie udało się wysłać zgłoszenia. Spróbuj ponownie lub napisz na adres",
  },
  en: {
    title: "Arrange a private demonstration",
    intro: "Hear an ALAUDIS grand piano at our atelier in Kalisz, Poland. Let us know when you would like to visit. We’ll contact you to agree on a time and confirm instrument availability.",
    model: "Piano model", undecided: "I’d like help choosing",
    when: "Preferred date and time", hint: "For example, Friday afternoon",
    name: "Full name", phone: "Phone",
    consent: "I agree to be contacted by ALAUDIS / SAP Renovation about the demonstration.",
    required: "* Required fields", submit: "Request an appointment", sending: "Sending…",
    done: "Thank you for your request. We’ll contact you to agree on a time and confirm your appointment.",
    error: "We couldn’t send your request. Please try again or email us at",
  },
  de: {
    title: "Private Vorführung vereinbaren",
    intro: "Erleben Sie den Klang eines ALAUDIS Flügels in unserem Atelier in Kalisz, Polen. Wann möchten Sie uns besuchen? Wir melden uns, um einen Termin zu vereinbaren und die Verfügbarkeit des Instruments zu bestätigen.",
    model: "Flügelmodell", undecided: "Ich wünsche eine Beratung",
    when: "Wunschtermin", hint: "Z. B. Freitagnachmittag",
    name: "Vor- und Nachname", phone: "Telefon",
    consent: "Ich bin damit einverstanden, dass ALAUDIS / SAP Renovation mich wegen der Vorführung kontaktiert.",
    required: "* Pflichtfelder", submit: "Termin anfragen", sending: "Wird gesendet…",
    done: "Vielen Dank für Ihre Anfrage. Wir melden uns, um den Termin für Ihre Vorführung abzustimmen und zu bestätigen.",
    error: "Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie an",
  },
  fr: {
    title: "Organiser une présentation privée",
    intro: "Écoutez un piano à queue ALAUDIS dans notre atelier à Kalisz, en Pologne. Indiquez vos disponibilités. Nous vous contacterons pour convenir d’une date et confirmer la disponibilité de l’instrument.",
    model: "Modèle de piano", undecided: "Je souhaite être conseillé",
    when: "Date et heure souhaitées", hint: "Par exemple, vendredi après-midi",
    name: "Prénom et nom", phone: "Téléphone",
    consent: "J’accepte qu’ALAUDIS / SAP Renovation me contacte au sujet de la présentation.",
    required: "* Champs obligatoires", submit: "Demander un rendez-vous", sending: "Envoi en cours…",
    done: "Merci pour votre demande. Nous vous contacterons pour convenir d’une date et confirmer votre rendez-vous.",
    error: "L’envoi a échoué. Veuillez réessayer ou nous écrire à l’adresse",
  },
  es: {
    title: "Concertar una presentación privada",
    intro: "Escuche un piano de cola ALAUDIS en nuestro taller de Kalisz, Polonia. Indíquenos cuándo le gustaría visitarnos. Nos pondremos en contacto con usted para acordar la fecha y confirmar la disponibilidad del instrumento.",
    model: "Modelo de piano", undecided: "Quisiera asesoramiento",
    when: "Fecha y hora preferidas", hint: "Por ejemplo, el viernes por la tarde",
    name: "Nombre y apellidos", phone: "Teléfono",
    consent: "Acepto que ALAUDIS / SAP Renovation se ponga en contacto conmigo sobre la presentación.",
    required: "* Campos obligatorios", submit: "Solicitar una cita", sending: "Enviando…",
    done: "Gracias por su solicitud. Nos pondremos en contacto con usted para acordar y confirmar la fecha de la presentación.",
    error: "No se pudo enviar la solicitud. Inténtelo de nuevo o escríbanos a",
  },
  it: {
    title: "Organizza una presentazione privata",
    intro: "Ascolta un pianoforte a coda ALAUDIS nel nostro atelier a Kalisz, in Polonia. Indicaci quando vorresti visitarci. Ti contatteremo per concordare la data e confermare la disponibilità dello strumento.",
    model: "Modello di pianoforte", undecided: "Vorrei un consiglio",
    when: "Giorno e orario preferiti", hint: "Ad esempio, venerdì pomeriggio",
    name: "Nome e cognome", phone: "Telefono",
    consent: "Acconsento a essere contattato da ALAUDIS / SAP Renovation per la presentazione.",
    required: "* Campi obbligatori", submit: "Richiedi un appuntamento", sending: "Invio in corso…",
    done: "Grazie per la richiesta. Ti contatteremo per concordare e confermare la data della presentazione.",
    error: "Non è stato possibile inviare la richiesta. Riprova o scrivici a",
  },
};
