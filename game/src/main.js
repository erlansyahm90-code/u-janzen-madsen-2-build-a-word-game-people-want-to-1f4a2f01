// main.js — boots DWINDLE: decode the dictionary, set the press, wire the
// controls, paint the first screen. A ?shot= parameter asks shots.js for a
// deterministic state (the maker's screenshots); ordinary visits skip it.

import { decodeWords, STARTERS } from './words.js';
import { createGame } from './game.js';
import { render, setDictionaryCount } from './render.js';
import { wireInput } from './input.js';
import { applyShot } from './shots.js';

const dictionary = decodeWords();
const game = createGame({ dictionary, starters: STARTERS });

game.state.lastMessage = {
  tone: 'info',
  text: `The press is inked and ready. Shrink ${STARTERS[0]}: drop one letter, rearrange the rest, print a real word.`,
};

const params = new URLSearchParams(location.search);
const prefill = params.has('shot') ? applyShot(game, params.get('shot')) : '';

const input = document.getElementById('attemptInput');
if (prefill) input.value = prefill;

wireInput(game, (attemptText) => render(game, attemptText));
setDictionaryCount(dictionary.size);
render(game, input.value.toUpperCase());
input.focus();
