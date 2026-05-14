import { endOfDay, startOfDay } from "date-fns";
import { prisma } from "@/lib/prisma";
import {
  LOCATIONS,
  PRAYER_NAMES,
  type LocationValue,
  type PrayerNameValue,
} from "@/lib/constants";

export type HistoryFilters = {
  from?: string;
  to?: string;
  name?: string;
  location?: string;
  onTime?: string;
};

export async function getPrayersFiltered(filters: HistoryFilters) {
  const where: Record<string, unknown> = {};

  if (filters.from || filters.to) {
    const range: Record<string, Date> = {};
    if (filters.from) range.gte = startOfDay(new Date(filters.from));
    if (filters.to) range.lte = endOfDay(new Date(filters.to));
    where.prayedAt = range;
  }

  if (filters.name && (PRAYER_NAMES as readonly string[]).includes(filters.name)) {
    where.name = filters.name as PrayerNameValue;
  }
  if (filters.location && (LOCATIONS as readonly string[]).includes(filters.location)) {
    where.location = filters.location as LocationValue;
  }
  if (filters.onTime === "true" || filters.onTime === "false") {
    where.onTime = filters.onTime === "true";
  }

  return prisma.prayer.findMany({
    where,
    orderBy: { prayedAt: "desc" },
    take: 500,
  });
}

export async function getPrayersInRange(from: Date, to: Date) {
  return prisma.prayer.findMany({
    where: { prayedAt: { gte: from, lte: to } },
    orderBy: { prayedAt: "asc" },
  });
}

export async function getTodayPrayers(now: Date = new Date()) {
  return getPrayersInRange(startOfDay(now), endOfDay(now));
}

export type TodaySlot = {
  name: PrayerNameValue;
  prayer: Awaited<ReturnType<typeof getTodayPrayers>>[number] | null;
};

export async function getTodaySlots(now: Date = new Date()): Promise<TodaySlot[]> {
  const prayers = await getTodayPrayers(now);
  return PRAYER_NAMES.map((name) => ({
    name,
    prayer: prayers.find((p) => p.name === name) ?? null,
  }));
}
