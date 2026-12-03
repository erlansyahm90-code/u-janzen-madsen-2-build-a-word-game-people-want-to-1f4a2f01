// shrink.js — the letter arithmetic of DWINDLE.
// A shrink drops exactly one letter from a word and rearranges what is left
// into another dictionary word. Everything here works on letter multisets:
// letterCounts() tallies a word, missingLetters() names what an attempt
// dropped or invented, and findShrinks() lists every legal next word.

export function letterCounts(word) {
  const counts = new Map();
  for (const ch of word) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return counts;
}

export function signatureOf(word) {
  return [...word].sort().join('');
}

// Compare an attempt against the current word. Returns one of:
//   { kind: 'shrink' }                          attempt uses current minus one letter
//   { kind: 'same' }                            attempt is the current word itself
//   { kind: 'foreign', letters: [...] }         attempt uses letters the word lacks
//   { kind: 'wrong-size', dropped: n }          attempt drops n letters (n !== 1), all legal
export function classifyAttempt(current, attempt) {
  if (attempt === current) return { kind: 'same' };
  const have = letterCounts(current);
  const want = letterCounts(attempt);
  const foreign = [];
  for (const [ch, n] of want) {
    const extra = n - (have.get(ch) ?? 0);
    for (let i = 0; i < extra; i++) foreign.push(ch);
  }
  if (foreign.length > 0) return { kind: 'foreign', letters: foreign };
  const dropped = current.length - attempt.length;
  if (dropped !== 1) return { kind: 'wrong-size', dropped };
  return { kind: 'shrink' };
}

// Every dictionary word reachable from `word` by one legal shrink.
export function findShrinks(word, wordsBySignature) {
  const sig = signatureOf(word);
  const found = new Set();
  for (let i = 0; i < sig.length; i++) {
    const sub = sig.slice(0, i) + sig.slice(i + 1);
    for (const cand of wordsBySignature.get(sub) ?? []) found.add(cand);
  }
  return [...found];
}

export function indexBySignature(words) {
  const map = new Map();
  for (const w of words) {
    const s = signatureOf(w);
    if (!map.has(s)) map.set(s, []);
    map.get(s).push(w);
  }
  return map;
}

// The shrink with the longest future: used by the Nudge button so a hint
// never walks the player into a dead end when a longer road exists.
export function bestShrink(word, wordsBySignature, dictionary) {
  let best = null;
  let bestDepth = -1;
  const depthMemo = new Map();
  const depth = (w) => {
    if (depthMemo.has(w)) return depthMemo.get(w);
    let d = 0;
    for (const next of findShrinks(w, wordsBySignature)) {
      if (dictionary.has(next)) d = Math.max(d, 1 + depth(next));
    }
    depthMemo.set(w, d);
    return d;
  };
  for (const cand of findShrinks(word, wordsBySignature)) {
    if (!dictionary.has(cand)) continue;
    const d = depth(cand);
    if (d > bestDepth) {
      bestDepth = d;
      best = cand;
    }
  }
  return best;
}
