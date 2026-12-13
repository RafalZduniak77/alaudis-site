import { cleanAttribution, pageGroup } from "@/lib/attribution";
import { ACTIONS } from "@/lib/engagement";
import { fromOurSite, readBody, reply, tooMany } from "@/lib/siteMail";
import { ALAUDIS_MODEL_IDS } from "@/components/alaudisModels";

// Informacja pomocnicza w logach Vercel. Klient nie może zgłosić sukcesu wysyłki.
export async function POST(request: Request) {
  if (!fromOurSite(request)) return reply(403, {});
  if (Number(request.headers.get("content-length")) > 1024) return reply(413, {});
  if (tooMany("engagement", request, 60)) return reply(429, {});
  const body = await readBody(request);
  const entry = cleanAttribution(body?.attribution);
  const event = ACTIONS.find(value => value === body?.event);
  if (!entry || !event || typeof body?.page !== "string") return reply(400, {});
  const page = pageGroup("/" + body.page);
  const model = ALAUDIS_MODEL_IDS.find(id => id === body.model) ?? "unknown";
  console.info("alaudis.action", JSON.stringify({ event, page, model, ...entry }));
  return reply(200, { ok: true });
}
