import { createServer } from "node:http";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { expect, test, vi } from "vitest";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { PATCH } from "@/app/api/documents/[id]/route";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) => value ? jar.set(name, value) : jar.delete(name),
  }),
}));

test("cookie login, owner-only rename, conditional save and logout", async () => {
  const user = { id: randomUUID(), email: "writer@example.com" };
  const id = randomUUID();
  const context = { params: Promise.resolve({ id }) };
  const updates: URL[] = [];
  const server = createServer((req, res) => {
    const url = new URL(req.url!, "http://localhost");
    res.setHeader("Content-Type", "application/json");
    if (url.pathname === "/auth/v1/token") {
      return res.end(JSON.stringify({
        access_token: "test-token", refresh_token: "test-refresh",
        token_type: "bearer", expires_in: 3600, user,
      }));
    }
    if (req.headers.authorization !== "Bearer test-token") {
      res.statusCode = 401;
      return res.end("{}");
    }
    if (url.pathname === "/auth/v1/user") return res.end(JSON.stringify(user));
    if (url.pathname === "/auth/v1/logout") return res.end("{}");
    if (req.method === "PATCH") {
      updates.push(url);
      return res.end("[]");
    }
    res.end(JSON.stringify([{ owner_id: randomUUID() }]));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("No test port");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:" + addr.port);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const request = (body: unknown, method = "POST") => new Request("http://localhost/api", {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });

    const response = await login(request({ email: user.email, password: "test" }));
    expect(await response.json()).toEqual(user);
    expect(jar.size).toBeGreaterThan(0);
    const rename = request({ title: "New", revision: 1 }, "PATCH");
    expect((await PATCH(rename, context)).status).toBe(403);
    expect(updates).toHaveLength(0);
    const content = { type: "doc", content: [{ type: "paragraph" }] };
    expect((await PATCH(request({ content, revision: 2 }, "PATCH"), context)).status).toBe(409);
    expect(updates[0].searchParams.get("revision")).toBe("eq.2");
    expect(updates[0].searchParams.get("id")).toBe("eq." + id);
    expect((await logout(request({}))).status).toBe(200);
    expect(jar.size).toBe(0);
  } finally {
    vi.unstubAllEnvs();
    server.close();
  }
});
