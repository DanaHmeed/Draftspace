import { expect, test } from "vitest";
import { handle, json } from "@/lib/api";

test("accepts the public host but rejects another origin", async () => {
  const post = (origin: string) =>
    handle(
      new Request("http://localhost:3194/api/auth/login", {
        method: "POST",
        headers: { host: "127.0.0.1:3194", origin },
      }),
      async () => json({ ok: true }),
    );
  expect((await post("http://127.0.0.1:3194")).status).toBe(200);
  expect((await post("http://other.example")).status).toBe(403);
});
