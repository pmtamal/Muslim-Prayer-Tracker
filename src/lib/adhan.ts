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

export type AdhanTimes = Record<PrayerNameValue, Date>;

export function computeAdhanTimes(opts: {
  date: Date;
  latitude: number;
  longitude: number;
  calculationMethod: string;
  madhab: string;
}): AdhanTimes {
  const coords = new Coordinates(opts.latitude, opts.longitude);
  const params = buildParams(opts.calculationMethod, opts.madhab);
  const pt = new PrayerTimes(coords, opts.date, params);
  return {
    FAJR: pt.fajr,
    DHUHR: pt.dhuhr,
    ASR: pt.asr,
    MAGHRIB: pt.maghrib,
    ISHA: pt.isha,
  };
}

export function nextPrayerName(times: AdhanTimes, now: Date = new Date()): PrayerNameValue | null {
  for (const name of PRAYER_NAMES) {
    if (times[name].getTime() > now.getTime()) return name;
  }
  return null;
}
