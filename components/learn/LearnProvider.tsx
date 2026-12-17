"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { recordEvent } from "@/app/actions";
import { CHEERS, OOPSIES, norm } from "@/lib/phrases";

export type Mood = "idle" | "talk" | "cheer" | "oops";
export type BuddyState = { mood: Mood; text: string; n: number };
type Outcome = "started" | "correct" | "retry" | "finished";

type Ctx = {
  childId: string; name: string; avatar: string; level: number; comm: string[];
  muted: boolean; setMuted: (m: boolean) => void; stars: number;
  buddy: BuddyState;
  /** Say something out loud in the buddy's voice (no bubble). */
  speak: (text: string) => void;
  /** Say several words one after another, e.g. a speech board sentence. */
  speakWords: (words: string[], mood?: Mood) => void;
  /** Buddy says it: shows a bubble and speaks it (unless sound is off). */
  say: (text: string, mood?: Mood) => string;
  /** Happy reaction to a right answer. Returns the line so the page can show it too. */
  cheer: (text?: string) => string;
  /** Gentle reaction to a wrong answer. Never scolds. */
  oops: (text?: string) => string;
  record: (activity: string, outcome: Outcome) => void;
};
const C = createContext<Ctx | null>(null);
export const useLearn = () => {
  const c = useContext(C);
  if (!c) throw new Error("useLearn outside LearnProvider");
  return c;
};

export { CHEERS, OOPSIES };
/** The list of recorded clips, fetched once and shared. Speech waits for it so the very first line is not missed. */
type Manifest = Record<string, string>;
let manifestPromise: Promise<Manifest> | null = null;
const loadManifest = (): Promise<Manifest> =>
  (manifestPromise ??= fetch("/audio/manifest.json")
    .then((r): Promise<Manifest> => (r.ok ? r.json() : Promise.resolve({})))
    .catch((): Manifest => ({})));

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function friendlyVoice(): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  const like = [/samantha/i, /google uk english female/i, /google us english/i, /karen|tessa|moira|zira|aria|jenny/i, /female/i];
  for (const re of like) { const v = all.find((x) => re.test(x.name)); if (v) return v; }
  return all[0];
}

export function LearnProvider(p: { childId: string; name: string; avatar: string; level: number; comm: string[]; initialStars: number; quiet: boolean; children: React.ReactNode }) {
  const [muted, setMuted] = useState(p.quiet);
  const [stars, setStars] = useState(p.initialStars);
  const [buddy, setBuddy] = useState<BuddyState>({ mood: "talk", text: `Hi ${p.name}! What shall we do?`, n: 1 });
  const mutedRef = useRef(muted);
  useEffect(() => { window.speechSynthesis?.getVoices(); }, []);

  const show = useCallback((text: string, mood: Mood) => setBuddy((b) => ({ mood, text, n: b.n + 1 })), []);

  // One friendly voice for every animal: recorded clips (public/audio), with the browser voice only as a fallback.
  const audio = useRef<HTMLAudioElement | null>(null);
  const run = useRef(0); // bumps whenever new speech starts, so older clips stop chaining
  useEffect(() => { void loadManifest(); }, []);

  const stopSpeech = useCallback(() => {
    run.current++;
    audio.current?.pause(); audio.current = null;
    window.speechSynthesis?.cancel();
  }, []);
  useEffect(() => { mutedRef.current = muted; if (muted && typeof window !== "undefined") stopSpeech(); }, [muted, stopSpeech]);
  useEffect(() => () => stopSpeech(), [stopSpeech]);

  const browserSpeak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = 1.3; u.rate = 0.95; u.volume = 1;
    const voice = friendlyVoice();
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  }, []);

  /** Plays the clips in order. If one is missing or fails, the whole line falls back to the browser voice. */
  const playClips = useCallback((files: string[], fallbackText: string) => {
    const my = ++run.current;
    audio.current?.pause();
    window.speechSynthesis?.cancel();
    const next = (i: number) => {
      if (my !== run.current || i >= files.length) return;
      const a = new Audio(`/audio/${files[i]}`);
      audio.current = a;
      a.onended = () => next(i + 1);
      a.onerror = () => { if (my === run.current) browserSpeak(fallbackText); };
      a.play().catch(() => { if (my === run.current && i === 0) browserSpeak(fallbackText); });
    };
    next(0);
  }, [browserSpeak]);

  const speak = useCallback((text: string) => {
    if (mutedRef.current || typeof window === "undefined") return;
    const ticket = ++run.current;
    void loadManifest().then((m) => {
      if (ticket !== run.current || mutedRef.current) return;
      const f = m[norm(text)];
      if (f) playClips([f], text);
      else { stopSpeech(); browserSpeak(text); }
    });
  }, [playClips, stopSpeech, browserSpeak]);

  const speakWords = useCallback((words: string[], mood: Mood = "cheer") => {
    show(words.join(" "), mood);
    if (mutedRef.current || typeof window === "undefined") return;
    const ticket = ++run.current;
    void loadManifest().then((m) => {
      if (ticket !== run.current || mutedRef.current) return;
      const files = words.map((w) => m[norm(w)]);
      if (files.length && files.every(Boolean)) playClips(files, words.join(" "));
      else { stopSpeech(); browserSpeak(words.join(" ")); }
    });
  }, [show, playClips, stopSpeech, browserSpeak]);

  const say = useCallback((text: string, mood: Mood = "talk") => { show(text, mood); speak(text); return text; }, [show, speak]);
  const cheer = useCallback((text?: string) => say(text ?? pick(CHEERS), "cheer"), [say]);
  const oops = useCallback((text?: string) => say(text ?? pick(OOPSIES), "oops"), [say]);

  const record = useCallback((activity: string, outcome: Outcome) => {
    if (outcome === "correct") setStars((s) => s + 1);
    if (outcome === "started") show(`Let's go, ${p.name}!`, "talk");
    if (outcome === "finished") show(`Hooray, ${p.name}! You finished!`, "cheer");
    void recordEvent(p.childId, activity, outcome, p.level).catch(() => {});
  }, [p.childId, p.level, p.name, show]);

  return <C.Provider value={{ childId: p.childId, name: p.name, avatar: p.avatar, level: p.level, comm: p.comm, muted, setMuted, stars, buddy, speak, speakWords, say, cheer, oops, record }}>{p.children}</C.Provider>;
}
