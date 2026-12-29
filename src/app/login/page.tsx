"use client";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { message, request } from "@/lib/request";

export default function Login() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [visible, show] = useState(false);
  return (
    <main className="login">
      <section className="signin">
        <Brand />
        <form
          className="credentials"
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
          <h1 className="heading">Welcome back</h1>
          <p className="mt-3 mb-10 text-muted-foreground">
            Sign in to continue writing.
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
          <Button className="mt-7 h-12 w-full justify-between" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
            <ArrowRight size={18} />
          </Button>
        </form>
      </section>
      <aside aria-hidden="true" className="print">
        <svg viewBox="0 0 560 530" fill="var(--ink)">
          <defs>
            <filter id="grain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency=".61"
                numOctaves="3"
                stitchTiles="stitch"
              />
            </filter>
          </defs>
          <circle cx="351" cy="181" r="158" fill="var(--seal)" />
          <path d="M59 440h423l78 39H121z" />
          <path d="M92 237h369l26 186H64z" />
          <path fill="var(--paper)" d="M160 59q125 9 258-23l-19 217H176z" />
          <path fill="#e5dbbd" d="M160 59l16 194h223l2-25H190z" />
          <g transform="rotate(-5 270 120)">
            <path d="M201 100h103v8H201zm0 27h169v4H201zm0 13h153v4H201zm0 13h168v4H201zm0 13h127v4H201z" />
            <path d="M332 161h3v15h-3z" fill="var(--seal)" />
          </g>
          <path d="M49 217h458v12H49zM37 201h27v45H37zm457 0h26v45h-26zM87 205h382v13H87zm-7-13L28 143l6-6 55 45h43v12z" />
          <path d="M16 133l41 7-18 16-31-11z" />
          <path d="M92 220h371l-22 77H112z" fill="var(--ink)" />
          <path d="M136 225h283v9H136zm132-21h19v34h-19z" fill="var(--paper)" />
          <path d="M83 247h61q127 78 266 0h60l21 179H61z" fill="#317260" />
          <path d="M61 419h430v27H61zM112 312h330l19 96H93z" />
          <path d="M83 247l-22 172h23l19-172z" fill="#57907a" />
          <path d="M470 247l21 172h-23l-17-172z" fill="#19483e" />
          <path fill="var(--paper)" d="M250 291h54v7h-54z" />
          {[10, 9, 10].map((n, row) => (
            <g key={row}>
              {Array.from({ length: n }, (_, i) => (
                <rect
                  key={i}
                  x={277 + (i - n / 2) * 31 + 4}
                  y={321 + row * 21}
                  width="23"
                  height="14"
                  rx="4"
                  fill={row === 2 && i === 9 ? "var(--seal)" : "var(--paper)"}
                />
              ))}
            </g>
          ))}
          <rect
            x="173"
            y="386"
            width="208"
            height="13"
            rx="3"
            fill="var(--paper)"
          />
        </svg>
        <div className="grain" />
      </aside>
    </main>
  );
}
