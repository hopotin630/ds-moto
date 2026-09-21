import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCompany, saveCompany } from "@/lib/content";
import type { Company } from "@/lib/types";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json(await getCompany());
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await request.json()) as Company;
  if (!body.name?.trim() || !body.phone?.trim() || !body.address?.trim()) {
    return NextResponse.json({ error: "請填寫店名、電話與地址" }, { status: 400 });
  }

  const phone = body.phone.trim();
  const email = (body.email || "").trim();
  const company: Company = {
    ...body,
    name: body.name.trim(),
    englishName: body.englishName?.trim() || body.name.trim(),
    tagline: body.tagline?.trim() || "",
    phone,
    phoneHref: body.phoneHref?.trim() || `tel:+852${phone.replace(/\D/g, "")}`,
    whatsapp: (body.whatsapp || "").trim(),
    whatsappHref:
      body.whatsappHref?.trim() ||
      (body.whatsapp
        ? `https://wa.me/852${String(body.whatsapp).replace(/\D/g, "")}`
        : ""),
    email,
    emailHref: email ? `mailto:${email}` : "",
    address: body.address.trim(),
    mapUrl: body.mapUrl?.trim() || "",
    mapLat: Number(body.mapLat) || 22.3201939,
    mapLng: Number(body.mapLng) || 114.1642441,
    about: body.about?.trim() || "",
    hours: Array.isArray(body.hours) ? body.hours : [],
    notes: Array.isArray(body.notes) ? body.notes : [],
  };

  await saveCompany(company);
  return NextResponse.json(company);
}
