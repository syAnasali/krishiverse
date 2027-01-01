import type { Metadata, Viewport } from "next";
import {
  DM_Sans,
  IBM_Plex_Mono,
  Newsreader,
  Noto_Sans_Devanagari,
} from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { LanguageProvider } from "@/lib/i18n/context";
import { AuthProvider } from "@/lib/supabase/auth-context";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["400", "500"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600"],
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  weight: ["400", "500", "600"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "KrishiVerse | Farmer Field Almanac",
  description:
    "Free, bilingual (English & Hindi) rule-based farmer assistant for crop suitability, daily irrigation and manure care, weather-triggered disease warnings, safe storage, and profit planning.",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    title: "KrishiVerse",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f4ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-lang="en"
      className={`${newsreader.variable} ${dmSans.variable} ${notoDevanagari.variable} ${ibmPlexMono.variable} h-full`}
    >
      <body className="min-h-full bg-paper text-ink">
        <LanguageProvider>
          <AuthProvider>
            <ServiceWorkerRegister />
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
