import { endOfDay, startOfDay, subDays } from "date-fns";
import { NavBar } from "@/components/NavBar";
import { Heatmap, HeatmapLegend } from "@/components/Heatmap";
import { getDailyBuckets } from "@/lib/prayers";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const now = new Date();
  const from = startOfDay(subDays(now, 364));
  const to = endOfDay(now);
  const buckets = await getDailyBuckets(from, to);

  const totalDone = buckets.reduce((s, b) => s + b.doneCount, 0);
  const fullDays = buckets.filter((b) => b.doneCount === 5).length;

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Calendar
          </h1>
          <div className="text-right text-xs text-gray-500 dark:text-gray-400">
            <div>
              {totalDone.toLocaleString()} prayers across {buckets.length} days
            </div>
            <div>{fullDays} full days (5/5)</div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <Heatmap buckets={buckets} />
          <div className="mt-3">
            <HeatmapLegend />
          </div>
        </div>
      </main>
    </>
  );
}
