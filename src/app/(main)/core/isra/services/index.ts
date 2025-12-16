// src/app/(main)/core/isra/services/index.ts
import type { AskIsraResponse } from "../types/isra-response";
import { fetchApi } from "@/lib/api-utils";

/**
 * Ask ISRA AI a question and get a response.
 * @param token Bearer token for authentication
 * @param prompt The user's question or prompt
 * @param cookies Optional cookies string
 */
export async function askIsra(
  token: string,
  prompt: string,
  cookies?: string
): Promise<AskIsraResponse> {
  return fetchApi<AskIsraResponse>({
    endpoint: "/isra/ask/",
    token,
    method: "POST",
    body: { prompt },
    cookies,
  });
}