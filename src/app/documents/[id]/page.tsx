"use client";
import Link from "next/link";
import { use, useState, useEffect } from "react";
import { Workspace, type Draft } from "@/components/editor/workspace";
import { request, message } from "@/lib/request";

export default function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [doc, open] = useState<Draft>(),
    [error, setError] = useState("");
  useEffect(() => {
    request<Draft>("/api/documents/" + encodeURIComponent(id))
      .then(open)
      .catch((e) => {
        if (message(e) === "Please sign in.") location.replace("/login");
        else setError(message(e));
      });
  }, [id]);
  if (!doc)
    return (
      <main className="p-12 text-center">
        {error ? (
          <>
            <p role="alert">{error}</p>
            <Link href="/documents">Back to documents</Link>
          </>
        ) : (
          <p role="status">Opening document…</p>
        )}
      </main>
    );
  return <Workspace key={doc.id} doc={doc} />;
}
