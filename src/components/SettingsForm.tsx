"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CALC_METHODS, type CalcMethodValue, type MadhabValue } from "@/lib/settings-shared";

const METHOD_LABELS: Record<CalcMethodValue, string> = {
  MuslimWorldLeague: "Muslim World League",
  Egyptian: "Egyptian General Authority",
  Karachi: "University of Islamic Sciences, Karachi",
  UmmAlQura: "Umm Al-Qura (Makkah)",
  Dubai: "Dubai",
  Qatar: "Qatar",
  Kuwait: "Kuwait",
  MoonsightingCommittee: "Moonsighting Committee Worldwide",
  Singapore: "Singapore",
  Turkey: "Diyanet (Turkey)",
  Tehran: "University of Tehran",
  NorthAmerica: "ISNA (North America)",
};

type Props = {
  initial: {
    latitude: number;
    longitude: number;
    calculationMethod: string;
    madhab: string;
    timezone: string;
  };
};

export function SettingsForm({ initial }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lat, setLat] = useState(initial.latitude.toString());
  const [lon, setLon] = useState(initial.longitude.toString());
  const [method, setMethod] = useState<CalcMethodValue>(initial.calculationMethod as CalcMethodValue);
  const [madhab, setMadhab] = useState<MadhabValue>(initial.madhab as MadhabValue);
  const [timezone, setTimezone] = useState(initial.timezone);

  function useBrowserGeoloc() {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLon(pos.coords.longitude.toFixed(6));
        setError(null);
      },
      (err) => setError(err.message),
    );
  }

  function useBrowserTz() {
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          calculationMethod: method,
          madhab,
          timezone,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Save failed");
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }

  const inputClass =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800";

  return (
    <form onSubmit={submit} className="space-y-4 text-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Latitude</span>
          <input
            type="number"
            step="0.000001"
            min={-90}
            max={90}
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            className={inputClass}
            required
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Longitude</span>
          <input
            type="number"
            step="0.000001"
            min={-180}
            max={180}
            value={lon}
            onChange={(e) => setLon(e.target.value)}
            className={inputClass}
            required
          />
        </label>
      </div>
      <button
        type="button"
        onClick={useBrowserGeoloc}
        className="rounded-md border border-gray-300 px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-3 sm:py-1.5"
      >
        Use my location
      </button>

      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Calculation method</span>
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as CalcMethodValue)}
          className={inputClass}
        >
          {CALC_METHODS.map((m) => (
            <option key={m} value={m}>
              {METHOD_LABELS[m]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Asr madhab</span>
        <select
          value={madhab}
          onChange={(e) => setMadhab(e.target.value as MadhabValue)}
          className={inputClass}
        >
          <option value="SHAFI">Shafi&apos;i (also Maliki, Hanbali)</option>
          <option value="HANAFI">Hanafi</option>
        </select>
      </label>

      <div className="flex flex-col gap-1">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Timezone (IANA)</span>
          <input
            type="text"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            placeholder="Asia/Dhaka"
            className={inputClass}
            required
          />
        </label>
        <button
          type="button"
          onClick={useBrowserTz}
          className="self-start rounded-md border border-gray-300 px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-3 sm:py-1"
        >
          Use browser timezone
        </button>
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {saved && <p className="text-sm text-emerald-700 dark:text-emerald-400">Saved.</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700 disabled:opacity-50 sm:px-4 sm:py-2"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
