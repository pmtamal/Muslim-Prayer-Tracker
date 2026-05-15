export const SETTINGS_ID = 1;

export const CALC_METHODS = [
  "MuslimWorldLeague",
  "Egyptian",
  "Karachi",
  "UmmAlQura",
  "Dubai",
  "Qatar",
  "Kuwait",
  "MoonsightingCommittee",
  "Singapore",
  "Turkey",
  "Tehran",
  "NorthAmerica",
] as const;
export type CalcMethodValue = (typeof CALC_METHODS)[number];

export const MADHABS = ["SHAFI", "HANAFI"] as const;
export type MadhabValue = (typeof MADHABS)[number];
