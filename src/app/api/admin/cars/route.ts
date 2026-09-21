import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCars, upsertCar } from "@/lib/content";
import { slugifyId } from "@/lib/format";
import type { Car, CarCondition } from "@/lib/types";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json(await getCars());
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await request.json()) as Partial<Car>;
  if (!body.brand?.trim() || !body.model?.trim()) {
    return NextResponse.json({ error: "請填寫品牌與車型" }, { status: 400 });
  }

  const year = Number(body.year) || new Date().getFullYear();
  const condition: CarCondition =
    body.condition === "used" ? "used" : "new";

  const car: Car = {
    id: body.id?.trim() || slugifyId(body.brand, body.model, year),
    condition,
    brand: body.brand.trim(),
    model: body.model.trim(),
    year,
    price: Number(body.price) || 0,
    mileage: Number(body.mileage) || 0,
    fuel: body.fuel?.trim() || "汽油",
    transmission: body.transmission?.trim() || "",
    color: body.color?.trim() || "",
    seats: Number(body.seats) || 2,
    displacement: body.displacement?.trim() || "",
    highlights: Array.isArray(body.highlights)
      ? body.highlights.map(String).filter(Boolean)
      : String(body.highlights || "")
          .split(/[,，\n]/)
          .map((item) => item.trim())
          .filter(Boolean),
    description: body.description?.trim() || "",
    image: body.image?.trim() || "",
    imageAlt: body.imageAlt?.trim() || `${body.brand} ${body.model}`,
  };

  if (!car.image) {
    return NextResponse.json({ error: "請上傳或填寫車款圖片" }, { status: 400 });
  }

  await upsertCar(car);
  return NextResponse.json(car, { status: 201 });
}
