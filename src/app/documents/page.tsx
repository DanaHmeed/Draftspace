"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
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
    return () => { current = false; };
  }, [shared]);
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
        <button disabled={busy} onClick={() => navigate(false)}>
          <LogOut size={16} />
          Sign out
        </button>
      </header>
      <main className="index">
        <div className="index-head">
          <h1 className="heading">Documents</h1>
          <Button disabled={busy || !data} onClick={() => navigate(true)}>
            <Plus size={18} />
            New document
          </Button>
        </div>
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
