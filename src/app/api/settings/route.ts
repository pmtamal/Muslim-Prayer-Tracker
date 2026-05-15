import { NextResponse } from "next/server";
import { z } from "zod";
import { CALC_METHODS, MADHABS, updateSettings } from "@/lib/settings";

const schema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  calculationMethod: z.enum(CALC_METHODS),
  madhab: z.enum(MADHABS),
  timezone: z.string().min(1).max(64),
});

export async function PUT(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const settings = await updateSettings(parsed.data);
  return NextResponse.json({ settings });
}
