import { z } from "zod";
import { ApiError, handle, json, readBody } from "@/lib/api";
import { ownerAccess } from "@/features/sharing/access";

type Context = { params: Promise<{ id: string }> };
export function GET(req: Request, ctx: Context) {
  return handle(req, async () => {
    const { id } = await ctx.params;
    const db = await ownerAccess(id);
    const { data, error } = await db.rpc("list_writers", { target: id });
    if (error) throw error;
    return json(data);
  });
}
export function POST(req: Request, ctx: Context) {
  return handle(req, async () => {
    const { id } = await ctx.params;
    const db = await ownerAccess(id);
    const { email } = await readBody(
      req,
      z.strictObject({ email: z.string().trim().max(254).pipe(z.email()) }),
      2048,
    );
    const { data, error } = await db.rpc("grant_writer", {
      target: id,
      recipient: email,
    });
    if (error) throw error;
    if (data === "missing")
      throw new ApiError(
        404,
        "unknown_user",
        "No verified Draftspace account uses that email.",
      );
    if (data === "owner")
      throw new ApiError(400, "owner", "You already own this document.");
    return json({ granted: true });
  });
}
