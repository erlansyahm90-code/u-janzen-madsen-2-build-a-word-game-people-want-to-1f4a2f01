// input.js — keyboard, mouse and buttons.
// The player types into one input (or clicks type blocks to borrow their
// letters), Enter prints the shrink, and the three press buttons do the
// rest: SHRINK IT, NUDGE (−25) and BANK. After every action the page is
// repainted by the callback main.js supplies, and the press makes its
// little noises: clack for keys, chime for a good shrink, thunk for a
// rejected one, fanfare for a banked chain.

import { sound } from './sound.js';

export function wireInput(game, repaint) {
  const input = document.getElementById('attemptInput');
  const attempt = () => input.value.toUpperCase().replace(/[^A-Z]/g, '');

  function submit() {
    const before = game.state.lastMessage;
    game.attempt(attempt());
    const msg = game.state.lastMessage;
    if (msg && msg !== before) {
      if (msg.tone === 'good') {
        sound.chime(game.round().steps.length);
        input.value = '';
      } else if (msg.tone === 'bad') {
        sound.thunk();
      }
    }
    repaint(attempt());
    input.focus();
  }

  input.addEventListener('input', () => {
    input.value = attempt();
    sound.clack();
    repaint(attempt());
  });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      submit();
    }
  });

  document.getElementById('btnShrink').addEventListener('click', submit);
  document.getElementById('btnNudge').addEventListener('click', () => {
    sound.unlock();
    game.nudge();
    repaint(attempt());
    input.focus();
  });
  document.getElementById('btnBank').addEventListener('click', () => {
    game.bank();
    sound.fanfare();
    repaint(attempt());
  });
  document.getElementById('btnNextRound').addEventListener('click', () => {
    game.nextRound();
    input.value = '';
    repaint('');
    input.focus();
  });
  document.getElementById('btnAgain').addEventListener('click', () => location.reload());

  // Clicking a type block borrows its letter for the attempt, as long as
  // the pool still holds an unused copy of it.
  document.getElementById('currentTiles').addEventListener('click', (ev) => {
    const tile = ev.target.closest('.tile');
    if (!tile) return;
    sound.unlock();
    const letter = tile.textContent;
    const pool = {};
    for (const ch of game.currentWord()) pool[ch] = (pool[ch] ?? 0) + 1;
    for (const ch of attempt()) pool[ch] = (pool[ch] ?? 0) - 1;
    if ((pool[letter] ?? 0) > 0) {
      input.value = attempt() + letter;
      sound.clack();
      repaint(attempt());
    }
    input.focus();
  });

  document.addEventListener('pointerdown', () => sound.unlock(), { once: true });
  return { attempt };
}
