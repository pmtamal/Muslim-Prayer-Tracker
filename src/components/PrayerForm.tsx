"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  LOCATIONS,
  LOCATION_DETAIL_SUGGESTIONS,
  LOCATION_LABELS,
  type LocationValue,
  type PrayerNameValue,
} from "@/lib/constants";

type ExistingPrayer = {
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
  existing?: ExistingPrayer | null;
  onDone?: () => void;
};

function isFridayDhuhrSlot(name: PrayerNameValue, refDate: Date) {
  return name === "DHUHR" && refDate.getDay() === 5;
}

function toLocalInputValue(d: Date) {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PrayerForm({ name, existing, onDone }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const initialPrayedAt = existing
    ? toLocalInputValue(new Date(existing.prayedAt))
    : toLocalInputValue(new Date());

  const fridayDhuhr = isFridayDhuhrSlot(
    name,
    existing ? new Date(existing.prayedAt) : new Date(),
  );

  const initialLocation: LocationValue = existing?.location ?? "MOSQUE";
  const [location, setLocation] = useState<LocationValue>(initialLocation);
  const [locationDetail, setLocationDetail] = useState(existing?.locationDetail ?? "");
  const [prayedAt, setPrayedAt] = useState(initialPrayedAt);
  const [onTime, setOnTime] = useState(existing?.onTime ?? true);
  const [inJamaah, setInJamaah] = useState(
    existing?.inJamaah ?? initialLocation === "MOSQUE",
  );

  function pickLocation(next: LocationValue) {
    setLocation(next);
    setInJamaah(next === "MOSQUE");
  }
  // Friday Dhuhr at mosque defaults to Jumu'ah unless user marks it missed.
  // Existing row with isJumuah=false in that context = explicitly missed.
  const initialMissed =
    existing != null &&
    fridayDhuhr &&
    existing.location === "MOSQUE" &&
    !existing.isJumuah;
  const [missedJumuah, setMissedJumuah] = useState(initialMissed);
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const showDetail = location === "VEHICLE" || location === "OTHER";
  const suggestions = LOCATION_DETAIL_SUGGESTIONS[location];

  const jumuahContext = fridayDhuhr && location === "MOSQUE";
  const isJumuah = jumuahContext && !missedJumuah;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const payload: Record<string, unknown> = {
      name,
      location,
      locationDetail: showDetail && locationDetail.trim() ? locationDetail.trim() : null,
      prayedAt: new Date(prayedAt).toISOString(),
      onTime,
      inJamaah: isJumuah ? true : inJamaah,
      notes: notes.trim() ? notes.trim() : null,
    };
    if (jumuahContext) payload.isJumuah = isJumuah;

    startTransition(async () => {
      const res = await fetch(
        existing ? `/api/prayers/${existing.id}` : "/api/prayers",
        {
          method: existing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Save failed");
        return;
      }
      router.refresh();
      onDone?.();
    });
  }

  async function handleDelete() {
    if (!existing) return;
    if (!confirm("Delete this entry?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/prayers/${existing.id}`, { method: "DELETE" });
      if (!res.ok) {
        setError("Delete failed");
        return;
      }
      router.refresh();
      onDone?.();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
          Location
        </label>
        <div className="flex flex-wrap gap-2">
          {LOCATIONS.map((loc) => (
            <label
              key={loc}
              className={`cursor-pointer rounded-md border px-3 py-1.5 ${
                location === loc
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100"
                  : "border-gray-300 dark:border-gray-700"
              }`}
            >
              <input
                type="radio"
                name="location"
                value={loc}
                checked={location === loc}
                onChange={() => pickLocation(loc)}
                className="sr-only"
              />
              {LOCATION_LABELS[loc]}
            </label>
          ))}
        </div>
      </div>

      {showDetail && (
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
            Detail
          </label>
          <input
            list={`detail-suggestions-${name}`}
            value={locationDetail}
            onChange={(e) => setLocationDetail(e.target.value)}
            placeholder={location === "VEHICLE" ? "car, bus, train, plane" : "office, etc."}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800"
          />
          <datalist id={`detail-suggestions-${name}`}>
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
          Prayed at
        </label>
        <input
          type="datetime-local"
          value={prayedAt}
          onChange={(e) => setPrayedAt(e.target.value)}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800"
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={onTime}
            onChange={(e) => setOnTime(e.target.checked)}
            className="h-4 w-4"
          />
          On time (not qada)
        </label>
        {jumuahContext ? (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={missedJumuah}
              onChange={(e) => setMissedJumuah(e.target.checked)}
              className="h-4 w-4"
            />
            Missed Jumu&apos;ah (prayed Dhuhr only)
          </label>
        ) : (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={inJamaah}
              onChange={(e) => setInJamaah(e.target.checked)}
              className="h-4 w-4"
            />
            In jama&apos;ah
          </label>
        )}
        {isJumuah && (
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
            Jumu&apos;ah (congregational)
          </span>
        )}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
          Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800"
        />
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {pending ? "Saving…" : existing ? "Save" : "Log prayer"}
        </button>
        {existing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={pending}
            className="rounded-md border border-red-300 px-3 py-1.5 text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
          >
            Delete
          </button>
        )}
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            disabled={pending}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
