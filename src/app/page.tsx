import { format } from "date-fns";
import { NavBar } from "@/components/NavBar";
import { PrayerCard } from "@/components/PrayerCard";
import { getTodaySlots } from "@/lib/prayers";
import { computeAdhanTimes, nextPrayerName } from "@/lib/adhan";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [slots, settings] = await Promise.all([getTodaySlots(), getSettings()]);
  const doneCount = slots.filter((s) => s.prayer).length;

  const times = computeAdhanTimes({
    date: new Date(),
    latitude: settings.latitude,
    longitude: settings.longitude,
    calculationMethod: settings.calculationMethod,
    madhab: settings.madhab,
  });
  const next = nextPrayerName(times);

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-3xl p-4 sm:p-6">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
              Today
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {format(new Date(), "EEEE, d MMMM yyyy")}
            </p>
          </div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {doneCount} / 5
          </p>
        </div>
        <div className="space-y-3">
          {slots.map(({ name, prayer }) => (
            <PrayerCard
              key={name}
              name={name}
              prayer={prayer}
              adhanStart={times[name].start.toISOString()}
              adhanEnd={times[name].end.toISOString()}
              isNext={next === name}
            />
          ))}
        </div>
      </main>
    </>
  );
}
