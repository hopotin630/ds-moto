"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Car, CarCondition } from "@/lib/types";

type CarFormProps = {
  initial?: Car;
  mode: "create" | "edit";
};

const empty: Omit<Car, "id"> = {
  condition: "new",
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  price: 0,
  mileage: 0,
  fuel: "汽油",
  transmission: "",
  color: "",
  seats: 2,
  displacement: "",
  highlights: [],
  description: "",
  image: "",
  imageAlt: "",
};

export function CarForm({ initial, mode }: CarFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    ...(initial ?? { id: "", ...empty }),
    highlightsText: (initial?.highlights ?? []).join(", "),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "上傳失敗");
        return;
      }
      update("image", data.url);
      if (!form.imageAlt) {
        update("imageAlt", `${form.brand || "電單車"} ${form.model}`.trim());
      }
    } catch {
      setError("上傳失敗，請稍後再試");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      condition: form.condition as CarCondition,
      brand: form.brand,
      model: form.model,
      year: Number(form.year),
      price: Number(form.price),
      mileage: Number(form.mileage),
      fuel: form.fuel,
      transmission: form.transmission,
      color: form.color,
      seats: Number(form.seats),
      displacement: form.displacement,
      highlights: form.highlightsText
        .split(/[,，\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
      description: form.description,
      image: form.image,
      imageAlt: form.imageAlt || `${form.brand} ${form.model}`,
    };

    try {
      const res = await fetch(
        mode === "create" ? "/api/admin/cars" : `/api/admin/cars/${initial?.id}`,
        {
          method: mode === "create" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as Car & { error?: string };
      if (!res.ok) {
        setError(data.error || "儲存失敗");
        return;
      }
      router.push("/admin/cars");
      router.refresh();
    } catch {
      setError("儲存失敗，請稍後再試");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!initial?.id) return;
    if (!window.confirm("確定刪除此車款？")) return;
    const res = await fetch(`/api/admin/cars/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/admin/cars");
      router.refresh();
    } else {
      setError("刪除失敗");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>車況</Label>
          <Select
            value={form.condition}
            onValueChange={(value) =>
              update("condition", (value as CarCondition) || "new")
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {form.condition === "used" ? "二手車" : "新車"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">新車</SelectItem>
              <SelectItem value="used">二手車</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="year">年份</Label>
          <Input
            id="year"
            type="number"
            value={form.year}
            onChange={(e) => update("year", Number(e.target.value))}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="brand">品牌</Label>
          <Input
            id="brand"
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="model">車型</Label>
          <Input
            id="model"
            value={form.model}
            onChange={(e) => update("model", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">價格（HKD，0＝價格請查詢）</Label>
          <Input
            id="price"
            type="number"
            value={form.price}
            onChange={(e) => update("price", Number(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="mileage">里程（公里，0＝全新）</Label>
          <Input
            id="mileage"
            type="number"
            value={form.mileage}
            onChange={(e) => update("mileage", Number(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fuel">動力</Label>
          <Input
            id="fuel"
            value={form.fuel}
            onChange={(e) => update("fuel", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="transmission">變速箱</Label>
          <Input
            id="transmission"
            value={form.transmission}
            onChange={(e) => update("transmission", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="color">顏色</Label>
          <Input
            id="color"
            value={form.color}
            onChange={(e) => update("color", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="displacement">排氣／動力規格</Label>
          <Input
            id="displacement"
            value={form.displacement}
            onChange={(e) => update("displacement", e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="highlights">重點（用逗號分隔）</Label>
        <Input
          id="highlights"
          value={form.highlightsText}
          onChange={(e) => update("highlightsText", e.target.value)}
          placeholder="例如：原廠保養, ABS, 可試騎"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">說明</Label>
        <Textarea
          id="description"
          rows={4}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
        />
      </div>

      <div className="space-y-3 rounded-md border border-border bg-card p-4">
        <Label htmlFor="imageFile">車款照片</Label>
        <Input
          id="imageFile"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadImage(file);
          }}
        />
        <p className="text-xs text-muted-foreground">
          {uploading ? "上傳中…" : "也可直接貼圖片網址："}
        </p>
        <Input
          value={form.image}
          onChange={(e) => update("image", e.target.value)}
          placeholder="/uploads/... 或 https://..."
          required
        />
        {form.image ? (
          <div className="relative mt-2 aspect-video max-w-md overflow-hidden rounded-md border bg-mist">
            <Image
              src={form.image}
              alt={form.imageAlt || "預覽"}
              fill
              className="object-cover"
              unoptimized={form.image.startsWith("/") ? form.image.startsWith("/uploads/") : true}
            />
          </div>
        ) : null}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          disabled={saving || uploading}
          className="bg-signal text-signal-foreground hover:bg-signal/90"
        >
          {saving ? "儲存中…" : mode === "create" ? "新增車款" : "儲存變更"}
        </Button>
        {mode === "edit" ? (
          <Button type="button" variant="destructive" onClick={onDelete}>
            刪除
          </Button>
        ) : null}
      </div>
    </form>
  );
}
