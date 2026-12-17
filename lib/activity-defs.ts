export type GroupKey = "math" | "read" | "write" | "concepts" | "games";
export type Kind = "choice" | "trace" | "match" | "memory" | "puzzle";

export const GROUPS: { key: GroupKey; title: string; emoji: string; bg: string; blurb: string }[] = [
  { key: "math", title: "Math", emoji: "🔢", bg: "var(--sky)", blurb: "Counting and numbers" },
  { key: "read", title: "Read", emoji: "📖", bg: "var(--mint)", blurb: "Letters and words" },
  { key: "write", title: "Write", emoji: "✏️", bg: "var(--rose)", blurb: "Trace and write" },
  { key: "concepts", title: "Concepts", emoji: "🧠", bg: "var(--lilac)", blurb: "Colours, shapes and more" },
  { key: "games", title: "Games", emoji: "🎮", bg: "var(--sun)", blurb: "Play and think" },
];

export const ACTIVITIES: { key: string; group: GroupKey; title: string; emoji: string; kind: Kind }[] = [
  { key: "count", group: "math", title: "Counting", emoji: "🍎", kind: "choice" },
  { key: "numbers", group: "math", title: "Number groups", emoji: "🔢", kind: "choice" },
  { key: "add", group: "math", title: "Putting together", emoji: "➕", kind: "choice" },
  { key: "letters", group: "read", title: "Letters", emoji: "🔤", kind: "choice" },
  { key: "words", group: "read", title: "Words and pictures", emoji: "🐱", kind: "choice" },
  { key: "trace", group: "write", title: "Trace and write", emoji: "✏️", kind: "trace" },
  { key: "colours", group: "concepts", title: "Colours", emoji: "🎨", kind: "choice" },
  { key: "shapes", group: "concepts", title: "Shapes", emoji: "🔷", kind: "choice" },
  { key: "sizes", group: "concepts", title: "Big and small", emoji: "🐘", kind: "choice" },
  { key: "different", group: "concepts", title: "Which is different?", emoji: "🔍", kind: "choice" },
  { key: "match", group: "games", title: "Matching", emoji: "🎯", kind: "match" },
  { key: "memory", group: "games", title: "Memory", emoji: "🃏", kind: "memory" },
  { key: "puzzle", group: "games", title: "Puzzle", emoji: "🧩", kind: "puzzle" },
];

export const PLAN_CHOICES = [...ACTIVITIES.map((a) => ({ key: a.key, title: a.title, emoji: a.emoji })), { key: "speech", title: "Speech board", emoji: "💬" }];
export const ALL_KEYS = PLAN_CHOICES.map((p) => p.key);
export const activityByKey = (k: string) => ACTIVITIES.find((a) => a.key === k);
export const titleOf = (k: string) => PLAN_CHOICES.find((p) => p.key === k)?.title ?? k;
export const emojiOf = (k: string) => PLAN_CHOICES.find((p) => p.key === k)?.emoji ?? "⭐";
export const hrefFor = (childId: string, k: string) => (k === "speech" ? `/learn/${childId}/speech` : `/learn/${childId}/a/${k}`);

/** How a child's level changes every lesson. Levels never change by themselves. */
export function rules(level: number) {
  const i = Math.min(4, Math.max(1, level)) - 1;
  return {
    level: i + 1,
    choices: [2, 3, 4, 4][i], // how many answers to pick from
    rounds: [3, 4, 5, 6][i], // how many questions in a session
    maxNum: [3, 5, 8, 10][i], // biggest number used
    glowAfter: ([1, 2, 0, 0] as const)[i], // wrong tries before the right answer gently glows (0 = never)
    autoSpeak: i < 2, // read each question aloud automatically
    pairs: [2, 3, 4, 6][i], // pairs in Matching and Memory
    puzzleGrid: ([[1, 2], [2, 2], [2, 3], [3, 3]] as const)[i], // [rows, cols]
    puzzleGhost: i < 2, // faint picture shown behind the puzzle
    traceGuide: (["bold", "dotted", "faint", "none"] as const)[i],
    speechTiles: [4, 6, 12, 12][i],
    starters: i >= 2, // "I want…", "I feel…" starter chips on the speech board
  };
}
