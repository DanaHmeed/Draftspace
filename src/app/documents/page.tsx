"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, Plus, Search, LogOut, Files } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { message, request } from "@/lib/request";

type Library = {
  userId: string;
  documents: {
    id: string;
    owner_id: string;
    title: string;
    updated_at: string;
  }[];
};
export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState<Library>(),
    [shared, select] = useState(false),
    [query, search] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    request<Library>("/api/documents")
      .then(setData)
      .catch((e) => {
        if (message(e) === "Please sign in.") location.replace("/login");
        else setError(message(e));
      });
  }, []);
  async function navigate(create: boolean) {
    setBusy(true);
    setError("");
    try {
      if (create) {
        const doc = await request<{ id: string }>("/api/documents", "POST", {});
        router.push("/documents/" + doc.id);
      } else {
        await request("/api/auth/logout", "POST");
        location.replace("/login");
      }
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  const rows = data?.documents.filter(
    (d) =>
      (d.owner_id !== data.userId) === shared &&
      d.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <header className="flex items-center justify-between border-b border-border bg-card px-5 py-4 sm:px-12">
        <Brand />
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => navigate(false)}
        >
          <LogOut size={16} />
          Sign out
        </Button>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-12 sm:py-20">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h1 className="text-3xl font-semibold tracking-tight">Documents</h1>
          <Button disabled={busy || !data} onClick={() => navigate(true)}>
            <Plus size={18} />
            New document
          </Button>
        </div>
        <div className="mt-10 mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-6">
            {["My documents", "Shared with me"].map((name, i) => (
              <button
                key={name}
                aria-pressed={shared === !!i}
                className="border-b-2 border-transparent py-3 text-sm font-medium text-muted-foreground aria-pressed:border-primary aria-pressed:text-primary"
                onClick={() => {
                  select(!!i);
                  search("");
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <label className="relative w-full sm:w-64">
            <Search
              size={17}
              className="absolute top-4 left-4 text-muted-foreground"
            />
            <input
              type="search"
              aria-label="Search documents"
              placeholder="Search documents"
              className="field pl-11"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>
        {error && (
          <p role="alert">
            {error} <button onClick={() => location.reload()}>Retry</button>
          </p>
        )}
        <div className="divide-y divide-border rounded-lg border border-border bg-card">
          {!data && !error && (
            <p className="p-10" role="status">
              Loading documents…
            </p>
          )}
          {rows?.map((d) => (
            <a
              key={d.id}
              href={"/documents/" + d.id}
              className="flex items-center gap-4 p-5 hover:bg-background"
            >
              <FileText className="shrink-0 text-primary" />
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:justify-between">
                <span className="truncate font-medium">{d.title}</span>
                <time
                  className="shrink-0 text-sm text-muted-foreground"
                  dateTime={d.updated_at}
                >
                  Edited{" "}
                  {new Date(d.updated_at).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </div>
            </a>
          ))}
          {rows?.length === 0 && (
            <div className="px-4 py-24 text-center">
              <Files size={38} className="mx-auto mb-5 text-primary" />
              <h2 className="text-xl font-semibold">
                {query
                  ? "No matching documents"
                  : shared
                    ? "Nothing shared yet"
                    : "Start your first draft"}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {query
                  ? "Try another title."
                  : shared
                    ? "Documents others share with you will appear here."
                    : "Choose New document to open a blank page."}
              </p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
