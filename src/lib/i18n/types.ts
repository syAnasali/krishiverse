export type Lang = "en" | "hi";

export interface LocalizedText {
  en: string;
  hi: string;
}

export function pickText(text: LocalizedText, lang: Lang): string {
  return text[lang];
}
