import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function handle(request: Request, run: () => Promise<Response>) {
  try {
    if (request.method !== "GET") {
      const origin = request.headers.get("origin");
      const url = new URL(request.url);
      // Next can reconstruct the URL using its internal listening address.
      const expected = url.protocol + "//" + (request.headers.get("host") ?? url.host);
      if ((origin && origin !== expected) ||
          request.headers.get("sec-fetch-site") === "cross-site") {
        throw new ApiError(403, "forbidden", "Use the same site for this request.");
      }
    }
    return await run();
  } catch (error) {
    if (error instanceof ApiError) {
      return json({ error: { code: error.code, message: error.message } }, error.status);
    }
    console.error("API request failed", error instanceof Error ? error.name : "Unknown error");
    return json({ error: { code: "server_error", message: "Request failed. Please retry." } }, 500);
  }
}

export async function session() {
  const db = await createClient();
  const { data, error } = await db.auth.getUser();
  if (error && (error.status ?? 0) >= 500) throw error;
  if (!data.user) throw new ApiError(401, "unauthorized", "Please sign in.");
  return { db, user: data.user };
}

export async function readBody<T>(request: Request, schema: z.ZodType<T>, limit = 3500000) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new ApiError(415, "unsupported_type", "Send application/json.");
  }
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  while (reader) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new ApiError(413, "too_large", "Request exceeds the size limit.");
    }
    text += decoder.decode(value, { stream: true });
  }

  let body: unknown;
  try {
    body = JSON.parse(text + decoder.decode());
  } catch {
    throw new ApiError(400, "invalid_json", "Send valid JSON.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiError(400, "invalid_input", "Check the submitted fields.");
  return result.data;
}
