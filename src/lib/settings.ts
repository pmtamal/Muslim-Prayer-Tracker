import { prisma } from "@/lib/prisma";
import { SETTINGS_ID } from "@/lib/settings-shared";

export { SETTINGS_ID, CALC_METHODS, MADHABS } from "@/lib/settings-shared";
export type { CalcMethodValue, MadhabValue } from "@/lib/settings-shared";

export async function getSettings() {
  return prisma.settings.upsert({
    where: { id: SETTINGS_ID },
    update: {},
    create: { id: SETTINGS_ID },
  });
}

export async function updateSettings(data: {
  latitude: number;
  longitude: number;
  calculationMethod: string;
  madhab: string;
  timezone: string;
}) {
  return prisma.settings.upsert({
    where: { id: SETTINGS_ID },
    update: data,
    create: { id: SETTINGS_ID, ...data },
  });
}
