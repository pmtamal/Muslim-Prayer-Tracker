import { NavBar } from "@/components/NavBar";
import { HistoryFilters } from "@/components/HistoryFilters";
import { HistoryRow } from "@/components/HistoryRow";
import { getPrayersFiltered, type HistoryFilters as Filters } from "@/lib/prayers";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  from?: string;
  to?: string;
  name?: string;
  location?: string;
  onTime?: string;
}>;

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const filters: Filters = await searchParams;
  const prayers = await getPrayersFiltered(filters);

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            History
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {prayers.length} {prayers.length === 1 ? "entry" : "entries"}
          </p>
        </div>

        <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
          <HistoryFilters />
        </div>

        {prayers.length === 0 ? (
          <p className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900">
            No entries match these filters.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-950 dark:text-gray-400">
                <tr>
                  <th className="px-3 py-2 font-medium">When</th>
                  <th className="px-3 py-2 font-medium">Prayer</th>
                  <th className="px-3 py-2 font-medium">Location</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Jama&apos;ah</th>
                  <th className="px-3 py-2 font-medium">Notes</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {prayers.map((p) => (
                  <HistoryRow key={p.id} prayer={p} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
