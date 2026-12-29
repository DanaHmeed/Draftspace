import { z } from "zod";
import { ApiError, handle, json } from "@/lib/api";
import { ownerAccess } from "@/features/sharing/access";

export function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string; userId: string }> },
) {
  return handle(req, async () => {
    const { id, userId } = await ctx.params;
    const db = await ownerAccess(id);
    if (!z.uuid().safeParse(userId).success)
      throw new ApiError(400, "invalid_id", "Invalid recipient.");
    const { error } = await db
      .from("document_shares")
      .delete()
      .eq("document_id", id)
      .eq("user_id", userId);
    if (error) throw error;
    return json({ revoked: true });
  });
}
