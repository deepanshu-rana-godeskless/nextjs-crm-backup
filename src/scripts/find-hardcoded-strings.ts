/**
 * Script to find potential hardcoded strings in the codebase
 * Helps identify strings that should be moved to translation files
 *
 * Usage: npx ts-node --compiler-options '{"module":"CommonJS"}' src/scripts/find-hardcoded-strings.ts
 */

import fs from "fs";
import path from "path";

interface StringMatch {
  file: string;
  line: number;
  content: string;
  type: "jsx-text" | "attribute" | "placeholder" | "aria-label";
}

const IGNORE_PATTERNS = [
  "node_modules",
  ".next",
  "dist",
  ".git",
  ".env",
  "package.json",
  "tsconfig.json",
  "next.config",
  ".jpg",
  ".png",
  ".svg",
  ".gif",
  "messages/",
];

const COMMON_SINGLE_WORDS = [
  "and",
  "or",
  "the",
  "a",
  "an",
  "in",
  "on",
  "at",
  "to",
  "from",
  "by",
  "with",
  "as",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "should",
  "could",
  "may",
  "might",
  "must",
  "can",
  "not",
  "no",
  "yes",
  "ok",
  "true",
  "false",
  "null",
  "undefined",
];

function shouldIgnoreFile(filePath: string): boolean {
  return IGNORE_PATTERNS.some((pattern) => filePath.includes(pattern));
}

function isSuspiciousString(str: string): boolean {
  // Ignore very short strings
  if (str.trim().length < 3) return false;

  // Ignore common single words
  if (COMMON_SINGLE_WORDS.includes(str.trim().toLowerCase())) return false;

  // Ignore strings that look like code
  if (str.includes("{") || str.includes("}") || str.includes("$")) return false;

  // Ignore URLs
  if (str.includes("http") || str.includes("www") || str.includes(".com"))
    return false;

  // Ignore email-like patterns
  if (str.includes("@")) return false;

  // Ignore file paths
  if (str.includes("/") && str.includes(".")) return false;

  // Ignore version numbers and IDs
  if (/^\d+(\.\d+)*$/.test(str.trim())) return false;

  // Ignore hex colors and similar
  if (/^[#0-9a-f]{6,}$/i.test(str.trim())) return false;

  return true;
}

function findStringsInFile(filePath: string): StringMatch[] {
  const matches: StringMatch[] = [];

  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const lines = content.split("\n");

    // Pattern 1: JSX text content (>Text content<)
    const jsxTextPattern = />([^<>{}<>]+)<\//g;
    lines.forEach((line, lineNum) => {
      let match;
      while ((match = jsxTextPattern.exec(line)) !== null) {
        const str = match[1].trim();
        if (isSuspiciousString(str)) {
          matches.push({
            file: filePath,
            line: lineNum + 1,
            content: str,
            type: "jsx-text",
          });
        }
      }
    });

    // Pattern 2: String attributes (placeholder, title, alt, aria-label)
    const attrPatterns = [
      /placeholder=["']([^"']+)["']/g,
      /title=["']([^"']+)["']/g,
      /alt=["']([^"']+)["']/g,
      /aria-label=["']([^"']+)["']/g,
      /aria-placeholder=["']([^"']+)["']/g,
    ];

    lines.forEach((line, lineNum) => {
      attrPatterns.forEach((pattern) => {
        let match;
        while ((match = pattern.exec(line)) !== null) {
          const str = match[1].trim();
          if (isSuspiciousString(str)) {
            const type = pattern.source.includes("placeholder")
              ? "placeholder"
              : "attribute";
            matches.push({
              file: filePath,
              line: lineNum + 1,
              content: str,
              type: type as any,
            });
          }
        }
      });
    });

    // Pattern 3: Toast/alert messages
    const toastPattern = /toast\.(error|success|loading)\(["'`]([^"'`]+)["'`]/g;
    lines.forEach((line, lineNum) => {
      let match;
      while ((match = toastPattern.exec(line)) !== null) {
        const str = match[2].trim();
        if (isSuspiciousString(str)) {
          matches.push({
            file: filePath,
            line: lineNum + 1,
            content: str,
            type: "jsx-text",
          });
        }
      }
    });
  } catch (error) {
    // Silently skip files that can't be read
  }

  return matches;
}

function walkDir(dir: string): string[] {
  const files: string[] = [];

  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      if (shouldIgnoreFile(path.join(dir, entry.name))) continue;

      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        files.push(...walkDir(fullPath));
      } else if (
        entry.name.endsWith(".tsx") ||
        entry.name.endsWith(".ts") ||
        entry.name.endsWith(".jsx")
      ) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    // Silently skip directories that can't be read
  }

  return files;
}

function main() {
  const srcDir = path.join(__dirname, "..", "..");
  console.log("🔍 Scanning for hardcoded strings in:", srcDir);
  console.log("-------------------------------------------\n");

  const files = walkDir(srcDir);
  console.log(`📁 Found ${files.length} TypeScript/React files to scan\n`);

  const allMatches: StringMatch[] = [];

  files.forEach((file) => {
    const matches = findStringsInFile(file);
    allMatches.push(...matches);
  });

  // Deduplicate matches (same string content)
  const uniqueStrings = new Map<string, StringMatch[]>();
  allMatches.forEach((match) => {
    if (!uniqueStrings.has(match.content)) {
      uniqueStrings.set(match.content, []);
    }
    uniqueStrings.get(match.content)!.push(match);
  });

  console.log(`🎯 Found ${allMatches.length} potential hardcoded strings\n`);
  console.log(
    "📋 Top candidates for translation (by frequency):\n"
  );

  // Sort by frequency
  const sorted = Array.from(uniqueStrings.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 50);

  sorted.forEach(([str, matches], index) => {
    console.log(`${index + 1}. "${str}" (${matches.length} occurrences)`);
    matches.slice(0, 2).forEach((match) => {
      const relPath = path.relative(srcDir, match.file);
      console.log(`   📍 ${relPath}:${match.line}`);
    });
    if (matches.length > 2) {
      console.log(`   ... and ${matches.length - 2} more`);
    }
    console.log();
  });

  console.log("\n✅ Top candidates listed above");
  console.log(
    "📚 Use these to update your i18n/messages/*.json files\n"
  );
}

main();
