import { Coordinates, CalculationMethod, PrayerTimes, Madhab } from "adhan";
import { PRAYER_NAMES, type PrayerNameValue } from "@/lib/constants";

type CalcParams = ReturnType<typeof CalculationMethod.MuslimWorldLeague>;

function buildParams(method: string, madhab: string): CalcParams {
  const m = method as keyof typeof CalculationMethod;
  const factory = (CalculationMethod[m] ?? CalculationMethod.MoonsightingCommittee) as () => CalcParams;
  const params = typeof factory === "function" ? factory() : CalculationMethod.MoonsightingCommittee();
  params.madhab = madhab === "HANAFI" ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export type AdhanWindow = { start: Date; end: Date };
export type AdhanTimes = Record<PrayerNameValue, AdhanWindow>;

export function computeAdhanTimes(opts: {
  date: Date;
  latitude: number;
  longitude: number;
  calculationMethod: string;
  madhab: string;
}): AdhanTimes {
  const coords = new Coordinates(opts.latitude, opts.longitude);
  const params = buildParams(opts.calculationMethod, opts.madhab);
  const today = new PrayerTimes(coords, opts.date, params);

  const nextDay = new Date(opts.date);
  nextDay.setDate(nextDay.getDate() + 1);
  const tomorrow = new PrayerTimes(coords, nextDay, params);

  return {
    FAJR: { start: today.fajr, end: today.sunrise },
    DHUHR: { start: today.dhuhr, end: today.asr },
    ASR: { start: today.asr, end: today.maghrib },
    MAGHRIB: { start: today.maghrib, end: today.isha },
    ISHA: { start: today.isha, end: tomorrow.fajr },
  };
}

export function nextPrayerName(times: AdhanTimes, now: Date = new Date()): PrayerNameValue | null {
  for (const name of PRAYER_NAMES) {
    if (times[name].start.getTime() > now.getTime()) return name;
  }
  return null;
}
