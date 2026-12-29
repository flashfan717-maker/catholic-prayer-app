export type CategoryId = "basic" | "marian" | "daily" | "night";

export type PrayerId =
  | "sign-of-the-cross"
  | "our-father"
  | "hail-mary"
  | "glory-be"
  | "apostles-creed"
  | "nicene-creed"
  | "hail-holy-queen"
  | "memorare"
  | "angelus"
  | "regina-caeli"
  | "magnificat"
  | "fatima"
  | "morning-offering"
  | "guardian-angel"
  | "grace-before-meals"
  | "grace-after-meals"
  | "act-of-contrition"
  | "act-of-faith"
  | "act-of-hope"
  | "act-of-love"
  | "saint-michael"
  | "night-prayer"
  | "eternal-rest";

export interface PrayerMeta {
  id: PrayerId;
  category: CategoryId;
}

export const CATEGORIES: CategoryId[] = ["basic", "marian", "daily", "night"];

export const PRAYERS: PrayerMeta[] = [
  { id: "sign-of-the-cross", category: "basic" },
  { id: "our-father", category: "basic" },
  { id: "hail-mary", category: "basic" },
  { id: "glory-be", category: "basic" },
  { id: "apostles-creed", category: "basic" },
  { id: "nicene-creed", category: "basic" },
  { id: "hail-holy-queen", category: "marian" },
  { id: "memorare", category: "marian" },
  { id: "angelus", category: "marian" },
  { id: "regina-caeli", category: "marian" },
  { id: "magnificat", category: "marian" },
  { id: "fatima", category: "marian" },
  { id: "morning-offering", category: "daily" },
  { id: "guardian-angel", category: "daily" },
  { id: "grace-before-meals", category: "daily" },
  { id: "grace-after-meals", category: "daily" },
  { id: "act-of-contrition", category: "daily" },
  { id: "act-of-faith", category: "daily" },
  { id: "act-of-hope", category: "daily" },
  { id: "act-of-love", category: "daily" },
  { id: "saint-michael", category: "daily" },
  { id: "night-prayer", category: "night" },
  { id: "act-of-contrition", category: "night" },
  { id: "guardian-angel", category: "night" },
  { id: "eternal-rest", category: "night" },
];

export const UNIQUE_PRAYER_IDS: PrayerId[] = [
  ...new Set(PRAYERS.map((prayer) => prayer.id)),
];

export type MysterySetId = "joyful" | "luminous" | "sorrowful" | "glorious";

export const MYSTERY_SETS: MysterySetId[] = [
  "joyful",
  "luminous",
  "sorrowful",
  "glorious",
];

/** Traditional weekday assignment, with Sunday following the liturgical season in spirit: Glorious. */
export function mysteriesForWeekday(day: number): MysterySetId {
  switch (day) {
    case 1:
      return "joyful";
    case 2:
      return "sorrowful";
    case 3:
      return "glorious";
    case 4:
      return "luminous";
    case 5:
      return "sorrowful";
    case 6:
      return "joyful";
    default:
      return "glorious";
  }
}
