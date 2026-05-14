"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import {
  LOCATIONS,
  LOCATION_LABELS,
  PRAYER_LABELS,
  PRAYER_NAMES,
} from "@/lib/constants";

export function HistoryFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    startTransition(() => {
      router.replace(`/history?${params.toString()}`);
    });
  }

  function clear() {
    startTransition(() => router.replace("/history"));
  }

  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const name = searchParams.get("name") ?? "";
  const location = searchParams.get("location") ?? "";
  const onTime = searchParams.get("onTime") ?? "";

  const inputClass =
    "rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-800";

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <label className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-400">
        From
        <input
          type="date"
          value={from}
          onChange={(e) => update("from", e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-400">
        To
        <input
          type="date"
          value={to}
          onChange={(e) => update("to", e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-400">
        Prayer
        <select
          value={name}
          onChange={(e) => update("name", e.target.value)}
          className={inputClass}
        >
          <option value="">All</option>
          {PRAYER_NAMES.map((n) => (
            <option key={n} value={n}>
              {PRAYER_LABELS[n]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-400">
        Location
        <select
          value={location}
          onChange={(e) => update("location", e.target.value)}
          className={inputClass}
        >
          <option value="">All</option>
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>
              {LOCATION_LABELS[l]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-400">
        Status
        <select
          value={onTime}
          onChange={(e) => update("onTime", e.target.value)}
          className={inputClass}
        >
          <option value="">All</option>
          <option value="true">On time</option>
          <option value="false">Qada</option>
        </select>
      </label>
      <div className="flex items-end">
        <button
          type="button"
          onClick={clear}
          disabled={pending}
          className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
