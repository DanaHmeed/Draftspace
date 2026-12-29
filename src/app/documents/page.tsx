"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { importText } from "@/features/documents/import-text";
import {
  ArrowUpRight,
  Upload,
  Plus,
  Search,
  LogOut,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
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
  const picker = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [data, setData] = useState<Library>(),
    [shared, select] = useState(false),
    [query, search] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    request<Library>("/api/documents")
      .then((library) => {
        if (current) {
          setData(library);
          setError("");
        }
      })
      .catch((e) => {
        if (!current) return;
        if (message(e) === "Please sign in.") location.replace("/login");
        else setError(message(e));
      });
    return () => {
      current = false;
    };
  }, [shared]);
  async function navigate(action: "create" | "logout" | File) {
    const importingFile = typeof action !== "string";
    setImporting(importingFile);
    setImportError("");
    setBusy(true);
    setError("");
    try {
      if (action !== "logout") {
        const draft = importingFile ? await importText(action) : {};
        const doc = await request<{ id: string }>(
          "/api/documents",
          "POST",
          draft,
        );
        router.push("/documents/" + doc.id);
      } else {
        await request("/api/auth/logout", "POST");
        location.replace("/login");
      }
    } catch (e) {
      if (importingFile) setImportError(message(e));
      else setError(message(e));
      setImporting(false);
      setBusy(false);
    }
  }
  const [oldest, sort] = useState(false);
  const rows = data?.documents.filter(
    (d) =>
      (d.owner_id !== data.userId) === shared &&
      d.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  if (oldest) rows?.reverse();
  return (
    <div className="library">
      <header className="mast">
        <Brand />
        <button disabled={busy} onClick={() => navigate("logout")}>
          <LogOut size={16} />
          Sign out
        </button>
      </header>
      <main className="index">
        <div className="index-head">
          <h1 className="heading">Documents</h1>
          <div className="flex max-w-[330px] flex-wrap items-center gap-2 sm:justify-end">
            <input
              ref={picker}
              type="file"
              accept=".txt"
              hidden
              aria-label="Text file"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void navigate(file);
              }}
            />
            <Button
              variant="outline"
              disabled={busy || !data}
              onClick={() => picker.current?.click()}
              aria-describedby="import-limits"
            >
              <Upload size={16} />
              {importing ? "Importing…" : "Import .txt"}
            </Button>
            <Button disabled={busy || !data} onClick={() => navigate("create")}>
              <Plus size={18} />
              New document
            </Button>
            <p
              id="import-limits"
              className="basis-full text-xs text-muted-foreground sm:text-right"
            >
              UTF-8 text · 256 KiB max · Up to 10,000 lines
            </p>
          </div>
        </div>
        {importError && <p role="alert">{importError}</p>}
        <div className="filters">
          <div className="sections">
            {["My documents", "Shared with me"].map((name, i) => (
              <button
                key={name}
                aria-pressed={shared === !!i}
                onClick={() => {
                  select(!!i);
                  search("");
                }}
              >
                {name}{" "}
                <span>
                  {
                    data?.documents.filter(
                      (d) => (d.owner_id !== data.userId) === !!i,
                    ).length
                  }
                </span>
              </button>
            ))}
          </div>
          <label>
            <Search size={17} />
            <input
              type="search"
              aria-label="Search documents"
              placeholder="Search titles"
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
        {!data && !error && <p role="status">Loading documents…</p>}
        {rows && rows.length > 0 && (
          <>
            <div className="entry columns">
              <span>Title</span>
              <button onClick={() => sort(!oldest)} title="Reverse date order">
                Last edited{" "}
                {oldest ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
              </button>
            </div>
            {rows.map((d) => (
              <a key={d.id} className="entry" href={"/documents/" + d.id}>
                <span>{d.title}</span>
                <time dateTime={d.updated_at}>
                  {new Date(d.updated_at).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
                <ArrowUpRight size={18} />
              </a>
            ))}
          </>
        )}
        {rows?.length === 0 && (
          <section className="empty">
            <h2>
              {query
                ? "No matching documents"
                : shared
                  ? "Nothing shared yet"
                  : "Start your first draft"}
            </h2>
            <p>
              {query
                ? "Try another title."
                : shared
                  ? "Documents others share with you will appear here."
                  : "Choose New document to open a blank page."}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
