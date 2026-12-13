// Nagłówki pozwalają zliczać wiadomości w eksporcie skrzynki bez treści i danych kontaktowych.
import type { Attribution } from "./attribution";

export type InquiryKind = "configuration" | "presentation" | "factory-tour" | "tuners";

export function inquiryRecord(kind: InquiryKind, instrument: string | undefined, entry: Attribution | null) {
  const id = crypto.randomUUID();
  const model = instrument?.match(/(?:^| )(178|214|275)$/)?.[1] ?? "unknown";
  const source = entry?.source ?? "unknown";
  const campaign = entry?.campaign ?? "none";
  const content = entry?.content ?? "none";
  const date = new Date().toISOString();
  const headers = {
    "X-Alaudis-Id": id, "X-Alaudis-Date": date, "X-Alaudis-Kind": kind,
    "X-Alaudis-Model": model, "X-Alaudis-Source": source,
    "X-Alaudis-Campaign": campaign, "X-Alaudis-Content": content,
  };
  const footer = [
    "Numer zgłoszenia: " + id,
    "Źródło: " + (source === "unknown" ? "brak pomiaru" : source === "direct" ? "brak rozpoznanego odsyłacza" : source),
    campaign !== "none" && "Kampania: " + campaign,
    content !== "none" && "Publikacja: " + content,
    entry && "Pierwsza strona: " + entry.landing,
  ].filter(Boolean).join("\n");
  return { headers, footer, model };
}
