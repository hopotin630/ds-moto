"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError("密碼錯誤，請再試一次。");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("登入失敗，請稍後再試。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto w-full max-w-sm space-y-4 rounded-md border border-border bg-card p-6"
    >
      <div>
        <h1 className="font-display text-2xl">後台登入</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          預設密碼：<code className="text-foreground">dsmoto</code>
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">密碼</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoFocus
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-signal text-signal-foreground hover:bg-signal/90"
      >
        {loading ? "登入中…" : "進入後台"}
      </Button>
    </form>
  );
}
