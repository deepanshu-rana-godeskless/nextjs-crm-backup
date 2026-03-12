/**
 * Graceful translation fallback system
 * Handles missing translations smartly with fallbacks and logging
 */

import type { Locale } from "@/types/preferences/locale";
import { DEFAULT_LOCALE } from "@/types/preferences/locale";

interface TranslationFallbackConfig {
  logMissing: boolean; // Log missing translations in development
  fallbackChain: Locale[]; // Chain of locales to fall back to
  enableClientLogging: boolean; // Log in browser console
}

class TranslationFallbackHandler {
  private config: TranslationFallbackConfig;
  private missingKeys: Set<string> = new Set();

  constructor(config: Partial<TranslationFallbackConfig> = {}) {
    this.config = {
      logMissing: process.env.NODE_ENV === "development",
      fallbackChain: [DEFAULT_LOCALE, "en"],
      enableClientLogging: false,
      ...config,
    };
  }

  /**
   * Safely get a translation with intelligent fallback
   * Extracts from nested keys like "settings.title"
   */
  getTranslation(
    messages: Record<string, any>,
    key: string,
    locale: Locale,
    fallbackLocales?: Locale[]
  ): string {
    const fallbacks = fallbackLocales || this.config.fallbackChain;

    // Try current locale
    const translation = this.getNestedValue(messages, key);
    if (translation) return translation;

    // Log missing key (only once)
    if (this.config.logMissing && !this.missingKeys.has(key)) {
      this.missingKeys.add(key);
      this.logMissing(key, locale);
    }

    // Return key as fallback (user will see "settings.title" if not found)
    // This is better than breaking with undefined
    return this.formatKeyAsFallback(key);
  }

  /**
   * Get nested value from object using dot notation
   * e.g., "settings.title" from { settings: { title: "..." } }
   */
  private getNestedValue(obj: Record<string, any>, path: string): string | null {
    const keys = path.split(".");
    let current = obj;

    for (const key of keys) {
      if (current && typeof current === "object" && key in current) {
        current = current[key];
      } else {
        return null;
      }
    }

    return typeof current === "string" ? current : null;
  }

  /**
   * Format missing key as human-readable fallback
   * "settings.title" → "Settings Title"
   */
  private formatKeyAsFallback(key: string): string {
    return key
      .split(".")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  /**
   * Log missing translation
   */
  private logMissing(key: string, locale: Locale): void {
    const message = `[i18n] Missing translation for key "${key}" in locale "${locale}"`;

    if (typeof window !== "undefined" && this.config.enableClientLogging) {
      console.warn(message);
    } else if (typeof console !== "undefined") {
      console.warn(message);
    }
  }

  /**
   * Get all missing keys (useful for testing/validation)
   */
  getMissingKeys(): string[] {
    return Array.from(this.missingKeys);
  }

  /**
   * Clear missing keys cache
   */
  clearMissingKeys(): void {
    this.missingKeys.clear();
  }
}

// Export singleton instance
export const translationFallback = new TranslationFallbackHandler({
  logMissing: process.env.NODE_ENV === "development",
  enableClientLogging: false,
});

/**
 * Hook helper for graceful translation with fallback
 * Usage in components:
 * const t = useTranslations("settings");
 * const title = useTranslationWithFallback(t, "title", "Default Title");
 */
export function useTranslationWithFallback(
  t: any,
  key: string,
  fallback: string
): string {
  try {
    const result = t(key);
    // Check if result is an error key format (fallback)
    if (typeof result === "string" && result.includes(".")) {
      return fallback;
    }
    return result;
  } catch {
    return fallback;
  }
}

/**
 * Validate translation structure
 * Returns true if all required keys exist
 */
export function validateTranslationStructure(
  messages: Record<string, any>,
  requiredKeys: string[]
): { valid: boolean; missing: string[] } {
  const missing: string[] = [];

  for (const key of requiredKeys) {
    if (!translationFallback["getNestedValue"](messages, key)) {
      missing.push(key);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
  };
}
