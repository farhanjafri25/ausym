export const AGES = ["2-4", "5-7", "8-10", "11+"] as const;
export const AGE_LABEL: Record<string, string> = { "2-4": "2–4", "5-7": "5–7", "8-10": "8–10", "11+": "11+" };
export const LEVELS = [
  { n: 1, name: "Introduce", desc: "Few items, large pictures, direct examples." },
  { n: 2, name: "Practise", desc: "More choices, repeated examples, less prompting." },
  { n: 3, name: "Apply", desc: "Use the skill in new situations." },
  { n: 4, name: "Independent", desc: "Works with little support." },
] as const;
export const COMM = ["Speaks", "Uses pictures", "Types", "Points or gestures"] as const;
export const SENSE = ["Quiet sound", "Less movement", "Plain background"] as const;
export const PERSONAS = [
  { key: "parent", label: "Parent or carer", desc: "Supporting my own child at home.", bg: "var(--mint)" },
  { key: "teacher", label: "Teacher", desc: "Supporting learners in my classroom.", bg: "var(--sky)" },
  { key: "therapist", label: "Therapist", desc: "Working with children in therapy sessions.", bg: "var(--rose)" },
] as const;
export const MAX_CHILDREN = 4;
