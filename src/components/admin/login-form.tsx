"use client";

import { useState } from "react";

export function AdminLoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loginWith(value: string) {
    const trimmed = value.trim();
    if (!trimmed) {
      setError("請先輸入密碼。");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: trimmed }),
      });

      if (!res.ok) {
        setError("密碼錯誤。請輸入：dsmoto");
        setLoading(false);
        return;
      }

      // Hard navigation so the session cookie is applied reliably.
      window.location.assign("/admin");
    } catch {
      setError("登入失敗，請重新整理後再試。");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void loginWith(password);
      }}
      className="mx-auto w-full max-w-sm space-y-4 rounded-md border border-border bg-card p-6 shadow-sm"
    >
      <div>
        <h1 className="font-display text-2xl">後台登入</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          請輸入密碼後按「進入後台」。
          <br />
          預設密碼是{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
            dsmoto
          </code>
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium">
          密碼
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-[#333] focus:ring-2 focus:ring-[#333]/30"
          placeholder="請輸入 dsmoto"
        />
      </div>

      {error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="h-10 w-full rounded-md bg-signal text-sm font-medium text-signal-foreground transition hover:bg-signal/90 disabled:opacity-60"
      >
        {loading ? "登入中…" : "進入後台"}
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => {
          setPassword("dsmoto");
          void loginWith("dsmoto");
        }}
        className="h-10 w-full rounded-md border border-border bg-background text-sm transition hover:bg-muted disabled:opacity-60"
      >
        一鍵使用預設密碼登入
      </button>
    </form>
  );
}
