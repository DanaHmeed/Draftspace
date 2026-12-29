import { handle, json } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

export function POST(request: Request) {
  return handle(request, async () => {
    const db = await createClient();
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) throw error;
    return json({ signedOut: true });
  });
}
