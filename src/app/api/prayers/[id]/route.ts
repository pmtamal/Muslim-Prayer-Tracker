import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { LOCATIONS, PRAYER_NAMES } from "@/lib/constants";

const updateSchema = z.object({
  name: z.enum(PRAYER_NAMES).optional(),
  location: z.enum(LOCATIONS).optional(),
  locationDetail: z.string().trim().max(120).nullable().optional(),
  prayedAt: z.coerce.date().optional(),
  onTime: z.boolean().optional(),
  inJamaah: z.boolean().optional(),
  isJumuah: z.boolean().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

function inferJumuah(name: string, location: string, prayedAt: Date) {
  return name === "DHUHR" && location === "MOSQUE" && prayedAt.getDay() === 5;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const existing = await prisma.prayer.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const merged = { ...existing, ...parsed.data };
  const inferred = inferJumuah(merged.name, merged.location, merged.prayedAt);
  const isJumuah = parsed.data.isJumuah ?? inferred;
  const inJamaah = isJumuah ? true : merged.inJamaah;

  const prayer = await prisma.prayer.update({
    where: { id },
    data: { ...parsed.data, isJumuah, inJamaah },
  });
  return NextResponse.json({ prayer });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const ok = await prisma.prayer
    .delete({ where: { id } })
    .then(() => true)
    .catch(() => false);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
