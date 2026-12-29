import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { expect, test } from "vitest";

test("document access follows ownership, grants and revocation", async () => {
  const db = new PGlite();
  const [owner, writer, stranger] = [randomUUID(), randomUUID(), randomUUID()];
  const asUser = (id: string) =>
    db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);

  try {
    // Stand in for Supabase's preinstalled roles and session identity.
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql as
        $$ select current_setting('request.jwt.claim.sub', true)::uuid $$;
      grant usage on schema auth to authenticated;
    `);
    await db.query("insert into auth.users values ($1), ($2), ($3)", [owner, writer, stranger]);
    await db.exec(readFileSync("supabase/migrations/202612290001_documents.sql", "utf8"));
    await db.exec("set role anon");
    await expect(db.query("select * from documents")).rejects.toMatchObject({ code: "42501" });
    await db.exec("set role authenticated");
    await asUser(owner);
    const { rows: [doc] } = await db.query<{id:string; owner_id:string}>(
      "insert into documents(title) values ('Notes') returning *",
    );
    expect(doc.owner_id).toBe(owner);
    const grant = (id: string) => db.query(
      "insert into document_shares(document_id,user_id) values ($1,$2)", [doc.id,id],
    );
    await expect(grant(owner)).rejects.toMatchObject({ code: "42501" });
    await grant(writer);
    await asUser(stranger);
    expect((await db.query("select * from documents")).rows).toHaveLength(0);
    expect((await db.query("select * from document_shares")).rows).toHaveLength(0);
    await expect(grant(stranger)).rejects.toMatchObject({ code: "42501" });
    await asUser(writer);
    expect((await db.query("select * from documents")).rows).toHaveLength(1);
    await expect(grant(stranger)).rejects.toMatchObject({ code: "42501" });
    await expect(db.query("update documents set title='Mine'")).rejects.toMatchObject({ code: "42501" });
    await expect(db.query("update documents set owner_id=auth.uid()")).rejects.toMatchObject({ code: "42501" });
    const save = () => db.query("update documents set content=$1 where revision=1 returning revision",
      [JSON.stringify({type:"doc",content:[{type:"paragraph",content:[{type:"text",text:"Hello"}]}]})]);
    expect((await save()).rows).toEqual([{ revision: 2 }]);
    expect((await save()).rows).toHaveLength(0);
    expect((await db.query("delete from document_shares")).affectedRows).toBe(0);
    await asUser(owner);
    expect((await db.query("update documents set title='New' returning revision")).rows).toEqual([{revision:3}]);
    expect((await db.query("delete from document_shares")).affectedRows).toBe(1);
    await asUser(writer);
    expect((await db.query("select * from documents")).rows).toHaveLength(0);
    expect((await db.query("update documents set content=content")).affectedRows).toBe(0);
  } finally {
    await db.close();
  }
}, 30000);
