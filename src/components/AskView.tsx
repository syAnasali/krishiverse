"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, RotateCcw } from "lucide-react";
import { getCropBySlug } from "@/data/crops";
import {
  useActiveFarm,
  useLocation,
  useTodayIso,
  useWeather,
  useWeatherScenario,
} from "@/hooks/useFarmState";
import { buildDailyPlan } from "@/lib/engines";
import { useLanguage } from "@/lib/i18n/context";
import { formatNumber, toAcres } from "@/lib/units";
import { AiMark } from "./AiMark";

interface QuotaInfo {
  used: number;
  limit: number;
  remaining: number;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "gemini" | "field-guide";
  notice?: string;
  requiresAuth?: boolean;
}

interface ProviderStatus {
  configured: boolean;
  authenticated: boolean;
  provider: "gemini" | "field-guide";
  limit: number;
  quota: QuotaInfo | null;
}

function renderFormattedText(text: string) {
  const blocks = text.split(/\n{2,}/);
  return blocks.map((block, bIdx) => {
    const lines = block.split("\n").filter((l) => l.trim().length > 0);
    const isList = lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l.trim()));
    if (isList) {
      return (
        <ul key={bIdx} className="space-y-1.5 pl-4 text-[0.94rem] leading-relaxed text-ink">
          {lines.map((line, lIdx) => (
            <li key={lIdx} className="list-disc marker:text-forest/70">
              {line.trim().replace(/^[-*•]\s+/, "")}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <div key={bIdx} className="space-y-1.5 text-[0.94rem] leading-relaxed text-ink">
        {lines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (/^[-*•]\s+/.test(trimmed)) {
            return (
              <p key={lIdx} className="pl-3">
                <span className="mr-2 text-forest/70">•</span>
                {trimmed.replace(/^[-*•]\s+/, "")}
              </p>
            );
          }
          return <p key={lIdx}>{trimmed}</p>;
        })}
      </div>
    );
  });
}

