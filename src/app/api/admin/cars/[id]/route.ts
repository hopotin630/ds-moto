import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteCar, getCarById, upsertCar } from "@/lib/content";
import type { Car, CarCondition } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const car = await getCarById(id);
  if (!car) return NextResponse.json({ error: "找不到車款" }, { status: 404 });
  return NextResponse.json(car);
}

export async function PUT(request: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const existing = await getCarById(id);
  if (!existing) {
    return NextResponse.json({ error: "找不到車款" }, { status: 404 });
  }

  const body = (await request.json()) as Partial<Car>;
  const condition: CarCondition =
    body.condition === "used" ? "used" : "new";

  const car: Car = {
    ...existing,
    ...body,
    id,
    condition,
    brand: (body.brand ?? existing.brand).trim(),
    model: (body.model ?? existing.model).trim(),
    year: Number(body.year ?? existing.year),
    price: Number(body.price ?? existing.price),
    mileage: Number(body.mileage ?? existing.mileage),
    fuel: (body.fuel ?? existing.fuel).trim(),
    transmission: (body.transmission ?? existing.transmission).trim(),
    color: (body.color ?? existing.color).trim(),
    seats: Number(body.seats ?? existing.seats),
    displacement: (body.displacement ?? existing.displacement).trim(),
    highlights: Array.isArray(body.highlights)
      ? body.highlights.map(String).filter(Boolean)
      : existing.highlights,
    description: (body.description ?? existing.description).trim(),
    image: (body.image ?? existing.image).trim(),
    imageAlt: (body.imageAlt ?? existing.imageAlt).trim(),
  };

  await upsertCar(car);
  return NextResponse.json(car);
}

export async function DELETE(_request: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const ok = await deleteCar(id);
  if (!ok) return NextResponse.json({ error: "找不到車款" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
