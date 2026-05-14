export const PRAYER_NAMES = ["FAJR", "DHUHR", "ASR", "MAGHRIB", "ISHA"] as const;
export type PrayerNameValue = (typeof PRAYER_NAMES)[number];

export const PRAYER_LABELS: Record<PrayerNameValue, string> = {
  FAJR: "Fajr",
  DHUHR: "Dhuhr",
  ASR: "Asr",
  MAGHRIB: "Maghrib",
  ISHA: "Isha",
};

export const LOCATIONS = ["MOSQUE", "HOME", "VEHICLE", "OTHER"] as const;
export type LocationValue = (typeof LOCATIONS)[number];

export const LOCATION_LABELS: Record<LocationValue, string> = {
  MOSQUE: "Mosque",
  HOME: "Home",
  VEHICLE: "Vehicle",
  OTHER: "Other",
};

export const LOCATION_DETAIL_SUGGESTIONS: Record<LocationValue, string[]> = {
  MOSQUE: [],
  HOME: [],
  VEHICLE: ["car", "bus", "train", "plane"],
  OTHER: ["office", "school", "park", "airport"],
};
