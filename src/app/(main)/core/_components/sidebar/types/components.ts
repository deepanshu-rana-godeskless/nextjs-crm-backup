import type { Locale } from "@/types/preferences/locale";

export interface UpdateLanguagePayload {
  user_email: string;
  language: Locale;
}

export interface UpdateLanguageResponse {
  status: boolean;
  data: {
    msg: string;
    success_code: number;
  }[];
  error: Record<string, unknown>;
}
