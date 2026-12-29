import { z } from "zod";
import { ApiError, handle, json, readBody } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

const credentials = z.strictObject({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(1).max(1024),
});

export function POST(request: Request) {
  return handle(request, async () => {
    const input = await readBody(request, credentials, 8192);
    const db = await createClient();
    const { data, error } = await db.auth.signInWithPassword(input);
    if (error?.status === 429) throw new ApiError(429, "rate_limit", "Please try again later.");
    if (error && (error.status ?? 0) >= 500) throw error;
    if (!data.user) throw new ApiError(401, "invalid_login", "Check your email and password.");
    return json({ id: data.user.id, email: data.user.email });
  });
}
