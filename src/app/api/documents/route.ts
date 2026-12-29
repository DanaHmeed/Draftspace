import { handle, json, readBody, session } from "@/lib/api";
import { createDocument } from "@/features/documents/schema";

export function GET(request: Request) {
  return handle(request, async () => {
    const { db, user } = await session();
    const { data, error } = await db.from("documents")
      .select("id,title,owner_id,created_at,updated_at,revision")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return json({ userId: user.id, documents: data });
  });
}

export function POST(request: Request) {
  return handle(request, async () => {
    const { db } = await session();
    const input = await readBody(request, createDocument);
    const { data, error } = await db.from("documents").insert(input).select().single();
    if (error) throw error;
    return json(data, 201);
  });
}
