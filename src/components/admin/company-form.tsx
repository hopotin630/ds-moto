"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Company } from "@/lib/types";

export function CompanyForm({ initial }: { initial: Company }) {
  const router = useRouter();
  const [form, setForm] = useState({
    ...initial,
    hoursText: initial.hours
      .map((item) => `${item.days}|${item.time}`)
      .join("\n"),
    notesText: initial.notes.join("\n"),
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const hours = form.hoursText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [days, ...rest] = line.split("|");
        return { days: days.trim(), time: rest.join("|").trim() || "" };
      });

    const payload: Company = {
      name: form.name,
      englishName: form.englishName,
      tagline: form.tagline,
      phone: form.phone,
      phoneHref: form.phoneHref,
      whatsapp: form.whatsapp,
      whatsappHref:
        form.whatsappHref ||
        (form.whatsapp
          ? `https://wa.me/852${String(form.whatsapp).replace(/\D/g, "")}`
          : ""),
      email: form.email,
      emailHref: form.emailHref,
      address: form.address,
      mapUrl: form.mapUrl,
      mapLat: Number(form.mapLat) || 22.3201939,
      mapLng: Number(form.mapLng) || 114.1642441,
      about: form.about,
      hours,
      notes: form.notesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch("/api/admin/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as Company & { error?: string };
      if (!res.ok) {
        setError(data.error || "儲存失敗");
        return;
      }
      setMessage("已儲存，前台會立即更新。");
      router.refresh();
    } catch {
      setError("儲存失敗，請稍後再試");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">店名</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">電話</Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="whatsapp">WhatsApp</Label>
          <Input
            id="whatsapp"
            value={form.whatsapp}
            onChange={(e) => update("whatsapp", e.target.value)}
            placeholder="5687 2636"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="tagline">標語</Label>
          <Input
            id="tagline"
            value={form.tagline}
            onChange={(e) => update("tagline", e.target.value)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address">地址</Label>
          <Input
            id="address"
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="mapUrl">地圖連結</Label>
          <Input
            id="mapUrl"
            value={form.mapUrl}
            onChange={(e) => update("mapUrl", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="mapLat">地圖緯度</Label>
          <Input
            id="mapLat"
            type="number"
            step="any"
            value={form.mapLat}
            onChange={(e) => update("mapLat", Number(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="mapLng">地圖經度</Label>
          <Input
            id="mapLng"
            type="number"
            step="any"
            value={form.mapLng}
            onChange={(e) => update("mapLng", Number(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email（可留空）</Label>
          <Input
            id="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="about">關於我們</Label>
        <Textarea
          id="about"
          rows={4}
          value={form.about}
          onChange={(e) => update("about", e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="hours">營業時間（每行：星期|時間）</Label>
        <Textarea
          id="hours"
          rows={4}
          value={form.hoursText}
          onChange={(e) => update("hoursText", e.target.value)}
          placeholder={"週一至週五|10:00 – 19:00\n週六|10:00 – 18:00"}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">備註（每行一則）</Label>
        <Textarea
          id="notes"
          rows={3}
          value={form.notesText}
          onChange={(e) => update("notesText", e.target.value)}
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-signal">{message}</p> : null}

      <Button
        type="submit"
        disabled={saving}
        className="bg-signal text-signal-foreground hover:bg-signal/90"
      >
        {saving ? "儲存中…" : "儲存公司資料"}
      </Button>
    </form>
  );
}
