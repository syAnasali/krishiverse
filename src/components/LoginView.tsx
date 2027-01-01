"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/supabase/auth-context";
import { CropArt } from "./CropArt";

type AuthMode = "signin" | "signup" | "reset";

export function LoginView() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { configured, user } = useAuth();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (user) {
    return (
      <section className="max-w-lg py-10">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
          {lang === "en" ? "Signed in" : "लॉग इन"}
        </p>
        <h1 className="mt-2 font-serif text-[2.2rem] text-ink">
          {lang === "en"
            ? "Your account is active."
            : "आपका खाता सक्रिय है।"}
        </h1>
        <p className="mt-2 text-[0.94rem] text-muted">{user.email}</p>
        <div className="mt-7 flex flex-wrap items-center gap-6">
          <Link
            href="/account"
            className="inline-flex items-center gap-2 bg-forest px-5 py-2.5 text-[0.9rem] font-semibold text-paper hover:bg-forest-hover"
          >
            {lang === "en" ? "Open my account" : "मेरा खाता खोलें"}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard"
            className="border-b border-ink/60 pb-0.5 text-[0.9rem] font-medium text-ink hover:border-forest hover:text-forest"
          >
            {lang === "en" ? "Go to field diary" : "खेत डायरी पर जाएँ"}
          </Link>
        </div>
      </section>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError(
        lang === "en"
          ? "Supabase is not configured yet. Add keys to .env.local."
          : "Supabase कॉन्फ़िगर नहीं है। .env.local में कुंजियाँ जोड़ें।"
      );
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError(lang === "en" ? "Enter your email address." : "अपना ईमेल दर्ज करें।");
      return;
    }

    setSubmitting(true);

    try {
      if (mode === "reset") {
        const redirectTo = `${window.location.origin}/auth/callback?next=/account`;
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          { redirectTo }
        );
        if (resetErr) {
          setError(resetErr.message);
        } else {
          setMessage(
            lang === "en"
              ? "Password reset link sent to your email."
              : "पासवर्ड रीसेट लिंक आपके ईमेल पर भेज दिया गया है।"
          );
        }
        return;
      }

      if (password.length < 6) {
        setError(
          lang === "en"
            ? "Password must be at least 6 characters."
            : "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
        );
        return;
      }

      if (mode === "signup") {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (data.session) {
          router.push("/account");
        } else {
          setMessage(
            lang === "en"
              ? "Account created. Check your inbox to confirm your email, then sign in."
              : "खाता बन गया। कृपया अपना ईमेल सत्यापित करें और फिर लॉग इन करें।"
          );
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        router.push("/dashboard");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-12 pt-2 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16">
      {/* Left editorial column */}
      <section className="flex flex-col gap-6">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
          {lang === "en" ? "Farmer Account" : "किसान खाता"}
        </p>
        <h1 className="font-serif text-[2.45rem] leading-[1.06] font-normal tracking-[-0.02em] text-ink sm:text-[3.2rem]">
          {lang === "en" ? (
            <>
              Keep your plots <em className="italic text-forest">across every phone.</em>
            </>
          ) : (
            "अपने सभी खेत और हिसाब हर फोन पर सुरक्षित रखें।"
          )}
        </h1>
        <p className="max-w-lg text-[0.98rem] leading-relaxed text-muted">
          {lang === "en"
            ? "Save multiple plots, sync daily checklists, keep your preferred district and language, and store seasonal profit calculations securely in Supabase."
            : "कई खेत जोड़ें, दैनिक जाँच सूची सिंक करें, पसंदीदा जिला व भाषा सहेजें और मौसमी मुनाफ़ा हिसाब Supabase में सुरक्षित रखें।"}
        </p>

        <div className="grid max-w-md grid-cols-3 gap-3 pt-2">
          <CropArt slug="wheat" rounded="rounded-none" className="h-24 w-full" />
          <CropArt slug="cotton" rounded="rounded-none" className="h-24 w-full" />
          <CropArt slug="tomato" rounded="rounded-none" className="h-24 w-full" />
        </div>

        <p className="text-[0.8rem] text-subtle">
          {lang === "en"
            ? "Any crop you started as a guest imports automatically on your first sign-in."
            : "बिना लॉगिन शुरू की गई फसल पहली बार लॉग इन करते ही अपने-आप जुड़ जाती है।"}
        </p>
      </section>

      {/* Right open hairline form */}
      <section className="border-t border-ink/80 pt-6 lg:border-t-0 lg:border-l lg:border-rule lg:pt-0 lg:pl-12">
        {!configured && (
          <div className="mb-6 border-l-[3px] border-ochre py-2 pl-4 text-[0.86rem] text-ochre">
            {lang === "en"
              ? "Supabase env keys are missing in .env.local."
              : ".env.local में Supabase कुंजियाँ मौजूद नहीं हैं।"}
          </div>
        )}

        {/* Mode switch underline tabs */}
        <div className="flex items-center gap-6 border-b border-rule pb-2.5 text-[0.92rem]">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setMessage(null);
            }}
            className={`relative cursor-pointer pb-2.5 -mb-[11px] font-medium transition-colors ${
              mode === "signin"
                ? "border-b-2 border-forest text-forest"
                : "text-muted hover:text-ink"
            }`}
          >
            {lang === "en" ? "Sign in" : "लॉग इन"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
              setMessage(null);
            }}
            className={`relative cursor-pointer pb-2.5 -mb-[11px] font-medium transition-colors ${
              mode === "signup"
                ? "border-b-2 border-forest text-forest"
                : "text-muted hover:text-ink"
            }`}
          >
            {lang === "en" ? "Create account" : "नया खाता बनाएँ"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-6">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-subtle"
              >
                {lang === "en" ? "Full name" : "पूरा नाम"}
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={lang === "en" ? "e.g., Ramesh Patel" : "जैसे: रमेश पटेल"}
                className="mt-1.5 w-full border-b border-ink/55 bg-transparent pb-2 text-[0.98rem] text-ink placeholder:text-subtle/70 focus:border-forest focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-subtle"
            >
              {lang === "en" ? "Email address" : "ईमेल पता"}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.com"
              className="mt-1.5 w-full border-b border-ink/55 bg-transparent pb-2 text-[0.98rem] text-ink placeholder:text-subtle/70 focus:border-forest focus:outline-none"
            />
          </div>

          {mode !== "reset" && (
            <div>
              <label
                htmlFor="auth-password"
                className="block text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-subtle"
              >
                {lang === "en" ? "Password" : "पासवर्ड"}
              </label>
              <div className="mt-1.5 flex items-center border-b border-ink/55 pb-2 focus-within:border-forest">
                <input
                  id="auth-password"
                  type={showPw ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-[0.98rem] text-ink placeholder:text-subtle/70 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="cursor-pointer pl-2 text-subtle hover:text-ink"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="border-l-[3px] border-brick pl-3 text-[0.86rem] text-brick">
              {error}
            </p>
          )}
          {message && (
            <p className="border-l-[3px] border-forest pl-3 text-[0.86rem] text-forest">
              {message}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <button
              type="submit"
              disabled={submitting || !configured}
              className="inline-flex cursor-pointer items-center gap-2 bg-forest px-6 py-3 text-[0.92rem] font-semibold text-paper transition-colors hover:bg-forest-hover disabled:opacity-50"
            >
              {submitting
                ? lang === "en"
                  ? "Please wait..."
                  : "कृपया प्रतीक्षा करें..."
                : mode === "signup"
                  ? lang === "en"
                    ? "Create account"
                    : "खाता बनाएँ"
                  : mode === "reset"
                    ? lang === "en"
                      ? "Send reset link"
                      : "रीसेट लिंक भेजें"
                    : lang === "en"
                      ? "Sign in"
                      : "लॉग इन करें"}
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>

            {mode === "signin" && (
              <button
                type="button"
                onClick={() => {
                  setMode("reset");
                  setError(null);
                  setMessage(null);
                }}
                className="cursor-pointer border-b border-rule-strong pb-0.5 text-[0.84rem] text-muted hover:text-ink"
              >
                {lang === "en" ? "Forgot password?" : "पासवर्ड भूल गए?"}
              </button>
            )}
            {mode === "reset" && (
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setMessage(null);
                }}
                className="cursor-pointer border-b border-rule-strong pb-0.5 text-[0.84rem] text-muted hover:text-ink"
              >
                {lang === "en" ? "Back to sign in" : "लॉग इन पर लौटें"}
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
