import { fetchApi } from "@/lib/api-utils";
import type { UpdateLanguagePayload, UpdateLanguageResponse } from "../types/components";

export async function updateUserLanguage(
  token: string,
  payload: UpdateLanguagePayload
): Promise<UpdateLanguageResponse> {
  return fetchApi<UpdateLanguageResponse>({
    endpoint: "/api/admin/update/language/",
    token,
    method: "POST",
    body: payload,
  });
}
