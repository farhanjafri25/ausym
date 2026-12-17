/** Every fixed line the animal friend says. The voice script turns these into audio files,
 *  and the app plays the matching file (it falls back to the browser voice for anything else). */

/** How a line is looked up in the audio manifest: lowercase, single spaces. */
export const norm = (t: string) => t.toLowerCase().replace(/\s+/g, " ").trim();

export const CHEERS = ["Yay! You did it!", "Woohoo! Great job!", "Hooray! Super!", "Wow! You're amazing!", "Yippee! That's right!"];
export const OOPSIES = ["Oopsie! Let's try again!", "Almost! You can do it!", "Hmm, try another one!", "No worries! Try again!"];

export const FIXED_PHRASES = [
  ...CHEERS, ...OOPSIES,
  "Hee hee! Hello!",
  "Let's go home!",
  "Help is coming! Take a big breath. You're doing great!",
  "Okay! Let's stop and go home.",
  "Okay! A grown-up will help you with the toilet.",
  "Time for a little break. Nice and calm.",
  "You found a match!", "Not a match. Try another!",
  "A pair! Yay!", "Good trying! Look again.",
  "It fits! Hooray!", "Good trying! Try another spot.",
  "Write your name",
];
