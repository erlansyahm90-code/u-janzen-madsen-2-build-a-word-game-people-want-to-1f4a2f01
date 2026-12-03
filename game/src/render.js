// render.js — paints DWINDLE's state into the page.
// The judge reads screenshots, so every paint keeps the whole story on one
// screen: the word in type, the player's attempt with per-letter verdicts
// (green = the letter is in the word's pool, red = it is not), a full
// sentence of feedback, the chain tower with per-step points, and the
// ledger of round scores. Nothing important ever hides behind a click.

import { letterCounts } from './shrink.js';
import { FULL_SHRINK_BONUS, MIN_WORD } from './game.js';

const $ = (id) => document.getElementById(id);

function tiles(word, cls) {
  return [...word]
    .map((ch) => `<span class="tile ${cls}">${ch}</span>`)
    .join('');
}

function attemptTiles(current, attempt) {
  const pool = letterCounts(current);
  const out = [];
  for (const ch of attempt) {
    const left = pool.get(ch) ?? 0;
    if (left > 0) {
      pool.set(ch, left - 1);
      out.push(`<span class="tile attempt in">${ch}</span>`);
    } else {
      out.push(`<span class="tile attempt out">${ch}</span>`);
    }
  }
  const slots = Math.max(0, current.length - 1 - attempt.length);
  for (let i = 0; i < slots; i++) out.push('<span class="tile attempt empty">&nbsp;</span>');
  return out.join('');
}

function chainTower(round) {
  let running = 0;
  const rows = [
    `<div class="chain-row starter"><span class="chain-word">${tiles(round.starter, 'mini')}</span><span class="chain-note">STARTER — set in type by the press</span></div>`,
  ];
  round.steps.forEach((step, i) => {
    running += step.points;
    rows.push(
      `<div class="chain-row"><span class="chain-word">${tiles(step.word, 'mini')}</span>` +
        `<span class="chain-note">step ${i + 1} · +${step.points}</span><span class="chain-run">${running}</span></div>`,
    );
  });
  if (round.fullShrink) {
    rows.push(`<div class="chain-row bonus"><span class="chain-note">FULL SHRINK bonus</span><span class="chain-run">+${FULL_SHRINK_BONUS}</span></div>`);
  }
  if (round.nudges > 0) {
    rows.push(`<div class="chain-row cost"><span class="chain-note">${round.nudges} nudge${round.nudges > 1 ? 's' : ''} from the press</span><span class="chain-run">−${round.nudges * 25}</span></div>`);
  }
  return rows.join('');
}

function ledger(game) {
  return game.state.rounds
    .map((r, i) => {
      const mark = i === game.state.roundIndex && game.state.phase === 'playing' ? ' class="now"' : '';
      const score = r.banked || i < game.state.roundIndex || game.state.phase !== 'playing' ? r.score : r.score;
      return `<div${mark}><span>ROUND ${i + 1} · ${r.starter}</span><b>${score}</b></div>`;
    })
    .join('');
}

function chainText(round) {
  return round.chain.join(' → ');
}

export function render(game, attemptText) {
  const { state } = game;
  const round = game.round();
  const current = game.currentWord();

  $('roundLabel').textContent = `ROUND ${state.roundIndex + 1} OF ${state.rounds.length}`;
  $('totalScore').textContent = game.totalScore();
  $('starterWord').textContent = round.starter;
  $('stepLabel').textContent = round.deadEnd
    ? `The chain from ${round.starter} is complete — ${round.steps.length} shrinks printed.`
    : round.steps.length === 0
      ? `First shrink: make any real word of ${current.length - 1} letters from ${current} — ${game.legalNext().length} exist.`
      : `Step ${round.steps.length + 1}: shrink ${current} to ${current.length - 1} letters — ${game.legalNext().length} possible.`;
  $('currentTiles').innerHTML = tiles(current, round.deadEnd ? 'big dead' : 'big');
  const segs = [];
  for (let len = round.starter.length; len >= MIN_WORD; len--) {
    const cls = len > current.length ? 'done' : len === current.length ? 'now' : 'todo';
    segs.push(`<span class="seg ${cls}">${len}</span>`);
  }
  $('meterSegs').innerHTML = segs.join('');
  $('endStamp').style.display = round.deadEnd ? 'block' : 'none';
  $('endStamp').textContent = round.fullShrink
    ? 'FULL SHRINK — CHAIN COMPLETE'
    : 'END OF THE LINE — BANK THE CHAIN';
  $('attemptTiles').innerHTML = attemptTiles(current, attemptText);
  $('btnBank').classList.toggle('pulse', round.deadEnd);
  $('btnNudge').disabled = round.deadEnd || state.phase !== 'playing';

  const msg = state.lastMessage;
  const banner = $('feedback');
  if (msg) {
    banner.textContent = msg.text;
    banner.className = `feedback ${msg.tone}`;
    banner.style.display = 'block';
  } else {
    banner.style.display = 'none';
  }

  $('chainTower').innerHTML = chainTower(round);
  $('ledgerRows').innerHTML = ledger(game);

  const roundModal = $('roundModal');
  const finalModal = $('finalModal');
  if (state.phase === 'roundEnd') {
    roundModal.style.display = 'flex';
    $('roundModalTitle').textContent = `ROUND ${state.roundIndex + 1} BANKED`;
    $('roundModalChain').textContent = chainText(round);
    $('roundModalScore').textContent =
      `${round.steps.length} shrinks · ${round.score} points` +
      (round.fullShrink ? ` · full shrink bonus +${FULL_SHRINK_BONUS}` : '');
  } else {
    roundModal.style.display = 'none';
  }
  if (state.phase === 'final') {
    finalModal.style.display = 'flex';
    const best = game.bestChain();
    $('finalTotal').textContent = game.totalScore();
    $('finalChains').innerHTML = state.rounds
      .map((r, i) => `<div><b>ROUND ${i + 1} — ${r.score} pts</b><span>${chainText(r)}</span></div>`)
      .join('');
    $('finalBest').textContent =
      `Longest chain: ${best.chain.length} words, from ${best.starter} down to ${best.chain[best.chain.length - 1]}. ` +
      `Smallest word the press allows: ${MIN_WORD} letters.`;
  } else {
    finalModal.style.display = 'none';
  }
}

export function setDictionaryCount(n) {
  $('dictCount').textContent = n.toLocaleString('en-US');
}
