"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CarFiltersProps = {
  brands: string[];
};

export function CarFilters({ brands }: CarFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const condition = searchParams.get("condition") ?? "all";
  const brand = searchParams.get("brand") ?? "all";
  const q = searchParams.get("q") ?? "";

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    startTransition(() => {
      router.push(`/cars?${params.toString()}`);
    });
  }

  return (
    <div
      className={`grid gap-3 rounded-md border border-border/80 bg-card/70 p-4 sm:grid-cols-3 ${
        isPending ? "opacity-70" : ""
      }`}
    >
      <div className="space-y-1.5">
        <label htmlFor="brand" className="text-xs text-muted-foreground">
          品牌（優先）
        </label>
        <Select
          value={brand}
          onValueChange={(value) => update("brand", value ?? "all")}
        >
          <SelectTrigger id="brand" className="w-full bg-background/80">
            <SelectValue>
              {brand === "all" ? "全部品牌" : brand}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部品牌</SelectItem>
            {brands.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="condition" className="text-xs text-muted-foreground">
          車況
        </label>
        <Select
          value={condition}
          onValueChange={(value) => update("condition", value ?? "all")}
        >
          <SelectTrigger id="condition" className="w-full bg-background/80">
            <SelectValue>
              {condition === "new"
                ? "新車"
                : condition === "used"
                  ? "二手車"
                  : "全部"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="new">新車</SelectItem>
            <SelectItem value="used">二手車</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="q" className="text-xs text-muted-foreground">
          搜尋車款
        </label>
        <Input
          id="q"
          defaultValue={q}
          placeholder="例如 NMAX、CB400"
          className="bg-background/80"
          onChange={(event) => {
            const value = event.target.value.trim();
            const params = new URLSearchParams(searchParams.toString());
            if (!value) params.delete("q");
            else params.set("q", value);
            startTransition(() => {
              router.push(`/cars?${params.toString()}`);
            });
          }}
        />
      </div>
    </div>
  );
}
