export type Tile = { word: string; emoji: string };
export const SPEECH_CATEGORIES: { key: string; title: string; bg: string; tiles: Tile[] }[] = [
  { key: "feelings", title: "Feelings", bg: "var(--rose)", tiles: [
    { word: "happy", emoji: "😊" }, { word: "sad", emoji: "😢" }, { word: "tired", emoji: "😴" }, { word: "angry", emoji: "😠" },
    { word: "scared", emoji: "😨" }, { word: "excited", emoji: "🤩" }, { word: "sick", emoji: "🤒" }, { word: "calm", emoji: "😌" },
    { word: "hurt", emoji: "🤕" }, { word: "okay", emoji: "🙂" }, { word: "worried", emoji: "😟" }, { word: "proud", emoji: "🥳" } ] },
  { key: "wants", title: "I want", bg: "var(--mint)", tiles: [
    { word: "water", emoji: "💧" }, { word: "food", emoji: "🍽️" }, { word: "play", emoji: "🧸" }, { word: "music", emoji: "🎵" },
    { word: "hug", emoji: "🤗" }, { word: "quiet", emoji: "🤫" }, { word: "book", emoji: "📖" }, { word: "outside", emoji: "🌳" },
    { word: "screen", emoji: "📱" }, { word: "rest", emoji: "🛋️" }, { word: "bath", emoji: "🛁" }, { word: "snack", emoji: "🍪" } ] },
  { key: "actions", title: "Actions", bg: "var(--sky)", tiles: [
    { word: "go", emoji: "🟢" }, { word: "stop", emoji: "🛑" }, { word: "more", emoji: "➕" }, { word: "finished", emoji: "✅" },
    { word: "help", emoji: "🙋" }, { word: "wait", emoji: "⏳" }, { word: "yes", emoji: "👍" }, { word: "no", emoji: "👎" },
    { word: "look", emoji: "👀" }, { word: "eat", emoji: "😋" }, { word: "drink", emoji: "🥤" }, { word: "sleep", emoji: "🌙" } ] },
  { key: "people", title: "People", bg: "var(--lilac)", tiles: [
    { word: "mum", emoji: "👩" }, { word: "dad", emoji: "👨" }, { word: "teacher", emoji: "🧑‍🏫" }, { word: "friend", emoji: "🧒" },
    { word: "me", emoji: "🙋‍♂️" }, { word: "you", emoji: "🫵" }, { word: "grandma", emoji: "👵" }, { word: "grandpa", emoji: "👴" },
    { word: "baby", emoji: "👶" }, { word: "doctor", emoji: "🧑‍⚕️" }, { word: "brother", emoji: "👦" }, { word: "sister", emoji: "👧" } ] },
  { key: "food", title: "Food", bg: "var(--sun)", tiles: [
    { word: "apple", emoji: "🍎" }, { word: "banana", emoji: "🍌" }, { word: "bread", emoji: "🍞" }, { word: "milk", emoji: "🥛" },
    { word: "rice", emoji: "🍚" }, { word: "biscuit", emoji: "🍪" }, { word: "egg", emoji: "🥚" }, { word: "juice", emoji: "🧃" },
    { word: "cheese", emoji: "🧀" }, { word: "chapati", emoji: "🫓" }, { word: "pasta", emoji: "🍝" }, { word: "ice cream", emoji: "🍦" } ] },
];
export const STARTERS = ["I want", "I feel", "I see", "I like"];
