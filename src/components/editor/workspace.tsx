"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ListItem } from "@tiptap/extension-list";
import { ArrowLeft, Check } from "lucide-react";
import { request, message, RequestError } from "@/lib/request";
import { Button } from "@/components/ui/button";
import { Toolbar } from "./toolbar";
import { ShareDialog } from "@/components/sharing/share-dialog";
import "./editor.css";

export type Draft = {
  id: string;
  title: string;
  content: JSONContent;
  revision: number;
  isOwner: boolean;
};

const extensions = [
  StarterKit.configure({
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
    listItem: false,
    heading: { levels: [1, 2, 3] },
    trailingNode: false,
  }),
  ListItem.extend({ content: "paragraph+" }),
];

export function Workspace({ doc }: { doc: Draft }) {
  const [title, setTitle] = useState(doc.title);
  const [blocked, setBlocked] = useState(false);
  const [status, setStatus] = useState("Saved"),
    [error, setError] = useState("");
  const pending = useRef({
    version: 0,
    saved: 0,
    revision: doc.revision,
    busy: false,
    title: doc.title,
  });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function changed() {
    const state = pending.current;
    state.version++;
    if (blocked) return;
    if (!state.busy) setStatus("Unsaved");
    setError("");
    clearTimeout(timer.current);
    timer.current = setTimeout(save, 800);
  }
  const editor = useEditor({
    extensions,
    content: doc.content,
    immediatelyRender: false,
    onUpdate: changed,
    editorProps: {
      attributes: {
        "aria-label": "Document content",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
  });

  async function save() {
    const state = pending.current;
    if (blocked || !editor || state.busy || state.version === state.saved)
      return;
    clearTimeout(timer.current);
    if (!state.title.trim()) {
      setStatus("Unsaved");
      setError("Enter a title to save.");
      return;
    }
    state.busy = true;
    setStatus("Saving…");
    setError("");
    const version = state.version;
    try {
      const result = await request<{ revision: number; title: string }>(
        "/api/documents/" + doc.id,
        "PATCH",
        {
          revision: state.revision,
          ...(doc.isOwner ? { title: state.title } : {}),
          content: editor.getJSON(),
        },
      );
      state.revision = result.revision;
      state.saved = version;
      if (state.version === version) {
        setStatus("Saved");
        state.title = result.title;
        setTitle(result.title);
      } else {
        setStatus("Unsaved");
        clearTimeout(timer.current);
        timer.current = setTimeout(save, 800);
      }
    } catch (e) {
      clearTimeout(timer.current);
      setStatus("Save failed");
      if (
        e instanceof RequestError &&
        [401, 403, 404, 409].includes(e.status)
      ) {
        setBlocked(true);
        setError(
          e.status === 409
            ? "A newer version exists. Download your text before reloading."
            : "Access lost. Download your text before leaving this page.",
        );
      } else setError(message(e));
    } finally {
      state.busy = false;
    }
  }
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (pending.current.version !== pending.current.saved) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("beforeunload", warn);
    };
  }, []);
  return (
    <main
      onKeyDown={(e) => {
        if (
          !(e.target as HTMLElement).closest("dialog") &&
          (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === "s"
        ) {
          e.preventDefault();
          void save();
        }
      }}
    >
      <header className="desk sticky top-0 z-10">
        <div className="desk-head">
          <Link
            onNavigate={(event) => {
              const { version, saved } = pending.current;
              if (
                version !== saved &&
                !window.confirm("Leave without saving your changes?")
              )
                event.preventDefault();
            }}
            href="/documents"
            aria-label="Back to documents"
            className="return"
          >
            <ArrowLeft size={18} />
            <span>Documents</span>
          </Link>
          <input
            className="doc-title"
            aria-label="Document title"
            readOnly={!doc.isOwner}
            value={title}
            maxLength={120}
            onChange={(e) => {
              pending.current.title = e.target.value;
              setTitle(e.target.value);
              changed();
            }}
          />
          {!doc.isOwner && <span className="text-xs">Shared</span>}
          <span role="status" className="save-state">
            {status === "Saved" && (
              <Check className="hidden sm:block" size={16} />
            )}
            {status}
          </span>
          {!blocked && (
            <Button
              onClick={save}
              disabled={!editor || status === "Saving…" || status === "Saved"}
            >
              {error ? "Retry" : "Save"}
            </Button>
          )}
          {doc.isOwner && <ShareDialog id={doc.id} title={title} />}
        </div>
        {editor && <Toolbar editor={editor} />}
        {error && (
          <p className="px-5 text-center" role="alert">
            {error}
            {blocked && (
              <button
                className="ml-3 underline"
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = URL.createObjectURL(
                    new Blob([editor?.getText() ?? ""], {
                      type: "text/plain;charset=utf-8",
                    }),
                  );
                  link.download = (title.trim() || "Draft") + ".txt";
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
                }}
              >
                Download text
              </button>
            )}
          </p>
        )}
      </header>
      <EditorContent editor={editor} className="paper" />
    </main>
  );
}
