
"use client";

import { useEffect, useState } from "react";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

import { changeLanguage, getLanguageList } from "./services";
import { authUtils } from "@/lib/auth-utils";
import { getLanguageCode, getPersonalInfo } from "./lib/lang-utils";
import { toastSuccess } from "@/components/ui/sonner";
import { setLanguage, strings, LanguageCode } from "@/config/locales/strings";

type Language = {
  code: LanguageCode;
  name: string;
};
const languageFlags: Record<LanguageCode, string> = {
  en: "🇬🇧",
  es: "🇪🇸",
  pt: "🇵🇹",
  de: "🇩🇪",
  fr: "🇫🇷",
};
export function LanguagePage() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [selectedLang, setSelectedLang] = useState<LanguageCode | undefined>();

  const cookiePersonalInfo = getPersonalInfo();
  const token = authUtils.getToken() || "";

  useEffect(() => {
    fetchLanguages();
  }, []);

  const fetchLanguages = async () => {
    try {
      const cookieLang = getLanguageCode();

      const resp = await getLanguageList(token);
      const languageList: Language[] = resp?.data || [];

      setLanguages(languageList);

      const defaultLang =
        languageList.find((l) => l.code === cookieLang) ||
        languageList[0];

      setSelectedLang(defaultLang?.code);
    } catch (error) {
      console.error("Failed to load languages", error);
    }
  };

  const handleChange = async (code: LanguageCode) => {
    const data = JSON.parse(cookiePersonalInfo);
    const agentEmail = data.agent_info.email;

    const payload = {
      user_email: agentEmail,
      language: code,
    };

    try {
      const response = await changeLanguage(payload, token);

      if (response.status) {
        setSelectedLang(code);

        document.cookie = `language_code=${code}; path=/`;

        setLanguage(code as any);

        window.dispatchEvent(new Event("language-change"));

        toastSuccess(response.data?.[0].msg);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Select
      value={selectedLang}
      onValueChange={(value) => handleChange(value as LanguageCode)}
    >
      <SelectTrigger className="w-full text-xs">
        <SelectValue placeholder="Language">
          {selectedLang ? (
            <span className="flex items-center gap-2">
              <span>{languageFlags[selectedLang]}</span>
              {strings.languages[selectedLang]}
            </span>
          ) : (
            "Language"
          )}
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        {languages.map((lang) => (
          <SelectItem key={lang.code} value={lang.code}>
            <span className="flex items-center gap-2">
              <span>{languageFlags[lang.code]}</span>
              {strings.languages[lang.code]}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}