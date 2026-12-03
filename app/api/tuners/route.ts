// ==========================================================
// WYSYŁKA ZGŁOSZENIA STROICIELA
// ==========================================================
// Formularz na podstronie /stroiciele wysyła dane tutaj, a serwer
// wysyła e-mail przez skrzynkę ALAUDIS (lib/siteMail.ts).
//   TUNERS_EMAIL_TO – opcjonalnie inny adres odbiorcy
// Strona nie zapisuje zgłoszeń. Po akceptacji stroiciela dodaje się
// ręcznie w panelu (/panel-galerii → Stroiciele).
// Bez danych skrzynki odpowiadamy 503, a formularz otwiera gotową
// wiadomość w programie pocztowym.
// ==========================================================

import { ABROAD, REGIONS, SERVICES, SERVICE_NAMES_PL, TUNERS_EMAIL, type TunerService } from "@/components/tuners/copy";
import { EMAIL, fromOurSite, mailConfigured, oneLine, readBody, reply, sendSiteMail, text, tooMany } from "@/lib/siteMail";

export const dynamic = "force-dynamic";

// Numer telefonu: co najmniej 7 cyfr; dozwolone spacje, myślniki, nawiasy i „+”.
const PHONE = /^\+?[\d\s().-]{7,}$/;

export async function POST(request: Request) {
  if (!fromOurSite(request)) return reply(403, { error: "forbidden" });
  const body = await readBody(request);
  if (!body) return reply(400, { error: "invalid" });

  // Pole-pułapka: człowiek go nie widzi, automat je wypełnia.
  if (text(body.homepage, 200)) return reply(200, { ok: true });

  const name = oneLine(text(body.name, 120));
  const phone = oneLine(text(body.phone, 40));
  const email = oneLine(text(body.email, 200));
  const region = text(body.region, 40);
  const city = oneLine(text(body.city, 120));
  const country = oneLine(text(body.country, 80));
  const experience = oneLine(text(body.experience, 20));
  const website = oneLine(text(body.website, 200));
  const message = text(body.message, 3000);
  const siteLanguage = oneLine(text(body.language, 5));
  const services = Array.isArray(body.services)
    ? SERVICES.filter((service) => (body.services as unknown[]).includes(service)).map((service: TunerService) => SERVICE_NAMES_PL[service])
    : [];

  const abroad = region === ABROAD;
  if (
    !name || !city || !PHONE.test(phone) || (phone.match(/\d/g) || []).length < 7 || !EMAIL.test(email) ||
    !REGIONS.includes(region) || (abroad && !country) || body.consentContact !== true || body.consentPublish !== true
  ) {
    return reply(400, { error: "invalid" });
  }

  if (!mailConfigured()) return reply(503, { error: "not-configured" });
  if (tooMany("tuners", request)) return reply(429, { error: "too-many" });

  const area = abroad ? `${country} (poza Polską)` : `woj. ${region}`;
  const lines = [
    `Imię i nazwisko: ${name}`,
    `Telefon: ${phone}`,
    `E-mail: ${email}`,
    `Rejon: ${area}`,
    `Miejscowość: ${city}`,
    experience && `Lata doświadczenia: ${experience}`,
    services.length > 0 && `Zakres usług: ${services.join(", ")}`,
    website && `Strona www: ${website}`,
    siteLanguage && `Wersja językowa strony: ${siteLanguage}`,
    "Zgoda na kontakt: tak",
    "Zgoda na publikację danych na liście stroicieli: tak",
    message && `\nKilka słów o sobie:\n${message}`,
    "\n----------------------------------------",
    "Po akceptacji dodaj stroiciela w panelu: https://alaudis.eu/panel-galerii → Stroiciele → nowy wpis → Opublikuj.",
  ].filter(Boolean);

  try {
    await sendSiteMail({
      fromName: "ALAUDIS — zgłoszenie stroiciela",
      to: process.env.TUNERS_EMAIL_TO || TUNERS_EMAIL,
      replyTo: { name, address: email },
      subject: `Zgłoszenie stroiciela — ${name}, ${city} (${abroad ? country : region})`,
      text: lines.join("\n"),
    });
  } catch (error) {
    console.error("tuners mail failed", error instanceof Error ? error.message : error);
    return reply(502, { error: "send-failed" });
  }

  return reply(200, { ok: true });
}
