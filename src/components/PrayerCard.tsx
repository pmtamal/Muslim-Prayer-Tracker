"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
  notes: string | null;
};

type Props = {
  name: PrayerNameValue;
  prayer: Prayer | null;
};

export function PrayerCard({ name, prayer }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const done = prayer !== null;

  function quickLog() {
    startTransition(async () => {
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          location: "HOME",
          prayedAt: new Date().toISOString(),
          onTime: true,
          inJamaah: false,
        }),
      });
      if (res.ok) router.refresh();
    });
  }

  return (
    <div
      className={`rounded-lg border p-4 ${
        done
          ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/30"
          : "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-medium text-gray-900 dark:text-gray-100">
            {PRAYER_LABELS[name]}
          </h2>
          {prayer ? (
            <p className="text-xs text-gray-600 dark:text-gray-400" suppressHydrationWarning>
              {format(new Date(prayer.prayedAt), "p")} ·{" "}
              {LOCATION_LABELS[prayer.location]}
              {prayer.locationDetail ? ` (${prayer.locationDetail})` : ""}
              {prayer.inJamaah ? " · jama'ah" : ""}
              {!prayer.onTime ? " · qada" : ""}
            </p>
          ) : (
            <p className="text-xs text-gray-500 dark:text-gray-500">Pending</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {done ? (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">
              Done
            </span>
          ) : (
            <button
              type="button"
              onClick={quickLog}
              disabled={pending}
              className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {pending ? "…" : "Log now"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="rounded-md border border-gray-300 px-2.5 py-1 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {open ? "Close" : done ? "Edit" : "Details"}
          </button>
        </div>
      </div>

      {prayer?.notes && !open && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{prayer.notes}</p>
      )}

      {open && (
        <div className="mt-4 border-t border-gray-200 pt-3 dark:border-gray-800">
          <PrayerForm
            name={name}
            existing={prayer ?? undefined}
            onDone={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
