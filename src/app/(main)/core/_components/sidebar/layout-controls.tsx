"use client";

import { MessagesSquare, Settings } from "lucide-react";
import  IsraLogo  from "../../../../../../public/assets/isra-logo.png";
import { IsraSheet } from "../../isra/components/views/isra-sheet";
import { useEffect } from "react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { updateContentLayout, updateNavbarStyle } from "@/lib/layout-utils";
import { updateThemeMode, updateThemePreset } from "@/lib/theme-utils";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import type { SidebarVariant, SidebarCollapsible, ContentLayout, NavbarStyle } from "@/types/preferences/layout";
import { THEME_PRESET_OPTIONS, type ThemePreset, type ThemeMode } from "@/types/preferences/theme";
import { LOCALE_OPTIONS, type Locale } from "@/types/preferences/locale";
import { authUtils } from "@/lib/auth-utils";
import { setLanguageCodeToCookie } from "../../settings/lib/profile-utils";
import { updateUserLanguage } from "./services";
import { toast } from "sonner";
import { toastSuccess, toastError } from "@/components/ui/sonner";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { BroadcastLayer } from "../../broadcast/BroadcastLayer";

type LayoutControlsProps = {
  readonly variant: SidebarVariant;
  readonly collapsible: SidebarCollapsible;
  readonly contentLayout: ContentLayout;
  readonly navbarStyle: NavbarStyle;
};

