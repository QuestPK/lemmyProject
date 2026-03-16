import isBrowser from "./is-browser";

const showTranslateButtonStorageKey = "show_translate_button";
const googleLangMap = {
  en: "en",
  id: "id",
  ja: "ja",
  ko: "ko",
  zh: "zh-CN",
} as const;

export type SupportedTranslateLanguage = keyof typeof googleLangMap;

export const supportedTranslateLanguages: SupportedTranslateLanguage[] = [
  "en",
  "id",
  "ja",
  "ko",
  "zh",
];

export function getShowTranslateButtonPreference(): boolean {
  if (!isBrowser()) {
    return true;
  }

  return localStorage.getItem(showTranslateButtonStorageKey) !== "false";
}

export function setShowTranslateButtonPreference(show: boolean): void {
  if (!isBrowser()) {
    return;
  }

  localStorage.setItem(showTranslateButtonStorageKey, show.toString());
}

export async function translateTextWithGoogle(
  content: string,
  targetLanguage: SupportedTranslateLanguage,
): Promise<string> {
  if (!isBrowser()) {
    return content;
  }

  const text = content.trim();
  if (!text) {
    return "";
  }

  const target = googleLangMap[targetLanguage];
  const params = new URLSearchParams({
    client: "gtx",
    sl: "auto",
    tl: target,
    dt: "t",
    q: text,
  });

  const response = await fetch(
    `https://translate.googleapis.com/translate_a/single?${params.toString()}`,
  );

  if (!response.ok) {
    throw new Error("translate_request_failed");
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("translate_response_invalid");
  }

  const segments = data[0];
  if (!Array.isArray(segments)) {
    throw new Error("translate_response_invalid");
  }

  const translated = segments
    .map(segment => (Array.isArray(segment) ? segment[0] : ""))
    .join("")
    .trim();

  if (!translated) {
    throw new Error("translate_response_empty");
  }

  return translated;
}
