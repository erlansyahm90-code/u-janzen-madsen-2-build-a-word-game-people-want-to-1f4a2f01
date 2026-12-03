// shots.js — deterministic states for the maker's screenshots.
// Each ?shot= name replays a fixed script of legal shrinks (every word is
// in the dictionary by construction) so a screenshot always shows the game
// exactly as a player would see it: cover, mid-chain, a finished chain,
// and the closing ledger. Real play never passes through here.

const SCRIPTS = {
  play: {
    rounds: [['STARTING', 'STATING']],
    prefill: 'SATI',
  },
  end: {
    rounds: [['STARTING', 'STATING', 'SATING', 'STING', 'TING', 'TIN']],
    prefill: '',
  },
  final: {
    rounds: [
      ['STARTING', 'STATING', 'SATING', 'STING', 'TING', 'TIN'],
      ['STARLING', 'STARING', 'STRING', 'STING', 'TING', 'TIN'],
      ['TRAINER', 'RETINA', 'TRAIN', 'RANT', 'RAT'],
    ],
    prefill: '',
  },
};

export function applyShot(game, name) {
  const script = SCRIPTS[name];
  if (!script) return '';
  script.rounds.forEach((words, i) => {
    for (const w of words) game.attempt(w);
    if (i < script.rounds.length - 1 || name === 'final') {
      game.bank();
      if (game.state.phase === 'roundEnd') game.nextRound();
    }
  });
  return script.prefill;
}
