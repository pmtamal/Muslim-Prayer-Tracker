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
  isJumuah: boolean;
  notes: string | null;
};

type Props = {
  name: PrayerNameValue;
  prayer: Prayer | null;
  adhanStart?: string;
  adhanEnd?: string;
  isNext?: boolean;
};

export function PrayerCard({ name, prayer, adhanStart, adhanEnd, isNext }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const done = prayer !== null;

  const isFridayDhuhr = name === "DHUHR" && new Date().getDay() === 5;
  const showAsJumuah = isFridayDhuhr && (!prayer || prayer.isJumuah);
  const titleLabel = showAsJumuah ? "Jumu'ah" : PRAYER_LABELS[name];

  function quickLog() {
    startTransition(async () => {
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          location: isFridayDhuhr ? "MOSQUE" : "HOME",
          prayedAt: new Date().toISOString(),
          onTime: true,
          inJamaah: isFridayDhuhr,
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
          <h2 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-gray-900 dark:text-gray-100">
            {titleLabel}
            {adhanStart && adhanEnd && (
              <span
                className="text-xs font-normal text-gray-500 dark:text-gray-400"
                suppressHydrationWarning
              >
                {format(new Date(adhanStart), "p")} – {format(new Date(adhanEnd), "p")}
              </span>
            )}
            {isNext && (
              <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                Next
              </span>
            )}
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
              className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 sm:px-2.5 sm:py-1"
            >
              {pending ? "…" : "Log now"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="rounded-md border border-gray-300 px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-2.5 sm:py-1"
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
