import { notFound, redirect } from "next/navigation";
import { CarForm } from "@/components/admin/car-form";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCarById } from "@/lib/content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function AdminEditCarPage({ params }: PageProps) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const { id } = await params;
  const car = await getCarById(id);
  if (!car) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="font-display text-3xl">編輯車款</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {car.brand} {car.model}
        </p>
      </div>
      <CarForm mode="edit" initial={car} />
    </div>
  );
}