export function AskView() {
  const { lang, t } = useLanguage();
  const { farm } = useActiveFarm();
  const { location } = useLocation();
  const { scenario } = useWeatherScenario();
  const { weather } = useWeather(location, scenario);
  const todayIso = useTodayIso();

  const [status, setStatus] = useState<ProviderStatus | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    let active = true;
    fetch("/api/ask")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === "boolean") {
          setStatus({
            configured: data.configured,
            authenticated: Boolean(data.authenticated),
            provider: data.provider,
            limit: Number(data.limit ?? 10),
            quota: data.quota ?? null,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0 || sending) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, sending]);

  const crop = farm ? getCropBySlug(farm.cropSlug) ?? null : null;
  const plan = useMemo(() => {
    if (!crop || !farm || !todayIso) return null;
    return buildDailyPlan(
      crop,
      farm.sowingDate,
      todayIso,
      toAcres(farm.areaValue, farm.areaUnit),
      weather?.days
    );
  }, [crop, farm, todayIso, weather]);

  const weatherSummary = useMemo(() => {
    if (!weather || weather.days.length === 0) return undefined;
    const next48 = weather.days.slice(0, 2);
    return {
      tempMaxC: Math.max(...next48.map((d) => d.tempMaxC)),
      tempMinC: Math.min(...next48.map((d) => d.tempMinC)),
      humidityPct:
        next48.reduce((sum, d) => sum + d.humidityPct, 0) / next48.length,
      rainNext48hMm:
        Math.round(next48.reduce((sum, d) => sum + d.rainMm, 0) * 10) / 10,
      windKmh: Math.max(...next48.map((d) => d.windKmh)),
    };
  }, [weather]);

  const starterPrompts = useMemo(() => {
    if (crop) {
      const cname = t(crop.name);
      return lang === "hi"
        ? [
            `${cname} में पत्तियाँ पीली क्यों?`,
            `आज सिंचाई या छिड़काव करें?`,
            `इस चरण की खाद मात्रा?`,
            `भंडारण के लिए सुरक्षित नमी?`,
          ]
        : [
            `Yellowing leaves in ${cname}?`,
            `Irrigate or spray today?`,
            `Fertilizer due now?`,
            `Safe storage moisture?`,
          ];
    }
    return lang === "hi"
      ? [
          "गेहूँ में पीला रतुआ के लक्षण?",
          "टमाटर झुलसा से बचाव?",
          "कपास में सिंचाई कब करें?",
          "धान भंडारण की सुरक्षित नमी?",
        ]
      : [
          "Yellow rust signs in wheat?",
          "Prevent tomato blight after rain?",
          "Cotton irrigation timing?",
          "Safe paddy storage moisture?",
        ];
  }, [crop, lang, t]);

  const quotaExhausted =
    status?.configured &&
    status?.authenticated &&
    status?.quota !== null &&
    status.quota.remaining <= 0;

  async function sendQuestion(rawText: string) {
    const question = rawText.trim();
    if (question.length < 2 || sending || quotaExhausted) return;

    setErrorMsg(null);
    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgCounterRef.current}`,
      role: "user",
      text: question,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "";
      textareaRef.current.style.overflowY = "hidden";
    }
    setSending(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          context: {
            lang,
            cropSlug: farm?.cropSlug,
            cropAgeDays: plan?.cropAgeDays,
            stageId: plan?.currentStage.id,
            areaAcres: farm ? toAcres(farm.areaValue, farm.areaUnit) : undefined,
            soilType: farm?.soilType,
            waterLevel: farm?.waterLevel,
            season: farm?.season,
            locationName: location.name,
            weatherSummary,
          },
        }),
      });

      const data = await res.json();
      if (data?.quota) {
        setStatus((prev) =>
          prev
            ? { ...prev, quota: data.quota as QuotaInfo }
            : prev
        );
      }

      if (!res.ok) {
        setErrorMsg(
          data?.error ??
            (lang === "hi"
              ? "सवाल नहीं भेजा जा सका।"
              : "Could not reach advisor.")
        );
        return;
      }

      msgCounterRef.current += 1;
      const assistantMsg: ChatMessage = {
        id: `a-${msgCounterRef.current}`,
        role: "assistant",
        text: String(data.answer ?? ""),
        source: data.source === "gemini" ? "gemini" : "field-guide",
        notice: typeof data.notice === "string" ? data.notice : undefined,
        requiresAuth: Boolean(data.requiresAuth),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setErrorMsg(
        lang === "hi" ? "नेटवर्क जाँचें।" : "Check your connection."
      );
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion(input);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-12rem)] w-full max-w-3xl flex-col">
      {/* Ultra-minimal precision header */}
      <header className="border-b border-rule pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <AiMark className="h-[19px] w-[19px] text-ochre" />
            <h1 className="font-serif text-[1.85rem] font-medium leading-none tracking-tight text-ink sm:text-[2.1rem]">
              AI
            </h1>
          </div>

          <div className="flex items-center gap-3 text-[0.78rem] tabular text-muted">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setErrorMsg(null);
                }}
                aria-label={lang === "hi" ? "नया चैट" : "New session"}
                className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span className="hidden sm:inline">
                  {lang === "hi" ? "साफ़ करें" : "Clear"}
                </span>
              </button>
            )}

            {status && (
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    status.configured && status.authenticated
                      ? "bg-forest"
                      : "bg-subtle"
                  }`}
                />
                {status.configured && status.authenticated ? (
                  <span>
                    {status.quota
                      ? `${status.quota.remaining}/${status.quota.limit}`
                      : "AI"}
                  </span>
                ) : status.configured ? (
                  <Link
                    href="/login"
                    className="border-b border-rule-strong pb-px text-ink transition-colors hover:border-forest hover:text-forest"
                  >
                    {lang === "hi" ? "साइन इन" : "Sign in"}
                  </Link>
                ) : (
                  <span>{lang === "hi" ? "गाइड" : "Guide"}</span>
                )}
              </span>
            )}
          </div>
        </div>

        {/* Single quiet context hairline */}
        <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8rem] tabular text-muted">
          {crop && plan && farm ? (
            <>
              <span className="font-medium text-ink">{t(crop.name)}</span>
              <span aria-hidden="true" className="text-rule-strong">·</span>
              <span>
                {lang === "hi" ? `दिन ${plan.cropAgeDays}` : `Day ${plan.cropAgeDays}`}
              </span>
              <span aria-hidden="true" className="text-rule-strong">·</span>
              <span>
                {formatNumber(toAcres(farm.areaValue, farm.areaUnit), 1)}{" "}
                {lang === "hi" ? "एकड़" : "ac"}
              </span>
              <span aria-hidden="true" className="text-rule-strong">·</span>
              <span>{location.name}</span>
              {weatherSummary && (
                <>
                  <span aria-hidden="true" className="text-rule-strong">·</span>
                  <span>{Math.round(weatherSummary.tempMaxC)}°C</span>
                </>
              )}
              <Link
                href="/dashboard"
                className="ml-auto text-subtle transition-colors hover:text-forest"
              >
                {lang === "hi" ? "बदलें" : "Edit"}
              </Link>
            </>
          ) : (
            <Link
              href="/dashboard"
              className="text-subtle transition-colors hover:text-forest"
            >
              {lang === "hi" ? "खेत चुनें →" : "Select plot →"}
            </Link>
          )}
        </div>
      </header>

      {/* Main canvas */}
      <div className="flex flex-1 flex-col py-8">
        {messages.length === 0 ? (
          <div className="my-auto grid border-t border-rule sm:grid-cols-2 sm:gap-x-10">
            {starterPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={Boolean(quotaExhausted)}
                onClick={() => void sendQuestion(prompt)}
                className="group flex cursor-pointer items-center justify-between gap-3 border-b border-rule py-4 text-left text-[0.94rem] text-ink transition-colors hover:text-forest disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>{prompt}</span>
                <ArrowUp
                  className="h-3.5 w-3.5 shrink-0 rotate-45 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest"
                  strokeWidth={1.6}
                />
              </button>
            ))}
          </div>
        ) : (
          <section aria-live="polite" className="space-y-8">
            {messages.map((msg) =>
              msg.role === "user" ? (
                <article key={msg.id} className="pt-1">
                  <p className="font-serif text-[1.28rem] leading-snug tracking-tight text-ink">
                    {msg.text}
                  </p>
                </article>
              ) : (
                <article
                  key={msg.id}
                  className="space-y-2.5 border-l-2 border-forest pl-4 sm:pl-5"
                >
                  <div className="flex items-center gap-1.5 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-forest">
                    <AiMark className="h-3 w-3" />
                    <span>
                      {msg.source === "gemini"
                        ? "Gemini"
                        : lang === "hi"
                        ? "गाइड"
                        : "Guide"}
                    </span>
                  </div>
                  <div className="space-y-2.5">{renderFormattedText(msg.text)}</div>
                  {msg.notice && (
                    <p className="pt-1 text-[0.76rem] text-muted">
                      {msg.notice}{" "}
                      {msg.requiresAuth && (
                        <Link
                          href="/login"
                          className="border-b border-forest text-forest"
                        >
                          {lang === "hi" ? "साइन इन" : "Sign in"}
                        </Link>
                      )}
                    </p>
                  )}
                </article>
              )
            )}

            {sending && (
              <div className="flex items-center gap-2 border-l-2 border-rule-strong pl-4 text-[0.86rem] text-muted sm:pl-5">
                <AiMark className="h-3.5 w-3.5 animate-pulse text-forest" />
                <span>{lang === "hi" ? "विचार..." : "Thinking..."}</span>
              </div>
            )}
          </section>
        )}

        {errorMsg && (
          <p role="alert" className="mt-6 border-l-2 border-brick pl-3 text-[0.84rem] text-brick">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Minimal opaque sticky composer */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-[59px] z-20 border-t border-rule-strong bg-paper pt-3 pb-2 md:bottom-0 md:pb-3"
      >
        <div className="flex items-end gap-3">
          <label htmlFor="ask-input" className="sr-only">
            {lang === "hi" ? "सवाल लिखें" : "Ask a question"}
          </label>
          <textarea
            id="ask-input"
            ref={textareaRef}
            rows={1}
            value={input}
            disabled={Boolean(quotaExhausted)}
            onChange={(e) => {
              setInput(e.target.value);
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
              el.style.overflowY = el.scrollHeight > 144 ? "auto" : "hidden";
            }}
            onKeyDown={handleKeyDown}
            maxLength={1000}
            placeholder={
              quotaExhausted
                ? lang === "hi"
                  ? "आज की सीमा पूरी।"
                  : "Daily limit reached."
                : lang === "hi"
                ? "खेती से जुड़ा सवाल पूछें..."
                : "Ask a question..."
            }
            className="max-h-36 min-h-[2.4rem] flex-1 resize-none overflow-y-hidden bg-transparent py-1.5 text-[0.96rem] leading-snug text-ink placeholder:text-subtle focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={sending || Boolean(quotaExhausted) || input.trim().length < 2}
            aria-label={lang === "hi" ? "भेजें" : "Send"}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center bg-forest text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[0.72rem] text-subtle">
          <span>
            {lang === "hi" ? "रासायनिक सलाह KVK से जाँचें" : "Verify sprays with KVK"}
          </span>
          {status?.configured && status.authenticated && status.quota && (
            <span className="tabular">
              {status.quota.remaining} {lang === "hi" ? "शेष" : "left today"}
            </span>
          )}
        </div>
      </form>

      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}
