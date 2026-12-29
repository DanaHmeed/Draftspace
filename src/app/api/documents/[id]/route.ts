import { z } from "zod";
import { ApiError, handle, json, readBody, session } from "@/lib/api";
import { updateDocument } from "@/features/documents/schema";

type Context = { params: Promise<{ id: string }> };
const missing = () => new ApiError(404, "not_found", "Document unavailable.");

async function documentContext(context: Context) {
  const auth = await session();
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) throw missing();
  return { ...auth, id };
}

export function GET(request: Request, context: Context) {
  return handle(request, async () => {
    const { db, id, user } = await documentContext(context);
    const { data, error } = await db.from("documents").select().eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) throw missing();
    return json({ ...data, isOwner: data.owner_id === user.id });
  });
}

export function PATCH(request: Request, context: Context) {
  return handle(request, async () => {
    const { db, id, user } = await documentContext(context);
    const { revision, ...changes } = await readBody(request, updateDocument);
    const current = await db.from("documents").select("owner_id").eq("id", id).maybeSingle();
    if (current.error) throw current.error;
    if (!current.data) throw missing();
    if (changes.title !== undefined && current.data.owner_id !== user.id) {
      throw new ApiError(403, "forbidden", "Only the owner can rename this document.");
    }

    // Match the revision in the UPDATE itself so concurrent saves cannot both win.
    const { data, error } = await db.from("documents").update(changes)
      .eq("id", id).eq("revision", revision).select("id,title,revision,updated_at").maybeSingle();
    if (error) throw error;
    if (!data) throw new ApiError(409, "conflict", "Save failed. Keep a copy before reloading.");
    return json(data);
  });
}
