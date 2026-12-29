import { z } from "zod";
import { ApiError, session } from "@/lib/api";

export async function ownerAccess(id: string) {
  const { db, user } = await session();
  const missing = new ApiError(404, "not_found", "Document unavailable.");
  if (!z.uuid().safeParse(id).success) throw missing;
  const { data, error } = await db
    .from("documents")
    .select("owner_id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw missing;
  if (data.owner_id !== user.id)
    throw new ApiError(403, "forbidden", "Only the owner can manage access.");
  return db;
}
