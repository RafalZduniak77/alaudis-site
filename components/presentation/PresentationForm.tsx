"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ALAUDIS_MODEL_IDS, getAlaudisModelName } from "@/components/alaudisModels";
import { CONFIG_EMAIL_TO } from "@/components/konfigurator/contact";
import { recordAction } from "@/lib/engagement";
import { getAttribution } from "@/lib/attribution";
import type { SeoLocale } from "@/lib/seo";
import type { PresentationCopy } from "./copy";

const field = "mt-2 block min-h-12 w-full rounded-xl border border-white/25 bg-neutral-900 px-3 py-2 text-base text-white placeholder:text-white/55 focus:outline-2 focus:outline-[#d3bd8b]";
const card = "min-w-0 rounded-[28px] border border-white/15 bg-white/[0.03] p-5 text-sm sm:p-8";

type Props = { locale: SeoLocale; copy: PresentationCopy; privacy: string };

export default function PresentationForm({ locale, copy, privacy }: Props) {
  const params = useSearchParams();
  const model = ALAUDIS_MODEL_IDS.find(id => id === params.get("model")) ?? "";
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const sending = status === "sending";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      const response = await fetch("/api/presentation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"), email: data.get("email"), phone: data.get("phone"),
          model: data.get("model"), when: data.get("when"), language: locale,
          consent: data.get("consent") === "on", website: data.get("website"),
          attribution: getAttribution(),
        }),
      });
      const sent = response.status === 200 && (await response.json()).ok === true;
      if (!sent) recordAction("form_error");
      setStatus(sent ? "done" : "error");
    } catch {
      recordAction("form_error");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div role="status" tabIndex={-1} ref={node => node?.focus()} className={`${card} self-start scroll-mt-32 focus:outline-[#d3bd8b]`}>
        <p className="text-lg leading-8 text-[#d3bd8b]">{copy.done}</p>
      </div>
    );
  }

  return (
    <form method="post" data-inquiry="presentation" aria-labelledby="prezentacja-title" aria-busy={sending} className={card} onSubmit={submit}>
      <fieldset disabled={sending} className="grid min-w-0 gap-5 sm:grid-cols-2">
        <label className="min-w-0">
          {copy.model}
          <select key={model} name="model" defaultValue={model} className={field}>
            <option value="">{copy.undecided}</option>
            {ALAUDIS_MODEL_IDS.map(id => <option key={id} value={id}>{getAlaudisModelName(id)}</option>)}
          </select>
        </label>
        <label>
          {copy.when}
          <input name="when" maxLength={160} placeholder={copy.hint} className={field} />
        </label>
        <label className="sm:col-span-2">
          {copy.name} *
          <input name="name" required pattern=".*\S.*" maxLength={120} autoComplete="name" className={field} />
        </label>
        <label>
          E-mail *
          <input name="email" type="email" required pattern=".+@.+\..+" maxLength={200} autoComplete="email" className={field} />
        </label>
        <label>
          {copy.phone}
          <input name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} />
        </label>
        <label className="flex items-start gap-3 leading-6 sm:col-span-2">
          <input name="consent" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#d3bd8b]" />
          <span>
            {copy.consent} *{" "}
            <Link href={`${locale === "pl" ? "" : `/${locale}`}/polityka-prywatnosci`} target="_blank" rel="noopener" className="text-[#d3bd8b] underline underline-offset-4 hover:text-white">
              {privacy}
            </Link>
          </span>
        </label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      </fieldset>
      {status === "error" && (
        <p role="alert" className="mt-5 leading-6 text-[#ffb4a8]">
          {copy.error}{" "}
          <a href={`mailto:${CONFIG_EMAIL_TO}?subject=${encodeURIComponent(copy.title)}`} className="break-all underline underline-offset-4">{CONFIG_EMAIL_TO}</a>.
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-white/70">{copy.required}</p>
        <button type="submit" disabled={sending} className="min-h-12 w-full rounded-full bg-[#d3bd8b] px-6 py-3 font-medium text-black transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70 sm:w-auto">
          {sending ? copy.sending : copy.submit}
        </button>
      </div>
    </form>
  );
}
