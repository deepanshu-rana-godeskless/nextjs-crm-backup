// src/app/(main)/core/isra/services/index.ts
import type { AskIsraResponse } from "../types/isra-response";
import { fetchApi, getApiBaseUrl } from "@/lib/api-utils";
const baseUrl =getApiBaseUrl();
/**
 * Ask ISRA AI a question and get a response.
 * @param token Bearer token for authentication
 * @param prompt The user's question or prompt
 * @param cookies Optional cookies string
 */
export async function askIsraStream(
  token: string,
  prompt: string,
  mode?: string[]
): Promise<Response> {
  return fetch(`${baseUrl}/isra/ask/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ prompt, mode }),
  });
}