export function LayoutControls(props: LayoutControlsProps) {
  const [isIsraSheetOpen, setIsraSheetOpen] = React.useState(false);
  const { variant, collapsible, contentLayout, navbarStyle } = props;

  const t = useTranslations("settings");
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);
  const themePreset = usePreferencesStore((s) => s.themePreset);
  const setThemePreset = usePreferencesStore((s) => s.setThemePreset);
  const setContentLayout = usePreferencesStore((s) => s.setContentLayout);
  const setVariant = usePreferencesStore((s) => s.setVariant);
  const setCollapsible = usePreferencesStore((s) => s.setCollapsible);
  const setNavbarStyle = usePreferencesStore((s) => s.setNavbarStyle);
  const locale = usePreferencesStore((s) => s.locale);
  const setLocale = usePreferencesStore((s) => s.setLocale);
  const [isLanguageUpdating, setIsLanguageUpdating] = React.useState(false);
  const [isBroadcastOpen, setBroadcastOpen] = React.useState(false);

  const handleLanguageChange = async (newLocale: string) => {
    const token = authUtils.getToken();
    const user = authUtils.getUser();
    if (!token || !user?.email) return;

    setIsLanguageUpdating(true);
    const toastId = toast.loading(t("updatingLanguage"));

    try {
      const response = await updateUserLanguage(token, {
        user_email: user.email,
        language: newLocale as Locale,
      });

      toast.dismiss(toastId);

      if (response.status) {
        toastSuccess(t("languageUpdated"));
        setLocale(newLocale as Locale);
        setLanguageCodeToCookie(newLocale);
        localStorage.setItem("language_code", newLocale);
      } else {
        toastError(t("languageUpdateFailed"));
      }
    } catch {
      toast.dismiss(toastId);
      toastError(t("languageUpdateFailed"));
    } finally {
      setIsLanguageUpdating(false);
    }
  };

  const handleValueChange = async (key: string, value: any) => {
    if (key === "theme_mode") {
      updateThemeMode(value);
      setThemeMode(value as ThemeMode);
      if (typeof window !== 'undefined') {
        localStorage.setItem('themeMode', value);
      }
    }

    if (key === "theme_preset") {
      updateThemePreset(value);
      setThemePreset(value as ThemePreset);
      if (typeof window !== 'undefined') {
        localStorage.setItem('themePreset', value);
      }
    }

    if (key === "content_layout") {
      updateContentLayout(value);
      setContentLayout(value);
    }

    if (key === "navbar_style") {
      updateNavbarStyle(value);
      setNavbarStyle(value);
    }

    if (key === "sidebar_variant") {
      setVariant(value);
    }

    if (key === "sidebar_collapsible") {
      setCollapsible(value);
    }
  };

  // Sync theme mode and preset with localStorage and across tabs
  useEffect(() => {
    // On mount, initialize from localStorage
    const storedThemeMode = typeof window !== 'undefined' ? localStorage.getItem('themeMode') : null;
    const storedThemePreset = typeof window !== 'undefined' ? localStorage.getItem('themePreset') : null;
    if (storedThemeMode && storedThemeMode !== themeMode) {
      setThemeMode(storedThemeMode as ThemeMode);
      updateThemeMode(storedThemeMode as ThemeMode);
    }
    if (storedThemePreset && storedThemePreset !== themePreset) {
      setThemePreset(storedThemePreset as ThemePreset);
      updateThemePreset(storedThemePreset as ThemePreset);
    }

    // Listen for changes in localStorage from other tabs
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'themeMode' && e.newValue && e.newValue !== themeMode) {
        setThemeMode(e.newValue as ThemeMode);
        updateThemeMode(e.newValue as ThemeMode);
      }
      if (e.key === 'themePreset' && e.newValue && e.newValue !== themePreset) {
        setThemePreset(e.newValue as ThemePreset);
        updateThemePreset(e.newValue as ThemePreset);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [themeMode, themePreset, setThemeMode, setThemePreset]);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        className="flex items-center gap-2 px-3 py-2 cursor-pointer"
        onClick={() => setIsraSheetOpen(true)}
      >
        <Image
          src="/fieldlink/assets/isra-logo.png"
          alt="fieldlink"
          width={20}
          height={20}
        />

        <span className="font-medium text-sm">Ask ISRA</span>
      </Button>
      <Button
        variant="outline"
        className="flex items-center gap-2 px-3 py-2 cursor-pointer"
        onClick={() => setBroadcastOpen(true)}
      >
        <MessagesSquare className="!w-5 !h-5" />
      </Button>
      <Popover>
        <PopoverTrigger asChild>
          <Button size="icon" className="cursor-pointer">
            <Settings />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end">
          <div className="flex flex-col gap-5">
            <div className="space-y-1.5">
              <h4 className="text-sm leading-none font-medium">{t("title")}</h4>
              <p className="text-muted-foreground text-xs">{t("description")}</p>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium">{t("language")}</Label>
                <Select
                  value={locale}
                  onValueChange={handleLanguageChange}
                  disabled={isLanguageUpdating}
                >
                  <SelectTrigger size="sm" className="w-full text-xs">
                    <SelectValue placeholder={t("language")} />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCALE_OPTIONS.map((loc) => (
                      <SelectItem key={loc.value} className="text-xs" value={loc.value}>
                        <span>{loc.flag}</span>
                        {loc.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium">{t("preset")}</Label>
                <Select value={themePreset} onValueChange={(value) => handleValueChange("theme_preset", value)}>
                  <SelectTrigger size="sm" className="w-full text-xs">
                    <SelectValue placeholder={t("preset")} />
                  </SelectTrigger>
                  <SelectContent>
                    {THEME_PRESET_OPTIONS.map((preset) => (
                      <SelectItem key={preset.value} className="text-xs" value={preset.value}>
                        <span
                          className="size-2.5 rounded-full"
                          style={{
                            backgroundColor: themeMode === "dark" ? preset.primary.dark : preset.primary.light,
                          }}
                        />
                        {preset.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium">{t("mode")}</Label>
                <ToggleGroup
                  className="w-full"
                  size="sm"
                  variant="outline"
                  type="single"
                  value={themeMode}
                  onValueChange={(value) => handleValueChange("theme_mode", value)}
                >
                  <ToggleGroupItem className="text-xs" value="light" aria-label="Toggle light">
                    {t("light")}
                  </ToggleGroupItem>
                  <ToggleGroupItem className="text-xs" value="dark" aria-label="Toggle dark">
                    {t("dark")}
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium">{t("sidebarVariant")}</Label>
                <ToggleGroup
                  className="w-full"
                  size="sm"
                  variant="outline"
                  type="single"
                  value={variant}
                  onValueChange={(value) => handleValueChange("sidebar_variant", value)}
                >
                  <ToggleGroupItem className="text-xs" value="inset" aria-label="Toggle inset">
                    {t("inset")}
                  </ToggleGroupItem>
                  <ToggleGroupItem className="text-xs" value="sidebar" aria-label="Toggle sidebar">
                    {t("sidebar")}
                  </ToggleGroupItem>
                  <ToggleGroupItem className="text-xs" value="floating" aria-label="Toggle floating">
                    {t("floating")}
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium">{t("navbarStyle")}</Label>
                <ToggleGroup
                  className="w-full"
                  size="sm"
                  variant="outline"
                  type="single"
                  value={navbarStyle}
                  onValueChange={(value) => handleValueChange("navbar_style", value)}
                >
                  <ToggleGroupItem className="text-xs" value="sticky" aria-label="Toggle sticky">
                    {t("sticky")}
                  </ToggleGroupItem>
                  <ToggleGroupItem className="text-xs" value="scroll" aria-label="Toggle scroll">
                    {t("scroll")}
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium">{t("sidebarCollapsible")}</Label>
                <ToggleGroup
                  className="w-full"
                  size="sm"
                  variant="outline"
                  type="single"
                  value={collapsible}
                  onValueChange={(value) => handleValueChange("sidebar_collapsible", value)}
                >
                  <ToggleGroupItem className="text-xs" value="icon" aria-label="Toggle icon">
                    {t("icon")}
                  </ToggleGroupItem>
                  <ToggleGroupItem className="text-xs" value="offcanvas" aria-label="Toggle offcanvas">
                    {t("offcanvas")}
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium">{t("contentLayout")}</Label>
                <ToggleGroup
                  className="w-full"
                  size="sm"
                  variant="outline"
                  type="single"
                  value={contentLayout}
                  onValueChange={(value) => handleValueChange("content_layout", value)}
                >
                  <ToggleGroupItem className="text-xs" value="centered" aria-label="Toggle centered">
                    {t("centered")}
                  </ToggleGroupItem>
                  <ToggleGroupItem className="text-xs" value="full-width" aria-label="Toggle full-width">
                    {t("fullWidth")}
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <IsraSheet open={isIsraSheetOpen} onOpenChange={setIsraSheetOpen} />
      <BroadcastLayer open={isBroadcastOpen} onOpenChange={setBroadcastOpen} />
    </div>
  );
}
