import { AdminNav } from "@/components/admin/admin-nav";
import { isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      {(await isAdminAuthenticated()) ? <AdminNav /> : null}
      <div className="flex-1">{children}</div>
    </div>
  );
}
