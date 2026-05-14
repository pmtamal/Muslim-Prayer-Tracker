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

export type DayBucket = {
  date: Date;
  byPrayer: Record<PrayerNameValue, { done: boolean; onTime: boolean; inJamaah: boolean }>;
  doneCount: number;
};

export async function getDailyBuckets(from: Date, to: Date): Promise<DayBucket[]> {
  const prayers = await prisma.prayer.findMany({
    where: { prayedAt: { gte: from, lte: to } },
    orderBy: { prayedAt: "asc" },
  });

  const byDay = new Map<string, DayBucket>();

  const dayCount = Math.floor((to.getTime() - from.getTime()) / 86_400_000) + 1;
  for (let i = 0; i < dayCount; i++) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const key = dateKey(d);
    byDay.set(key, {
      date: d,
      byPrayer: emptyByPrayer(),
      doneCount: 0,
    });
  }

  for (const p of prayers) {
    const key = dateKey(p.prayedAt);
    const bucket = byDay.get(key);
    if (!bucket) continue;
    const slot = bucket.byPrayer[p.name as PrayerNameValue];
    if (slot.done) continue;
    slot.done = true;
    slot.onTime = p.onTime;
    slot.inJamaah = p.inJamaah;
    bucket.doneCount += 1;
  }

  return Array.from(byDay.values());
}

function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function emptyByPrayer(): DayBucket["byPrayer"] {
  return {
    FAJR: { done: false, onTime: false, inJamaah: false },
    DHUHR: { done: false, onTime: false, inJamaah: false },
    ASR: { done: false, onTime: false, inJamaah: false },
    MAGHRIB: { done: false, onTime: false, inJamaah: false },
    ISHA: { done: false, onTime: false, inJamaah: false },
  };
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
