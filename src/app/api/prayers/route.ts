import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { LOCATIONS, PRAYER_NAMES } from "@/lib/constants";

const prayerNameSchema = z.enum(PRAYER_NAMES);
const locationSchema = z.enum(LOCATIONS);

const createSchema = z.object({
  name: prayerNameSchema,
  location: locationSchema,
  locationDetail: z.string().trim().max(120).optional().nullable(),
  prayedAt: z.coerce.date(),
  onTime: z.boolean().default(true),
  inJamaah: z.boolean().default(false),
  isJumuah: z.boolean().optional(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

function inferJumuah(name: string, location: string, prayedAt: Date) {
  return name === "DHUHR" && location === "MOSQUE" && prayedAt.getDay() === 5;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const name = url.searchParams.get("name");
  const location = url.searchParams.get("location");
  const onTime = url.searchParams.get("onTime");

  const where: Record<string, unknown> = {};
  if (from || to) {
    const range: Record<string, Date> = {};
    if (from) range.gte = new Date(from);
    if (to) range.lte = new Date(to);
    where.prayedAt = range;
  }
  if (name && prayerNameSchema.safeParse(name).success) where.name = name;
  if (location && locationSchema.safeParse(location).success) where.location = location;
  if (onTime === "true" || onTime === "false") where.onTime = onTime === "true";

  const prayers = await prisma.prayer.findMany({
    where,
    orderBy: { prayedAt: "desc" },
    take: 500,
  });
  return NextResponse.json({ prayers });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const inferred = inferJumuah(
    parsed.data.name,
    parsed.data.location,
    parsed.data.prayedAt,
  );
  const isJumuah = parsed.data.isJumuah ?? inferred;
  const inJamaah = isJumuah ? true : parsed.data.inJamaah;
  const prayer = await prisma.prayer.create({
    data: { ...parsed.data, isJumuah, inJamaah },
  });
  return NextResponse.json({ prayer }, { status: 201 });
}
