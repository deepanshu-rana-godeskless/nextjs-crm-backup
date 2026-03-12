import type { Locale } from "@/types/preferences/locale";

export async function getMessages(locale: Locale) {
  try {
    return (await import(`./messages/${locale}.json`)).default;
  } catch {
    return (await import("./messages/en.json")).default;
  }
}
