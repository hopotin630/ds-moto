import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-start justify-center px-4 py-16 sm:px-6">
      <p className="text-xs tracking-[0.24em] text-muted-foreground uppercase">
        404
      </p>
      <h1 className="mt-2 font-display text-4xl">找不到這個頁面</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        車款可能已下架，或網址有誤。您可以回到目錄繼續瀏覽。
      </p>
      <Link
        href="/cars"
        className={cn(
          buttonVariants(),
          "mt-6 bg-signal text-signal-foreground hover:bg-signal/90",
        )}
      >
        回到車款目錄
      </Link>
    </div>
  );
}
