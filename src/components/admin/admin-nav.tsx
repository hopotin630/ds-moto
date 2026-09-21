"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "總覽" },
  { href: "/admin/todos", label: "To-do" },
  { href: "/admin/cars", label: "車款管理" },
  { href: "/admin/cars/new", label: "新增車款" },
  { href: "/admin/import", label: "匯入庫存表" },
  { href: "/admin/company", label: "公司資料" },
];

export function AdminNav() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="border-b border-border bg-asphalt text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="font-display text-xl">D&apos;S MOTO 後台</p>
          <p className="text-xs text-white/55">上傳車款與公司資料（本機儲存）</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                "border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/"
            className={cn(
              buttonVariants({ size: "sm", variant: "outline" }),
              "border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white",
            )}
          >
            看前台
          </Link>
          <button
            type="button"
            onClick={logout}
            className={cn(
              buttonVariants({ size: "sm" }),
              "bg-signal text-signal-foreground hover:bg-signal/90",
            )}
          >
            登出
          </button>
        </div>
      </div>
    </header>
  );
}
