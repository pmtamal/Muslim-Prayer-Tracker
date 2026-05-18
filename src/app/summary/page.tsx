import { endOfDay, startOfDay, subDays } from "date-fns";
import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { SummaryTable } from "@/components/SummaryTable";
import { getDailyBuckets } from "@/lib/prayers";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ range?: string }>;

export default async function SummaryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { range } = await searchParams;
  const days = range === "30" ? 30 : 7;
  const now = new Date();
  const from = startOfDay(subDays(now, days - 1));
  const to = endOfDay(now);

  const buckets = await getDailyBuckets(from, to);
  const ordered = [...buckets].reverse();

  const tabClass = (active: boolean) =>
    `rounded-md px-4 py-2.5 text-sm font-medium sm:px-3 sm:py-1.5 ${
      active
        ? "bg-emerald-600 text-white"
        : "border border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
    }`;

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Summary
          </h1>
          <div className="flex gap-2">
            <Link href="/summary" className={tabClass(days === 7)}>
              Last 7 days
            </Link>
            <Link href="/summary?range=30" className={tabClass(days === 30)}>
              Last 30 days
            </Link>
          </div>
        </div>

        <SummaryTable buckets={ordered} />

        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="mr-3">
            <span className="mr-1 inline-block h-3 w-3 rounded-sm bg-emerald-200 align-middle dark:bg-emerald-700" />
            jama&apos;ah
          </span>
          <span className="mr-3">
            <span className="mr-1 inline-block h-3 w-3 rounded-sm bg-emerald-50 align-middle dark:bg-emerald-900/70" />
            on time
          </span>
          <span className="mr-3">
            <span className="mr-1 inline-block h-3 w-3 rounded-sm bg-amber-100 align-middle dark:bg-amber-800/60" />
            qada
          </span>
          <span>
            <span className="mr-1 inline-block h-3 w-3 rounded-sm bg-gray-100 align-middle dark:bg-gray-800" />
            missing
          </span>
        </p>
      </main>
    </>
  );
}
