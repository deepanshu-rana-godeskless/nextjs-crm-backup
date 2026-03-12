/**
 * Script to validate translation files
 * Checks for:
 * - Missing keys across locales
 * - Empty translations
 * - Unused keys
 *
 * Usage: npx ts-node --compiler-options '{"module":"CommonJS"}' src/scripts/validate-translations.ts
 */

import fs from "fs";
import path from "path";

interface TranslationKeys {
  [locale: string]: Set<string>;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    totalKeys: number;
    emptyTranslations: number;
    missingInLocales: number;
  };
}

function flattenObject(
  obj: any,
  prefix = ""
): {
  [key: string]: string;
} {
  const result: { [key: string]: string } = {};

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;

      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        Object.assign(result, flattenObject(value, newKey));
      } else {
        result[newKey] = value;
      }
    }
  }

  return result;
}

function validateTranslations(): ValidationResult {
  const messagesDir = path.join(__dirname, "..", "i18n", "messages");
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    stats: {
      totalKeys: 0,
      emptyTranslations: 0,
      missingInLocales: 0,
    },
  };

  if (!fs.existsSync(messagesDir)) {
    result.errors.push(`Messages directory not found: ${messagesDir}`);
    result.isValid = false;
    return result;
  }

  const files = fs.readdirSync(messagesDir).filter((f) => f.endsWith(".json"));

  if (files.length === 0) {
    result.errors.push("No translation files found");
    result.isValid = false;
    return result;
  }

  console.log(`📚 Found ${files.length} translation files\n`);

  const allTranslations: { [locale: string]: { [key: string]: string } } = {};

  // Load all translations
  files.forEach((file) => {
    const locale = file.replace(".json", "");
    const filePath = path.join(messagesDir, file);

    try {
      const raw = fs.readFileSync(filePath, "utf-8");
      const data = JSON.parse(raw);
      allTranslations[locale] = flattenObject(data);
      console.log(`✅ Loaded ${locale}: ${Object.keys(allTranslations[locale]).length} keys`);
    } catch (error) {
      result.errors.push(
        `Failed to parse ${file}: ${error instanceof Error ? error.message : String(error)}`
      );
      result.isValid = false;
    }
  });

  // Get reference locale (English)
  const refLocale = "en";
  if (!allTranslations[refLocale]) {
    result.errors.push(`Reference locale '${refLocale}' not found`);
    result.isValid = false;
    return result;
  }

  const refKeys = new Set(Object.keys(allTranslations[refLocale]));
  result.stats.totalKeys = refKeys.size;

  console.log(`\n🔍 Validating against reference locale: ${refLocale}\n`);

  // Check each locale
  for (const locale in allTranslations) {
    if (locale === refLocale) continue;

    const localeKeys = new Set(Object.keys(allTranslations[locale]));
    const translations = allTranslations[locale];

    // Check for missing keys
    const missingKeys = Array.from(refKeys).filter((k) => !localeKeys.has(k));
    if (missingKeys.length > 0) {
      result.errors.push(
        `${locale}: Missing ${missingKeys.length} keys: ${missingKeys.slice(0, 3).join(", ")}...`
      );
      result.isValid = false;
      result.stats.missingInLocales += missingKeys.length;
    }

    // Check for extra keys
    const extraKeys = Array.from(localeKeys).filter((k) => !refKeys.has(k));
    if (extraKeys.length > 0) {
      result.warnings.push(
        `${locale}: ${extraKeys.length} extra keys not in reference: ${extraKeys.slice(0, 3).join(", ")}...`
      );
    }

    // Check for empty translations
    let emptyCount = 0;
    for (const key of refKeys) {
      const value = translations[key];
      if (!value || value.trim() === "") {
        emptyCount++;
        if (emptyCount <= 3) {
          result.warnings.push(`${locale}: Empty translation for key "${key}"`);
        }
      }
    }
    if (emptyCount > 3) {
      result.warnings.push(`${locale}: ... and ${emptyCount - 3} more empty translations`);
    }
    result.stats.emptyTranslations += emptyCount;
  }

  return result;
}

function main() {
  console.log("🔐 Translation File Validator\n");
  console.log("========================================\n");

  const result = validateTranslations();

  if (result.errors.length > 0) {
    console.log("❌ ERRORS:\n");
    result.errors.forEach((err) => console.log(`  • ${err}`));
  }

  if (result.warnings.length > 0) {
    console.log("\n⚠️  WARNINGS:\n");
    result.warnings.forEach((warn) => console.log(`  • ${warn}`));
  }

  console.log("\n📊 STATISTICS:\n");
  console.log(`  Total Keys: ${result.stats.totalKeys}`);
  console.log(`  Empty Translations: ${result.stats.emptyTranslations}`);
  console.log(`  Missing in Locales: ${result.stats.missingInLocales}`);

  console.log("\n========================================\n");

  if (result.isValid) {
    console.log("✅ All translations are valid!\n");
    process.exit(0);
  } else {
    console.log("❌ Validation failed. Please fix the errors above.\n");
    process.exit(1);
  }
}

main();
