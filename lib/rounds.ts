import { rules } from "./activity-defs";

export type Item = { id: string; kind: "emoji" | "text" | "color" | "shape" | "group"; value: string; n?: number; scale?: number };
export type Visual =
  | { type: "items"; emoji: string; n: number }
  | { type: "sum"; emoji: string; a: number; b: number }
  | { type: "big"; text: string };
export type Round = { prompt: string; say: string; visual?: Visual; choices: Item[]; answer: string; cols: number };

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const shuffle = <T,>(xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pick = <T,>(xs: T[], n: number, not: T[] = []) => shuffle(xs.filter((x) => !not.includes(x))).slice(0, n);

const THINGS: [string, string][] = [["🍎", "apples"], ["⭐", "stars"], ["🐶", "dogs"], ["🎈", "balloons"], ["🐟", "fish"], ["🚗", "cars"], ["🌼", "flowers"], ["🍪", "biscuits"]];
const WORDS: [string, string][] = [["cat", "🐱"], ["dog", "🐶"], ["sun", "☀️"], ["hat", "🎩"], ["bus", "🚌"], ["cup", "🥤"], ["car", "🚗"], ["egg", "🥚"], ["bed", "🛏️"], ["fish", "🐟"], ["book", "📖"], ["ball", "⚽"]];
const SOUNDS: [string, string, string][] = [["b", "ball", "⚽"], ["c", "cat", "🐱"], ["d", "dog", "🐶"], ["f", "fish", "🐟"], ["h", "hat", "🎩"], ["s", "sun", "☀️"], ["m", "moon", "🌙"], ["t", "tree", "🌳"]];
const COLOURS: [string, string][] = [["red", "#E53935"], ["blue", "#1E88E5"], ["yellow", "#FDD835"], ["green", "#43A047"], ["orange", "#FB8C00"], ["purple", "#8E24AA"], ["pink", "#F06292"], ["brown", "#8D6E63"], ["black", "#212121"]];
const SHAPES = ["circle", "square", "triangle", "star", "heart", "rectangle", "diamond"];
const SIZED = ["🐘", "🐻", "🌳", "🏠", "🎈", "🍎"];
const ODD: string[][] = [["🍎", "🍌", "🍇", "🍓"], ["🐶", "🐱", "🐰", "🐻"], ["🚗", "🚌", "🚲", "✈️"], ["⚽", "🏀", "🎾", "🏈"]];
export const LETTERS_UP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function makeRound(activity: string, level: number): Round {
  const r = rules(level);
  const N = r.choices;
  const cols = N <= 2 ? 2 : N === 3 ? 3 : 4;

  switch (activity) {
    case "count": {
      const [emoji, name] = THINGS[rnd(0, THINGS.length - 1)];
      const n = rnd(1, r.maxNum);
      const opts = [n, ...pick(Array.from({ length: Math.max(r.maxNum, N + 1) }, (_, i) => i + 1), N - 1, [n])];
      return { prompt: `How many ${name}?`, say: `How many ${name}?`, visual: { type: "items", emoji, n },
        choices: shuffle(opts).map((v) => ({ id: String(v), kind: "text", value: String(v) })), answer: String(n), cols };
    }
    case "numbers": {
      const n = rnd(1, r.maxNum);
      const [emoji] = THINGS[rnd(0, THINGS.length - 1)];
      const others = pick(Array.from({ length: Math.max(r.maxNum, N + 1) }, (_, i) => i + 1), N - 1, [n]);
      return { prompt: `Find the group with ${n}`, say: `Find the group with ${n}`,
        choices: shuffle([n, ...others]).map((v) => ({ id: String(v), kind: "group", value: emoji, n: v })), answer: String(n), cols: N <= 2 ? 2 : 2 };
    }
    case "add": {
      const cap = Math.max(3, r.maxNum);
      const a = rnd(1, Math.max(1, Math.floor(cap / 2)));
      const b = rnd(1, Math.max(1, cap - a));
      const s = a + b;
      const [emoji] = THINGS[rnd(0, THINGS.length - 1)];
      const opts = [s, ...pick(Array.from({ length: cap + 1 }, (_, i) => i + 1), N - 1, [s])];
      return { prompt: `${a} and ${b} together. How many?`, say: `${a} and ${b} together. How many altogether?`, visual: { type: "sum", emoji, a, b },
        choices: shuffle(opts).map((v) => ({ id: String(v), kind: "text", value: String(v) })), answer: String(s), cols };
    }
    case "letters": {
      if (level >= 4) {
        const [l, word, emo] = SOUNDS[rnd(0, SOUNDS.length - 1)];
        const others = pick(SOUNDS.map((s) => s[0]), N - 1, [l]);
        return { prompt: `${word} starts with…`, say: `What does ${word} start with?`, visual: { type: "big", text: emo },
          choices: shuffle([l, ...others]).map((v) => ({ id: v, kind: "text", value: v })), answer: l, cols };
      }
      const pool = level === 1 ? LETTERS_UP.slice(0, 6) : LETTERS_UP;
      const l = pool[rnd(0, pool.length - 1)];
      if (level === 3) {
        const others = pick(pool, N - 1, [l]);
        return { prompt: `Find the small letter for ${l}`, say: `Find the small letter for ${l}`, visual: { type: "big", text: l },
          choices: shuffle([l, ...others]).map((v) => ({ id: v, kind: "text", value: v.toLowerCase() })), answer: l, cols };
      }
      const others = pick(pool, N - 1, [l]);
      return { prompt: `Find the letter ${l}`, say: `Find the letter ${l}`,
        choices: shuffle([l, ...others]).map((v) => ({ id: v, kind: "text", value: v })), answer: l, cols };
    }
    case "words": {
      const pool = level <= 2 ? WORDS.filter((w) => w[0].length === 3) : WORDS;
      const [w, e] = pool[rnd(0, pool.length - 1)];
      const others = pick(pool, N - 1, [pool.find((p) => p[0] === w)!]);
      if (level <= 2) {
        return { prompt: `Which picture is "${w}"?`, say: `Which picture is ${w}?`, visual: { type: "big", text: w },
          choices: shuffle([[w, e] as [string, string], ...others]).map(([ww, ee]) => ({ id: ww, kind: "emoji", value: ee })), answer: w, cols };
      }
      return { prompt: "Which word matches the picture?", say: "Which word matches the picture?", visual: { type: "big", text: e },
        choices: shuffle([w, ...others.map((o) => o[0])]).map((v) => ({ id: v, kind: "text", value: v })), answer: w, cols };
    }
    case "colours": {
      const pool = COLOURS.slice(0, [3, 5, 7, 9][level - 1]);
      const [name, hex] = pool[rnd(0, pool.length - 1)];
      const others = pick(pool, N - 1, [pool.find((p) => p[0] === name)!]);
      return { prompt: `Find ${name}`, say: `Find ${name}`,
        choices: shuffle([[name, hex] as [string, string], ...others]).map(([n, h]) => ({ id: n, kind: "color", value: h })), answer: name, cols };
    }
    case "shapes": {
      const pool = SHAPES.slice(0, [3, 5, 6, 7][level - 1]);
      const s = pool[rnd(0, pool.length - 1)];
      const others = pick(pool, N - 1, [s]);
      return { prompt: `Find the ${s}`, say: `Find the ${s}`,
        choices: shuffle([s, ...others]).map((v) => ({ id: v, kind: "shape", value: v })), answer: s, cols };
    }
    case "sizes": {
      const e = SIZED[rnd(0, SIZED.length - 1)];
      const n = level === 1 ? 2 : Math.min(N, 4);
      const scales = [1, 0.72, 0.5, 0.34].slice(0, n);
      const big = level >= 2 ? Math.random() < 0.5 : true;
      const word = level === 1 ? (big ? "big" : "small") : big ? "biggest" : "smallest";
      const sc = level === 1 ? [1, 0.5] : scales;
      const choices = shuffle(sc.map((s) => ({ id: String(s), kind: "emoji" as const, value: e, scale: s })));
      return { prompt: `Which one is ${word}?`, say: `Which one is ${word}?`, choices, answer: String(big ? sc[0] : sc[sc.length - 1]), cols: n <= 2 ? 2 : n };
    }
    case "different": {
      const [a, b] = shuffle(ODD).slice(0, 2);
      const [same, odd] = level <= 2 ? [a[0], b[0]] : (() => { const g = ODD[rnd(0, ODD.length - 1)]; const x = pick(g, 2); return [x[0], x[1]]; })();
      const total = Math.max(3, N);
      const slots = shuffle(Array.from({ length: total }, (_, i) => i));
      const choices: Item[] = slots.map((slot, i) => ({ id: `c${slot}`, kind: "emoji", value: i === 0 ? odd : same }));
      const answer = choices[0].id;
      return { prompt: "Which one is different?", say: "Which one is different?", choices: shuffle(choices), answer, cols: total <= 3 ? 3 : 4 };
    }
  }
  throw new Error("unknown activity " + activity);
}

export const PAIR_POOL = {
  colour: COLOURS.map(([n, h]) => ({ id: n, kind: "color" as const, value: h })),
  shape: SHAPES.map((s) => ({ id: s, kind: "shape" as const, value: s })),
  animal: ["🐶", "🐱", "🐰", "🐻", "🦊", "🐼", "🐸", "🐧"].map((e) => ({ id: e, kind: "emoji" as const, value: e })),
};
export function pairItems(level: number): Item[] {
  const r = rules(level);
  const pool = level === 1 ? PAIR_POOL.colour.slice(0, 5) : level === 2 ? PAIR_POOL.shape : level === 3 ? PAIR_POOL.animal : [...PAIR_POOL.colour, ...PAIR_POOL.shape, ...PAIR_POOL.animal];
  return shuffle(pool).slice(0, r.pairs);
}
export const MEMORY_EMOJI = ["🍎", "🍌", "🍇", "🍓", "🐶", "🐱", "🚗", "⚽", "🌼", "⭐", "🎈", "🐟"];
