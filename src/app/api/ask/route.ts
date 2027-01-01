import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildFieldGuideAnswer,
  type AiQuotaInfo,
  type AskContextPayload,
  type AskResult,
} from "@/lib/ai/fallback";
import { buildGeminiSystemPrompt } from "@/lib/ai/prompt";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const GEMINI_MODEL = "gemini-2.5-flash";

const AskRequestSchema = z.object({
  question: z.string().trim().min(2).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(2000),
      })
    )
    .max(10)
    .optional(),
  context: z
    .object({
      lang: z.enum(["en", "hi"]).default("en"),
      cropSlug: z.enum(["wheat", "rice", "cotton", "chickpea", "tomato"]).optional(),
      cropAgeDays: z.number().int().min(0).max(500).optional(),
      stageId: z.string().max(64).optional(),
      areaAcres: z.number().positive().max(10000).optional(),
      soilType: z.string().max(40).optional(),
      waterLevel: z.string().max(40).optional(),
      season: z.string().max(40).optional(),
      locationName: z.string().max(120).optional(),
      weatherSummary: z
        .object({
          tempMaxC: z.number(),
          tempMinC: z.number(),
          humidityPct: z.number(),
          rainNext48hMm: z.number(),
          windKmh: z.number(),
        })
        .optional(),
    })
    .default({ lang: "en" }),
});

// Fallback in-memory counter only used if 0002_ai_usage.sql hasn't been applied yet
const globalForQuota = globalThis as typeof globalThis & {
  __kvAiQuota?: Map<string, number>;
};
function getMemoryQuotaMap(): Map<string, number> {
  if (!globalForQuota.__kvAiQuota) {
    globalForQuota.__kvAiQuota = new Map<string, number>();
  }
  return globalForQuota.__kvAiQuota;
}

function getDailyLimit(): number {
  const raw = Number(process.env.AI_DAILY_LIMIT);
  if (Number.isInteger(raw) && raw > 0 && raw <= 500) return raw;
  return 10;
}

function todayUtcKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function hasGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 10);
}

function scrubEmdashes(text: string): string {
  return text.replace(/\s*\u2014\s*/g, " | ").trim();
}

async function readUserQuota(
  userId: string,
  limit: number
): Promise<AiQuotaInfo> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const today = todayUtcKey();
    const { data, error } = await supabase
      .from("ai_usage")
      .select("count")
      .eq("user_id", userId)
      .eq("usage_date", today)
      .maybeSingle();

    if (!error) {
      const used = Number(data?.count ?? 0);
      return {
        used,
        limit,
        remaining: Math.max(0, limit - used),
      };
    }
  }

  const memKey = `${userId}:${todayUtcKey()}`;
  const used = getMemoryQuotaMap().get(memKey) ?? 0;
  return { used, limit, remaining: Math.max(0, limit - used) };
}

async function consumeUserQuota(
  userId: string,
  limit: number
): Promise<{ allowed: boolean; quota: AiQuotaInfo }> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.rpc("consume_ai_quota", {
      p_limit: limit,
    });

    if (!error && Array.isArray(data) && data.length > 0) {
      const row = data[0] as {
        allowed: boolean;
        used: number;
        limit_count: number;
        remaining: number;
      };
      return {
        allowed: Boolean(row.allowed),
        quota: {
          used: Number(row.used ?? 0),
          limit: Number(row.limit_count ?? limit),
          remaining: Math.max(0, Number(row.remaining ?? 0)),
        },
      };
    }
  }

  // Fallback per-process memory quota if migration 0002_ai_usage.sql is pending
  const mem = getMemoryQuotaMap();
  const memKey = `${userId}:${todayUtcKey()}`;
  const current = mem.get(memKey) ?? 0;
  if (current >= limit) {
    return {
      allowed: false,
      quota: { used: current, limit, remaining: 0 },
    };
  }
  const next = current + 1;
  mem.set(memKey, next);
  return {
    allowed: true,
    quota: { used: next, limit, remaining: Math.max(0, limit - next) },
  };
}

export async function GET() {
  const configured = hasGeminiKey();
  const limit = getDailyLimit();
  const supabase = await createSupabaseServerClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const authenticated = Boolean(user);
  const quota = user ? await readUserQuota(user.id, limit) : null;

  return NextResponse.json(
    {
      configured,
      authenticated,
      provider: configured && authenticated ? "gemini" : "field-guide",
      model: configured ? GEMINI_MODEL : null,
      limit,
      quota,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = AskRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a question between 2 and 1000 characters." },
      { status: 400 }
    );
  }

  const { question, history = [], context } = parsed.data;
  const ctx: AskContextPayload = context;
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const limit = getDailyLimit();

  if (!apiKey || apiKey.length <= 10) {
    const fallback = buildFieldGuideAnswer(question, ctx, "unconfigured");
    return NextResponse.json(fallback, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  // Require signed-in account for live Gemini AI so quota is enforced per user
  const supabase = await createSupabaseServerClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!user) {
    const fallback = buildFieldGuideAnswer(question, ctx, "unconfigured");
    return NextResponse.json(
      {
        ...fallback,
        configured: true,
        requiresAuth: true,
        notice:
          ctx.lang === "hi"
            ? "लाइव AI के लिए साइन इन करें | यह उत्तर ऑफ़लाइन गाइड से है।"
            : "Sign in for live AI | answered from Field Guide.",
      } satisfies AskResult,
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const { allowed, quota } = await consumeUserQuota(user.id, limit);
  if (!allowed) {
    return NextResponse.json(
      {
        error:
          ctx.lang === "hi"
            ? `आज की सीमा पूरी हो गई (${quota.used}/${quota.limit})। कल फिर पूछें।`
            : `Daily limit reached (${quota.used}/${quota.limit}). Resets tomorrow.`,
        quota,
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const systemPrompt = buildGeminiSystemPrompt(ctx);
  const recentHistory = history.slice(-6).map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.text }],
  }));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            ...recentHistory,
            { role: "user", parts: [{ text: question }] },
          ],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 700,
          },
        }),
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      const fallback = buildFieldGuideAnswer(question, ctx, "unavailable");
      return NextResponse.json(
        { ...fallback, configured: true, quota },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("")
        .trim() ?? "";

    if (!rawText) {
      const fallback = buildFieldGuideAnswer(question, ctx, "unavailable");
      return NextResponse.json(
        { ...fallback, configured: true, quota },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const result: AskResult = {
      answer: scrubEmdashes(rawText),
      source: "gemini",
      model: GEMINI_MODEL,
      configured: true,
      quota,
    };
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    const fallback = buildFieldGuideAnswer(question, ctx, "unavailable");
    return NextResponse.json(
      { ...fallback, configured: true, quota },
      { headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    clearTimeout(timeout);
  }
}
