"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  LOCATION_LABELS,
  PRAYER_LABELS,
  type LocationValue,
  type PrayerNameValue,
} from "@/lib/constants";
import { PrayerForm } from "./PrayerForm";

type Prayer = {
  id: string;
  name: PrayerNameValue;
  location: LocationValue;
  locationDetail: string | null;
  prayedAt: string | Date;
  onTime: boolean;
  inJamaah: boolean;
  isJumuah: boolean;
  notes: string | null;
};

export function HistoryRow({ prayer }: { prayer: Prayer }) {
  const [editing, setEditing] = useState(false);
  const date = new Date(prayer.prayedAt);

  if (editing) {
    return (
      <tr className="border-t border-gray-200 dark:border-gray-800">
        <td colSpan={7} className="p-4">
          <PrayerForm
            name={prayer.name}
            existing={prayer}
            onDone={() => setEditing(false)}
          />
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-gray-200 dark:border-gray-800">
      <td className="px-3 py-2 text-sm text-gray-700 dark:text-gray-300" suppressHydrationWarning>
        <div>{format(date, "yyyy-MM-dd")}</div>
        <div className="text-xs text-gray-500">{format(date, "p")}</div>
      </td>
      <td className="px-3 py-2 text-sm font-medium text-gray-900 dark:text-gray-100">
        {prayer.isJumuah ? (
          <span className="inline-flex items-center gap-1.5">
            Jumu&apos;ah
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
              J
            </span>
          </span>
        ) : (
          PRAYER_LABELS[prayer.name]
        )}
      </td>
      <td className="px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
        {LOCATION_LABELS[prayer.location]}
        {prayer.locationDetail ? (
          <span className="text-xs text-gray-500"> ({prayer.locationDetail})</span>
        ) : null}
      </td>
      <td className="px-3 py-2 text-sm">
        {prayer.onTime ? (
          <span className="text-emerald-700 dark:text-emerald-400">On time</span>
        ) : (
          <span className="text-amber-700 dark:text-amber-400">Qada</span>
        )}
      </td>
      <td className="px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
        {prayer.inJamaah ? "Yes" : "—"}
      </td>
      <td className="max-w-[18ch] truncate px-3 py-2 text-sm text-gray-600 dark:text-gray-400">
        {prayer.notes ?? ""}
      </td>
      <td className="px-3 py-2 text-right">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="rounded-md border border-gray-300 px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-2 sm:py-1"
        >
          Edit
        </button>
      </td>
    </tr>
  );
}
