"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BookOpen,
  CalendarCheck2,
  Compass,
  IndianRupee,
  Package,
  User,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { UI_COPY } from "@/lib/i18n/ui";
import { useAuth } from "@/lib/supabase/auth-context";
import { AiMark } from "./AiMark";
import { ScrollFurrowBar } from "./ScrollFurrowBar";

const NAV_ITEMS = [
  {
    href: "/",
    label: UI_COPY.nav.home,
    shortLabel: UI_COPY.nav.home,
    Icon: BookOpen,
  },
  {
    href: "/recommend",
    label: UI_COPY.nav.recommend,
    shortLabel: UI_COPY.nav.recommendShort,
    Icon: Compass,
  },
  {
    href: "/dashboard",
    label: UI_COPY.nav.dashboard,
    shortLabel: UI_COPY.nav.dashboard,
    Icon: CalendarCheck2,
  },
  {
    href: "/storage",
    label: UI_COPY.nav.storage,
    shortLabel: UI_COPY.nav.storage,
    Icon: Package,
  },
  {
    href: "/profit",
    label: UI_COPY.nav.profit,
    shortLabel: UI_COPY.nav.profit,
    Icon: IndianRupee,
  },
] as const;

function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="animate-sway shrink-0 text-forest"
    >
      <path
        d="M4 19c4-1 7.5-4.5 9.5-10.5C15 5 17.5 3.5 20 3.5c0 4.5-1.5 9-5 12.2C12 18.4 8 19.6 4 19Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M4 19c4.5-3.5 8-7.5 11.5-12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const { user, loading: authLoading, syncLangChange } = useAuth();

  function handleLangSwitch(next: "en" | "hi") {
    setLang(next);
    syncLangChange(next);
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      {/* Slim editorial top bar */}
      <header className="sticky top-0 z-30 border-b border-rule bg-paper">
        <ScrollFurrowBar />
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-ink transition-opacity hover:opacity-80"
          >
            <BrandMark />
            <span className="font-serif text-[1.15rem] font-medium tracking-tight leading-none">
              {t(UI_COPY.brand.name)}
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-4 text-[0.875rem] transition-colors ${
                    active
                      ? "font-medium text-forest"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {t(item.label)}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-forest"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right controls: mobile Ask AI icon + minimal account link + underlined language switch */}
          <div className="flex items-center gap-3.5 sm:gap-4">
            <Link
              href="/ask"
              aria-current={isRouteActive(pathname, "/ask") ? "page" : undefined}
              aria-label="AI"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[0.78rem] font-medium tracking-[0.04em] transition-colors ${
                isRouteActive(pathname, "/ask")
                  ? "bg-forest text-card"
                  : "bg-ochre text-card hover:bg-[#8c480d]"
              }`}
            >
              <AiMark className="h-[14px] w-[14px]" />
              <span>{t(UI_COPY.nav.ask)}</span>
            </Link>

            <Link
              href={user ? "/account" : "/login"}
              aria-current={
                isRouteActive(pathname, user ? "/account" : "/login")
                  ? "page"
                  : undefined
              }
              aria-label={
                user
                  ? lang === "hi"
                    ? "खाता"
                    : "Account"
                  : lang === "hi"
                  ? "साइन इन"
                  : "Sign in"
              }
              className={`flex items-center gap-1.5 border-b-[1.5px] pb-0.5 text-[0.8125rem] transition-colors ${
                isRouteActive(pathname, user ? "/account" : "/login")
                  ? "border-forest font-medium text-ink"
                  : "border-transparent text-muted hover:text-ink"
              } ${authLoading ? "opacity-60" : ""}`}
            >
              <User className="h-[15px] w-[15px]" strokeWidth={1.6} />
              <span className="hidden sm:inline">
                {user
                  ? lang === "hi"
                    ? "खाता"
                    : "Account"
                  : lang === "hi"
                  ? "साइन इन"
                  : "Sign in"}
              </span>
            </Link>

            <div
              role="group"
              aria-label="Language"
              className="flex items-center gap-2 text-[0.8125rem] tabular"
            >
              <button
                type="button"
                onClick={() => handleLangSwitch("en")}
                aria-pressed={lang === "en"}
                className={`cursor-pointer border-b-[1.5px] pb-0.5 transition-colors ${
                  lang === "en"
                    ? "border-forest font-medium text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                EN
              </button>
              <span aria-hidden="true" className="text-rule-strong">
                /
              </span>
              <button
                type="button"
                onClick={() => handleLangSwitch("hi")}
                aria-pressed={lang === "hi"}
                className={`cursor-pointer border-b-[1.5px] pb-0.5 transition-colors ${
                  lang === "hi"
                    ? "border-forest font-medium text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                हि
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main page canvas (Home opts into full-bleed hero with internal container) */}
      <main
        className={
          pathname === "/"
            ? "w-full flex-1 pb-24 md:pb-14"
            : "mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 lg:px-10 md:pb-14"
        }
      >
        {children}
      </main>

      {/*Quiet hairline footer*/}
      <footer className="mb-20 border-t border-rule md:mb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-[0.78rem] leading-relaxed text-muted sm:flex-row sm:items-start sm:justify-between sm:gap-8 sm:px-6 lg:px-10">
          <p className="max-w-2xl">{t(UI_COPY.footer.disclaimer)}</p>
          <p className="shrink-0 text-subtle">{t(UI_COPY.footer.weatherCredit)}</p>
        </div>
      </footer>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map(({ href, shortLabel, Icon }) => {
            const active = isRouteActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[0.7rem] transition-colors ${
                  active ? "font-medium text-forest" : "text-muted"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 top-[-1px] h-[2px] bg-forest"
                  />
                )}
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2 : 1.5} />
                <span className="truncate">{t(shortLabel)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
