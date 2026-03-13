"use client";
import { useEffect, useState } from "react";
import { updateThemeMode } from "@/lib/theme-utils";
import { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { APP_CONFIG } from "@/config/app-config";
import { PreferencesStoreProvider } from "@/stores/preferences/preferences-provider";
import "./globals.css";
import { LanguageProvider } from "@/providers/language-provider";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Initialize themeMode and themePreset from localStorage (client only)
  const [themeMode, setThemeMode] = useState("light");
  const [themePreset, setThemePreset] = useState("default");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedThemeMode = localStorage.getItem("themeMode");
      const storedThemePreset = localStorage.getItem("themePreset");
      if (storedThemeMode) {
        setThemeMode(storedThemeMode as "light" | "dark");
        updateThemeMode(storedThemeMode as "light" | "dark");
      } else {
        updateThemeMode("light");
      }
      if (storedThemePreset) setThemePreset(storedThemePreset);

      // Sync themeMode and themePreset across tabs
      const handleStorage = (e: StorageEvent) => {
        if (e.key === "themeMode" && e.newValue) {
          setThemeMode(e.newValue as "light" | "dark");
          updateThemeMode(e.newValue as "light" | "dark");
        }
        if (e.key === "themePreset" && e.newValue) {
          setThemePreset(e.newValue);
        }
      };
      window.addEventListener("storage", handleStorage);
      return () => window.removeEventListener("storage", handleStorage);
    }
  }, []);

  return (
    <html
      lang="en"
      className={""}
      data-theme-preset={themePreset}
      suppressHydrationWarning
    >
      <body className={`${inter.className} min-h-screen antialiased`}>
        <LanguageProvider>
          <PreferencesStoreProvider themeMode={themeMode as "light" | "dark"} themePreset={themePreset as import("@/types/preferences/theme").ThemePreset}>
            {children}
            <Toaster />
          </PreferencesStoreProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
