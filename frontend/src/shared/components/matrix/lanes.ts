/** Lanes the hero field sorts mail into. `at` is the vertical position (0 to 1). */
export const LANES = [
  { label: "Needs you", at: 0.2, thickness: 3, speed: 2.2 },
  { label: "Clients", at: 0.43, thickness: 3.4, speed: 3.4 },
  { label: "Billing", at: 0.64, thickness: 2.6, speed: 2.9 },
  { label: "Newsletters", at: 0.84, thickness: 2.2, speed: 4.2 },
] as const

/** Horizontal landmarks, as a fraction of the drawn width */
export const SPLIT_AT = 0.5
export const GATE_AT = 0.47
