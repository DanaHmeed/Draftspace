"use client";
import { useState } from "react";
import { ArrowRight, MousePointer2, Eye, EyeOff } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { message, request } from "@/lib/request";

export default function Login() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [visible, show] = useState(false);
  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-2">
      <section className="flex flex-col p-7 sm:p-12">
        <Brand />
        <form
          className="mx-auto my-auto w-full max-w-sm py-14"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              await request(
                "/api/auth/login",
                "POST",
                Object.fromEntries(new FormData(e.currentTarget)),
              );
              location.replace("/documents");
            } catch (err) {
              setError(message(err));
              setBusy(false);
            }
          }}
        >
          <h1 className="text-4xl font-semibold tracking-tight">
            Welcome back
          </h1>
          <p className="mt-3 mb-10 text-muted-foreground">
            Sign in to your Draftspace workspace.
          </p>
          <label htmlFor="email">Email address</label>
          <input
            className="field mt-2 mb-6"
            type="email"
            id="email"
            name="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <label htmlFor="password">Password</label>
          <div className="relative mt-2">
            <input
              className="field pr-12"
              id="password"
              name="password"
              placeholder="Enter your password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              required
            />
            <button
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground"
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => show(!visible)}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          <Button className="mt-7 h-12 w-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
            <ArrowRight size={18} />
          </Button>
        </form>
      </section>
      <aside aria-hidden className="art hidden lg:grid">
        <div className="sheet">
          <div className="mb-8 flex gap-2">
            <i />
            <i />
            <i />
          </div>
          <div className="font-serif text-5xl leading-tight">
            The next
            <br />
            <span className="relative bg-accent">
              chapter.
              <MousePointer2 className="absolute -right-5 -bottom-5 size-9 fill-primary text-card" />
              <span className="absolute -right-16 -bottom-10 rounded-lg bg-primary px-3 py-1 font-sans text-sm text-card">
                Maya
              </span>
            </span>
          </div>
          <div className="lines" />
        </div>
      </aside>
    </main>
  );
}
