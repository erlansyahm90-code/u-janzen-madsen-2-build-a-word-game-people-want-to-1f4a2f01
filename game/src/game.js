// game.js — DWINDLE's state machine: three rounds, one starter word each.
// A round is a chain: the starter, then every shrink the player prints.
// Scoring is printed on the tin: a shrink to a word of length L at step k
// earns L x k points, reaching a 3-letter word earns the +30 Full Shrink
// bonus, and a Nudge from the press costs 25 points. No clock anywhere:
// the press rewards thinking, not typing speed. Every attempt answers with
// a full sentence of feedback, never a bare "wrong".

import { classifyAttempt, findShrinks, bestShrink, indexBySignature } from './shrink.js';

export const NUDGE_COST = 25;
export const FULL_SHRINK_BONUS = 30;
export const MIN_WORD = 3;

export function createGame({ dictionary, starters }) {
  const wordsBySignature = indexBySignature(dictionary);
  const state = {
    phase: 'playing', // 'playing' | 'roundEnd' | 'final'
    roundIndex: 0,
    rounds: starters.map((starter) => ({
      starter,
      chain: [starter],
      steps: [], // { word, points } for every accepted shrink
      nudges: 0,
      score: 0,
      banked: false,
      deadEnd: false,
      fullShrink: false,
    })),
    lastMessage: null, // { tone: 'good'|'bad'|'info', text }
  };

  const round = () => state.rounds[state.roundIndex];
  const currentWord = () => round().chain[round().chain.length - 1];
  const legalNext = () => findShrinks(currentWord(), wordsBySignature).filter((w) => dictionary.has(w));

  function say(tone, text) {
    state.lastMessage = { tone, text };
    return state.lastMessage;
  }

  function refreshDeadEnd() {
    const r = round();
    r.deadEnd = currentWord().length <= MIN_WORD || legalNext().length === 0;
    r.fullShrink = currentWord().length <= MIN_WORD;
  }
  refreshDeadEnd();

  function attempt(raw) {
    if (state.phase !== 'playing') return say('info', 'This round is banked — start the next one.');
    const word = (raw ?? '').toUpperCase().replace(/[^A-Z]/g, '');
    const cur = currentWord();
    if (!word) return say('info', `Type a word to shrink ${cur} — drop one letter, rearrange the rest.`);
    const cls = classifyAttempt(cur, word);
    if (cls.kind === 'same') {
      return say('bad', `That is ${cur} itself — a shrink must drop exactly one letter.`);
    }
    if (cls.kind === 'foreign') {
      const names = [...new Set(cls.letters)].join(' and ');
      return say('bad', `${word} reaches for ${names}, which ${cls.letters.length > 1 ? 'are' : 'is'} not in ${cur}. A shrink may only use letters ${cur} already has.`);
    }
    if (cls.kind === 'wrong-size') {
      if (cls.dropped < 1) {
        return say('bad', `${word} is longer than ${cur} — a shrink only ever gets smaller, by exactly one letter.`);
      }
      return say('bad', `${word} drops ${cls.dropped} letters from ${cur}. Drop exactly one letter, then rearrange what is left.`);
    }
    if (round().chain.includes(word)) {
      return say('bad', `${word} is already in this chain — the press never prints the same word twice.`);
    }
    if (!dictionary.has(word)) {
      return say('bad', `“${word}” is not in the press dictionary. The letters are right — ${cur} minus one — but the press only prints real words.`);
    }
    const step = round().steps.length + 1;
    const points = word.length * step;
    round().steps.push({ word, points });
    round().chain.push(word);
    round().score += points;
    refreshDeadEnd();
    if (round().fullShrink) {
      round().score += FULL_SHRINK_BONUS;
      return say('good', `${word} — FULL SHRINK! +${points} for the word and +${FULL_SHRINK_BONUS} bonus for reaching three letters. The chain is complete: bank it!`);
    }
    if (round().deadEnd) {
      return say('good', `${word} +${points}. And that is the end of the line — no smaller word can be made from ${word}. Bank the chain!`);
    }
    return say('good', `${word} +${points} (${word.length} letters x step ${step}). ${cur} shrinks on — what is next?`);
  }

  function nudge() {
    if (state.phase !== 'playing') return null;
    const hint = bestShrink(currentWord(), wordsBySignature, dictionary);
    if (!hint) {
      say('info', `The press has no suggestion — ${currentWord()} cannot shrink any further.`);
      return null;
    }
    round().nudges += 1;
    round().score = Math.max(0, round().score - NUDGE_COST);
    say('info', `The press leans over: “${currentWord()} can shrink to ${hint}.” (−${NUDGE_COST} points for the whisper.)`);
    return hint;
  }

  function bank() {
    if (state.phase !== 'playing') return;
    round().banked = true;
    state.phase = state.roundIndex >= state.rounds.length - 1 ? 'final' : 'roundEnd';
    const r = round();
    say('info', `Round ${state.roundIndex + 1} banked: ${r.chain.length - 1} shrinks, ${r.score} points.`);
  }

  function nextRound() {
    if (state.phase !== 'roundEnd') return;
    state.roundIndex += 1;
    state.phase = 'playing';
    refreshDeadEnd();
    say('info', `Round ${state.roundIndex + 1}: the press sets ${currentWord()} in type. Shrink it!`);
  }

  function totalScore() {
    return state.rounds.reduce((sum, r) => sum + r.score, 0);
  }

  function bestChain() {
    return state.rounds.reduce((a, b) => (b.chain.length > a.chain.length ? b : a), state.rounds[0]);
  }

  return {
    state,
    round,
    currentWord,
    legalNext,
    attempt,
    nudge,
    bank,
    nextRound,
    totalScore,
    bestChain,
  };
}
