import { z } from "zod";

const schema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  key: z.string().trim().regex(/^sb_publishable_[A-Za-z0-9_-]+$/),
});

// Validate on first use so the static preview can build before provisioning.
export function getSupabaseConfig() {
  const config = schema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });

  if (!config.success) {
    throw new Error("Check the Supabase URL and publishable key in the environment.");
  }
  return config.data;
}
