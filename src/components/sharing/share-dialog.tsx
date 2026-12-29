"use client";
import { useRef, useState } from "react";
import { X, UserPlus } from "lucide-react";
import { message, request } from "@/lib/request";
import { Button } from "@/components/ui/button";
import "./sharing.css";

type Writer = { user_id: string; email: string };
export function ShareDialog({ id, title }: { id: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [writers, setWriters] = useState<Writer[]>();
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const url = "/api/documents/" + id + "/shares";

  async function refresh(action?: "grant" | "revoke", writer?: Writer) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (action === "grant") {
        await request(url, "POST", { email: input.current?.value.trim() });
        if (input.current) input.current.value = "";
        setNotice("Editing access granted.");
      } else if (action === "revoke" && writer) {
        await request(url + "/" + writer.user_id, "DELETE");
        setNotice("Access removed.");
        input.current?.focus();
      }
      setWriters(undefined);
      setWriters(await request<Writer[]>(url));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        className="share-trigger"
        aria-label="Share"
        onClick={() => {
          dialog.current?.showModal();
          input.current?.focus();
          void refresh();
        }}
      >
        <UserPlus size={17} />
        <span>Share</span>
      </button>
      <dialog
        className="share-dialog"
        ref={dialog}
        aria-labelledby="share-title"
        onClose={() => {
          if (input.current) input.current.value = "";
        }}
      >
        <div className="share-heading">
          <h2 id="share-title">Share document</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={19} />
          </button>
        </div>
        <p className="share-name">{title}</p>
        <p>
          Writers can edit the text. Only you can rename this document or change
          access.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void refresh("grant");
          }}
        >
          <label htmlFor="recipient">Writer’s email</label>
          <div>
            <input
              className="field"
              type="email"
              id="recipient"
              required
              maxLength={254}
              ref={input}
              readOnly={busy}
              placeholder="name@example.com"
            />
            <Button disabled={busy}>Grant access</Button>
          </div>
        </form>
        {error && <p role="alert">{error}</p>}
        <p role="status">{busy ? "Updating access…" : notice}</p>
        <h3>Writers</h3>
        {!writers && !busy && (
          <button onClick={() => refresh()}>Reload writers</button>
        )}
        {writers?.length === 0 && <p>Only you have access.</p>}
        {writers?.map((w) => (
          <div className="writer" key={w.user_id}>
            <span>{w.email}</span>
            <button
              disabled={busy}
              onClick={() => refresh("revoke", w)}
              aria-label={"Revoke access for " + w.email}
            >
              Revoke
            </button>
          </div>
        ))}
      </dialog>
    </>
  );
}
