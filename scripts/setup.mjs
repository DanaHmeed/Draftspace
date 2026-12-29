import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";

const { DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
const project = url && new URL(url).hostname.split(".")[0];

async function migrate() {
  if (!DATABASE_URL || !project) throw new Error("Missing database settings");
  const target = new URL(DATABASE_URL);
  if (target.username !== "postgres." + project || !target.hostname.endsWith(".pooler.supabase.com")
    || target.port === "6543" || target.search) {
    throw new Error("Use the matching session pooler URL without query options");
  }
  const db = new pg.Client({ connectionString: DATABASE_URL, ssl: true, connectionTimeoutMillis: 10000 });
  try {
    await db.connect();
    const files = ["202612290001_documents.sql", "202612290002_sharing.sql"];
    for (const file of process.argv[3] === "--sharing-only" ? files.slice(1) : files) {
      const sql = await readFile(new URL("../supabase/migrations/" + file, import.meta.url), "utf8");
      await db.query(sql);
      console.log("Migration committed", file);
    }
  } finally {
    await db.end();
  }
}

async function seed() {
  if (!key?.startsWith("sb_secret_") || !/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url)) {
    throw new Error("Missing hosted project URL or server secret");
  }
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const path = ".env.reviewers";
  const roles = ["owner", "writer"];
  let credentials;
  try {
    credentials = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    credentials = roles.map(role => ({
      email: role + "-" + randomBytes(5).toString("hex") + "@example.com",
      password: randomBytes(22).toString("base64url"),
    }));
    await writeFile(path, JSON.stringify(credentials, null, 2), { flag: "wx", mode: 0o600 });
  }
  for (const user of credentials) {
    const { error } = await admin.auth.admin.createUser({ ...user, email_confirm: true });
    if (error && error.code !== "email_exists") throw error;
    const client = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } });
    const login = await client.auth.signInWithPassword(user);
    if (login.error) throw login.error;
    const result = await client.from("documents").select("id").limit(0);
    if (result.error) throw result.error;
    await client.auth.signOut({ scope: "local" });
  }
  console.log("Both reviewer accounts verified. Credentials are in .env.reviewers.");
}

const task = process.argv[2];
try {
  if (task === "migrate") await migrate();
  else if (task === "seed") await seed();
  else throw new Error("Unknown task");
} catch (error) {
  console.error("Setup failed. Check project settings and credentials.", error.code ?? error.name);
  process.exitCode = 1;
}
