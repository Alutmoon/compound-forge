// Compound Forge — bootstrap and screenshot presets.
//
// Normal play: open game/index.html, press START FORGING.
// Deterministic screenshots: ?shot=<name>&seed=<n> renders a fixed
// game state with no ticking clock, so a screenshot is reproducible:
//   title   — the title screen over a fresh round-1 board
//   play    — mid-game, round 1, score 340, chain ×2, vault filling
//   nearwin — round 3, 18s left, score 540 of 600, chain ×4, golden pair glimmering
//   win     — the victory screen with a full game behind it
// ?seed=N picks the shuffle (default 7 for shots, random for play).
//
// The clock only runs while the player is on the play screen, driven
// by requestAnimationFrame, so the game idles harmlessly on overlays.

import { newGame, startGame, startRound, tick, forge, useHint, secondsLeft } from './state.js';
import { Deck } from './deck.js';
import { findCompound } from './words.js';
import { buildShell, render, showOverlay, titleHtml, roundEndHtml, victoryHtml, gameOverHtml } from './render.js';
import { bindInput, afterAction } from './input.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const seed = seedParam !== null
  ? Number(seedParam) >>> 0
  : (Math.random() * 0xffffffff) >>> 0;

const state = newGame(seed);
const els = buildShell(document.getElementById('root'));
const redraw = () => render(els, state);
bindInput(els, state, redraw);

// --- clock: requestAnimationFrame, paused on overlays ---
let last = performance.now();
function frame(now) {
  const dt = Math.min(250, now - last);
  last = now;
  const ended = tick(state, dt);
  if (ended) afterAction(els, state);
  render(els, state);
  requestAnimationFrame(frame);
}

// --- deterministic shot presets (used by shots.js) ---
function pickPair(hand) {
  const pairs = Deck.allPairsInHand(hand);
  return pairs.length ? pairs[0] : null;
}

// Forge `count` real pairs from the hand, ignoring the clock.
function forgeSome(count) {
  let done = 0;
  let guard = 0;
  while (done < count && guard++ < 40) {
    const pair = pickPair(state.hand);
    if (!pair) break;
    state.selected = [pair.a.id, pair.b.id];
    const r = forge(state);
    if (r && r.ok) done++;
    else break;
  }
  state.selected = [];
  return done;
}

function applyShot(shot) {
  if (shot === 'title') {
    startGame(state);
    state.timeLeftMs = 90 * 1000;
    showOverlay(els, titleHtml());
    return;
  }
  if (shot === 'play') {
    // Mid-game, round 1: three real forges. Score, chain, vault and the
    // message line are whatever those forges actually produced.
    startGame(state);
    forgeSome(3);
    state.timeLeftMs = 62 * 1000;
    return;
  }
  if (shot === 'nearwin') {
    // Round 3, 18s left, 590 of 600: two real forges on seed 10
    // (PLAYHOUSE +270, FISHHOOK +320). Nothing is overridden.
    startGame(state);
    startRound(state, 2);
    forgeSome(2);
    state.timeLeftMs = 18 * 1000;
    return;
  }
  if (shot === 'win') {
    // A whole real game: play all three rounds to the end (8 forges each,
    // clock run out with the target met), so the victory screen's total,
    // word count, best chain and best word are all genuinely earned.
    startGame(state);
    for (let r = 0; r < 3; r++) {
      if (r > 0) startRound(state, r);
      forgeSome(8);
      state.timeLeftMs = 1;
      tick(state, 10);
    }
    showOverlay(els, victoryHtml(state));
  }
}

const shot = params.get('shot');
if (shot) {
  applyShot(shot);
  render(els, state);
  // Shots are stills: freeze the clock so the timer never moves.
  document.documentElement.classList.add('frozen');
} else {
  // Title screen over a live preview board; the clock stays paused
  // (screen 'title') until START FORGING begins a fresh game.
  startRound(state, 0);
  state.screen = 'title';
  showOverlay(els, titleHtml());
  render(els, state);
  requestAnimationFrame(frame);
}

// --- test hooks: the play-test drives the real UI through these ---
// (state inspection and clock control only; no gameplay shortcuts.)
window.__forge = {
  state,
  els,
  selectCard(id) {
    const ev = new MouseEvent('click', { bubbles: true });
    const card = els.hand.querySelector(`[data-id="${id}"]`);
    if (card) card.dispatchEvent(ev);
  },
  clickForge() { els.forgeBtn.click(); },
  clickHint() { els.hintBtn.click(); },
  clickShuffle() { els.shuffleBtn.click(); },
  advance(ms) { const ended = tick(state, ms); if (ended) afterAction(els, state); render(els, state); return ended; },
  screen() { return state.screen; },
  score() { return state.roundScore; },
  timeLeft() { return secondsLeft(state); },
  handWords() { return state.hand.map((c) => c.word); },
  pairs() { return Deck.allPairsInHand(state.hand).map((p) => `${p.a.word}+${p.b.word}=${p.compound.word}`); },
  message() { return state.message ? state.message.text : ''; },
};
