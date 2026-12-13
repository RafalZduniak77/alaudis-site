import { ALAUDIS_MODEL_IDS, getAlaudisModelName } from "@/components/alaudisModels";
import { CONFIG_EMAIL_TO } from "@/components/konfigurator/contact";
import { seoLocales } from "@/lib/seo";
import { EMAIL, fromOurSite, mailConfigured, oneLine, readBody, reply, sendSiteMail, text, tooMany } from "@/lib/siteMail";

export async function POST(request: Request) {
  if (!fromOurSite(request)) return reply(403, { error: "forbidden" });
  const body = await readBody(request);
  if (!body) return reply(400, { error: "invalid" });
  if (text(body.website, 200)) return reply(202, {});

  const name = oneLine(text(body.name, 120));
  const email = oneLine(text(body.email, 200));
  const phone = oneLine(text(body.phone, 40));
  const when = oneLine(text(body.when, 160));
  const language = seoLocales.find(locale => locale === body.language);
  const model = ALAUDIS_MODEL_IDS.find(id => id === body.model);
  if (!name || !EMAIL.test(email) || !language || body.consent !== true || (body.model && !model)) {
    return reply(400, { error: "invalid" });
  }
  if (!mailConfigured()) return reply(503, { error: "not-configured" });
  if (tooMany("presentation", request)) return reply(429, { error: "too-many" });

  const instrument = model ? getAlaudisModelName(model) : "";
  try {
    await sendSiteMail({
      fromName: "ALAUDIS — atelier",
      to: process.env.CONFIG_EMAIL_TO || CONFIG_EMAIL_TO,
      replyTo: { name, address: email },
      subject: `Prywatna prezentacja w Kaliszu — ${instrument || "ALAUDIS"}`,
      text: [
        "Prośba o ustalenie terminu prywatnej prezentacji w atelier w Kaliszu.",
        `Model: ${instrument || "do ustalenia"}`,
        `Preferowany termin: ${when || "do uzgodnienia"}`,
        `Imię i nazwisko: ${name}`,
        `E-mail: ${email}`,
        phone && `Telefon: ${phone}`,
        `Wersja językowa strony: ${language}`,
        "Zgoda na kontakt: tak",
      ].filter(Boolean).join("\n"),
      kind: "presentation",
      attribution: body.attribution,
      instrument,
    });
  } catch {
    console.error("presentation mail failed");
    return reply(502, { error: "send-failed" });
  }
  return reply(200, { ok: true });
}
