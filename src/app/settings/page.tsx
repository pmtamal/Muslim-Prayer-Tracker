import { NavBar } from "@/components/NavBar";
import { SettingsForm } from "@/components/SettingsForm";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl p-4 sm:p-6">
        <h1 className="mb-4 text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Settings
        </h1>
        <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <SettingsForm
            initial={{
              latitude: s.latitude,
              longitude: s.longitude,
              calculationMethod: s.calculationMethod,
              madhab: s.madhab,
              timezone: s.timezone,
            }}
          />
        </div>
        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          Prayer times computed locally via the adhan library — no external API.
        </p>
      </main>
    </>
  );
}
