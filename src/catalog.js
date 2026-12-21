// Os drinks são fictícios e os nomes/cores podem ser modificados facilmente.
export const DRINKS = [
  {
    name: "Limonada",
    color: "#b8d936",
    dark: "#669829",
    garnish: "#d4f474",
    radius: 30,
    glass: 0,
  },
  {
    name: "Caipirinha",
    color: "#83ce5e",
    dark: "#238c6b",
    garnish: "#e4f38c",
    radius: 37,
    glass: 1,
  },
  {
    name: "Frozen",
    color: "#53c9ef",
    dark: "#2864b7",
    garnish: "#d5f8ff",
    radius: 44,
    glass: 2,
  },
  {
    name: "Tropical",
    color: "#ffb851",
    dark: "#d66e24",
    garnish: "#ffc954",
    radius: 52,
    glass: 3,
  },
  {
    name: "Sunset",
    color: "#ff718a",
    dark: "#c83470",
    garnish: "#ffdb79",
    radius: 60,
    glass: 4,
  },
  {
    name: "Paradise",
    color: "#a48afe",
    dark: "#6541b6",
    garnish: "#ffecb1",
    radius: 69,
    glass: 5,
  },
];
export const PHASES = [
  {
    goals: [
      { tier: 1, count: 3 },
      { tier: 2, count: 1 },
    ],
  },
  {
    goals: [
      { tier: 1, count: 4 },
      { tier: 2, count: 2 },
    ],
  },
  {
    goals: [
      { tier: 2, count: 3 },
      { tier: 3, count: 1 },
    ],
  },
  {
    goals: [
      { tier: 2, count: 4 },
      { tier: 3, count: 2 },
    ],
  },
  {
    goals: [
      { tier: 3, count: 3 },
      { tier: 4, count: 1 },
    ],
  },
  {
    goals: [
      { tier: 3, count: 4 },
      { tier: 4, count: 2 },
    ],
  },
  {
    goals: [
      { tier: 4, count: 2 },
      { tier: 5, count: 1 },
    ],
  },
  {
    goals: [
      { tier: 4, count: 3 },
      { tier: 5, count: 1 },
    ],
  },
];
export const COMBOS = [
  "",
  "",
  "NICE MIX!",
  "DELICIOUS!",
  "AMAZING!",
  "INCREDIBLE!",
  "MASTER MIX!",
];
export function goalsFor(phase) {
  const base = PHASES[Math.min(phase - 1, PHASES.length - 1)];
  return base.goals.map((g) => ({
    ...g,
    count: g.count + Math.max(0, phase - PHASES.length),
    made: 0,
  }));
}
export function canMerge(a, b) {
  return a === b && a >= 0 && a < DRINKS.length - 1;
}
