import { format } from "date-fns";
import { PRAYER_LABELS, PRAYER_NAMES } from "@/lib/constants";
import type { DayBucket } from "@/lib/prayers";

function cellClass(slot: DayBucket["byPrayer"][keyof DayBucket["byPrayer"]] | undefined): string {
  if (!slot || !slot.done) {
    return "bg-gray-100 text-gray-400 dark:bg-gray-900 dark:text-gray-600";
  }
  if (!slot.onTime) {
    return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
  }
  if (slot.inJamaah) {
    return "bg-emerald-200 text-emerald-900 dark:bg-emerald-800/60 dark:text-emerald-100";
  }
  return "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";
}

function cellGlyph(slot: DayBucket["byPrayer"][keyof DayBucket["byPrayer"]] | undefined): string {
  if (!slot || !slot.done) return "·";
  if (!slot.onTime) return "Q";
  if (slot.inJamaah) return "J";
  return "✓";
}

export function SummaryTable({ buckets }: { buckets: DayBucket[] }) {
  const totalDays = buckets.length;
  const totalSlots = totalDays * PRAYER_NAMES.length;

  let done = 0;
  let onTime = 0;
  let inJamaah = 0;
  for (const b of buckets) {
    for (const name of PRAYER_NAMES) {
      const slot = b.byPrayer[name];
      if (slot.done) {
        done += 1;
        if (slot.onTime) onTime += 1;
        if (slot.inJamaah) inJamaah += 1;
      }
    }
  }

  const pct = (n: number, d: number) => (d === 0 ? "0%" : `${Math.round((n / d) * 100)}%`);

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-950 dark:text-gray-400">
          <tr>
            <th className="px-3 py-2 text-left font-medium">Day</th>
            {PRAYER_NAMES.map((n) => (
              <th key={n} className="px-2 py-2 text-center font-medium">
                {PRAYER_LABELS[n]}
              </th>
            ))}
            <th className="px-3 py-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((b) => (
            <tr
              key={b.date.toISOString()}
              className="border-t border-gray-200 dark:border-gray-800"
            >
              <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                <div className="font-medium">{format(b.date, "EEE")}</div>
                <div className="text-xs text-gray-500">{format(b.date, "d MMM")}</div>
              </td>
              {PRAYER_NAMES.map((n) => {
                const slot = b.byPrayer[n];
                return (
                  <td key={n} className="px-2 py-2 text-center">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-medium ${cellClass(slot)}`}
                      title={
                        !slot.done
                          ? "missing"
                          : !slot.onTime
                            ? "qada"
                            : slot.inJamaah
                              ? "jama'ah"
                              : "on time"
                      }
                    >
                      {cellGlyph(slot)}
                    </span>
                  </td>
                );
              })}
              <td className="px-3 py-2 text-right text-gray-700 dark:text-gray-300">
                {b.doneCount}/5
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
          <tr>
            <td className="px-3 py-2 text-xs font-medium uppercase text-gray-500">
              Totals
            </td>
            <td
              colSpan={PRAYER_NAMES.length + 1}
              className="px-3 py-2 text-right text-xs text-gray-600 dark:text-gray-400"
            >
              <span className="mr-3">
                Completion <strong className="text-gray-900 dark:text-gray-100">{pct(done, totalSlots)}</strong>
              </span>
              <span className="mr-3">
                On time <strong className="text-gray-900 dark:text-gray-100">{pct(onTime, done)}</strong>
              </span>
              <span>
                Jama&apos;ah <strong className="text-gray-900 dark:text-gray-100">{pct(inJamaah, done)}</strong>
              </span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
