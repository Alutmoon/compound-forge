// Compound Forge — game state: rounds, timer, scoring, chains.
//
// A game is 3 rounds, one theme each, 90 seconds a round. Forge two
// cards into a real compound word to score; the round's target must be
// met to advance. Scoring, in order of application:
//   base  = compound word length × 10
//   theme = ×2 when the compound's theme matches the round's theme
//   chain = ×N for the Nth consecutive forge inside the 8-second window
//           (chain counts 1, 2, 3… capped at ×5)
//   golden = ×3 when the forged pair is the round's hidden golden pair
// A misfire (two cards that forge nothing) costs 5 seconds and breaks
// the chain. A hint costs 25 points and highlights a real pair.
// Shuffle is free but breaks the chain.

import { Deck, HAND_SIZE } from './deck.js';
import { findCompound } from './words.js';
import { THEMES } from './words.js';
import { makeRng, shuffle } from './random.js';

export const ROUND_SECONDS = 90;
export const CHAIN_WINDOW_MS = 8000;
export const MISFIRE_SECONDS = 5;
export const HINT_COST = 25;
export const MAX_CHAIN = 5;
export const GOLDEN_MULTIPLIER = 3;

export const ROUNDS = [
  { theme: 'nature', target: 300 },
  { theme: 'home', target: 450 },
  { theme: 'sky', target: 600 },
];

export function newGame(seed) {
  const rng = makeRng(seed);
  const state = {
    screen: 'title', // title | play | roundEnd | victory | gameOver
    seed,
    rng,
    roundIndex: 0,
    roundScore: 0,
    totalScore: 0,
    timeLeftMs: ROUND_SECONDS * 1000,
    chain: 0,
    chainExpiresAt: 0,
    chainBest: 0,
    misfires: 0,
    hintsUsed: 0,
    hintsLeft: 3,
    forgedThisRound: [],
    forgedTotal: [],
    goldenPair: null, // {a, b} part words of the hidden golden pair
    goldenFound: false,
    hand: [],
    selected: [], // card ids, 0..2
    hintPair: null, // card ids highlighted by a hint
    message: null, // {kind: 'forge'|'misfire'|'hint'|'info', text}
    messageAt: 0,
    deck: null,
    now: 0,
    lastForgeAt: 0,
    roundTargetsMet: [false, false, false],
    bestWord: null,
    stats: { forges: 0, misfires: 0, hints: 0, golden: 0 },
  };
  return state;
}

export function roundTheme(state) {
  return ROUNDS[state.roundIndex].theme;
}

export function roundTarget(state) {
  return ROUNDS[state.roundIndex].target;
}

export function startRound(state, index) {
  state.roundIndex = index;
  state.roundScore = 0;
  state.timeLeftMs = ROUND_SECONDS * 1000;
  state.chain = 0;
  state.chainExpiresAt = 0;
  state.forgedThisRound = [];
  state.selected = [];
  state.hintPair = null;
  state.hintsLeft = 3;
  state.goldenFound = false;
  state.message = { kind: 'info', text: `${THEMES[roundTheme(state)].icon} Round ${index + 1} — ${THEMES[roundTheme(state)].label}! Forge ${THEMES[roundTheme(state)].label.toLowerCase()} words for DOUBLE points.` };
  state.messageAt = state.now;
  state.deck = new Deck(state.rng, roundTheme(state));
  state.hand = state.deck.ensurePair(state.deck.draw(HAND_SIZE));
  // Hidden golden pair: one real pair already sitting in the hand.
  const pairs = Deck.allPairsInHand(state.hand);
  const golden = pairs.length ? pairs[Math.floor(state.rng() * pairs.length)] : null;
  state.goldenPair = golden
    ? { a: golden.a.word, b: golden.b.word, word: golden.compound.word }
    : null;
  state.screen = 'play';
}

export function startGame(state) {
  state.totalScore = 0;
  state.forgedTotal = [];
  state.bestWord = null;
  state.chainBest = 0;
  state.stats = { forges: 0, misfires: 0, hints: 0, golden: 0 };
  state.roundTargetsMet = [false, false, false];
  startRound(state, 0);
}

// One tick of the clock (dt in ms). Returns 'timeup' when the round ends.
export function tick(state, dt) {
  state.now += dt;
  if (state.screen !== 'play') return null;
  state.timeLeftMs -= dt;
  if (state.chain > 0 && state.now > state.chainExpiresAt) state.chain = 0;
  if (state.timeLeftMs <= 0) {
    state.timeLeftMs = 0;
    return endRound(state);
  }
  return null;
}

function endRound(state) {
  const met = state.roundScore >= roundTarget(state);
  state.roundTargetsMet[state.roundIndex] = met;
  state.totalScore += state.roundScore;
  if (met && state.roundIndex < ROUNDS.length - 1) {
    state.screen = 'roundEnd';
  } else if (met) {
    state.screen = 'victory';
  } else {
    state.screen = 'gameOver';
  }
  return state.screen;
}

export function selectCard(state, cardId) {
  if (state.screen !== 'play') return;
  state.hintPair = null;
  const i = state.selected.indexOf(cardId);
  if (i >= 0) {
    state.selected.splice(i, 1);
    return;
  }
  if (state.selected.length >= 2) state.selected.shift();
  state.selected.push(cardId);
}

// Forge the two selected cards. Returns a result object for the UI.
export function forge(state) {
  if (state.screen !== 'play' || state.selected.length !== 2) return null;
  const [idA, idB] = state.selected;
  const cardA = state.hand.find((c) => c.id === idA);
  const cardB = state.hand.find((c) => c.id === idB);
  if (!cardA || !cardB) return null;
  const compound = findCompound(cardA.word, cardB.word);
  state.selected = [];
  state.hintPair = null;

  if (!compound) {
    state.misfires += 1;
    state.stats.misfires += 1;
    state.chain = 0;
    state.timeLeftMs = Math.max(0, state.timeLeftMs - MISFIRE_SECONDS * 1000);
    state.message = {
      kind: 'misfire',
      text: `💥 MISFIRE — ${cardA.word} + ${cardB.word} is no word. −${MISFIRE_SECONDS}s, chain broken.`,
    };
    state.messageAt = state.now;
    return { ok: false, reason: 'misfire' };
  }

  // Chain: a forge inside the window raises it, otherwise it restarts at 1.
  state.chain = state.now - state.lastForgeAt <= CHAIN_WINDOW_MS ? state.chain + 1 : 1;
  state.chain = Math.min(state.chain, MAX_CHAIN);
  state.chainBest = Math.max(state.chainBest, state.chain);
  state.chainExpiresAt = state.now + CHAIN_WINDOW_MS;
  state.lastForgeAt = state.now;

  const themed = compound.theme === roundTheme(state);
  const golden = state.goldenPair && !state.goldenFound
    && ((compound.a === state.goldenPair.a && compound.b === state.goldenPair.b)
      || (compound.a === state.goldenPair.b && compound.b === state.goldenPair.a));
  if (golden) {
    state.goldenFound = true;
    state.stats.golden += 1;
  }
  let points = compound.word.length * 10;
  const mults = [];
  if (themed) { points *= 2; mults.push('theme ×2'); }
  if (state.chain > 1) { points *= state.chain; mults.push(`chain ×${state.chain}`); }
  if (golden) { points *= GOLDEN_MULTIPLIER; mults.push('GOLDEN ×3'); }

  state.roundScore += points;
  state.stats.forges += 1;
  const entry = { word: compound.word, a: compound.a, b: compound.b, points, theme: compound.theme, golden: !!golden };
  state.forgedThisRound.push(entry);
  state.forgedTotal.push(entry);
  if (!state.bestWord || points > state.bestWord.points) state.bestWord = entry;
  state.deck.forgedWords.add(compound.word);

  // Replace the two spent cards and keep the hand forgeable.
  state.hand = state.hand.filter((c) => c.id !== idA && c.id !== idB);
  state.hand.push(...state.deck.draw(2));
  state.deck.ensurePair(state.hand);
  state.hand = shuffle(state.hand, state.rng);

  state.message = {
    kind: 'forge',
    text: `🔥 ${compound.a} + ${compound.b} = ${compound.word}! +${points}${mults.length ? ` (${mults.join(' · ')})` : ''}${themed ? ' — theme word!' : ''}`,
  };
  state.messageAt = state.now;
  return { ok: true, compound, points, themed, golden, chain: state.chain };
}

export function useHint(state) {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return null;
  const pairs = Deck.allPairsInHand(state.hand);
  if (!pairs.length) return null;
  const pair = pairs[Math.floor(state.rng() * pairs.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.stats.hints += 1;
  state.roundScore = Math.max(0, state.roundScore - HINT_COST);
  state.hintPair = [pair.a.id, pair.b.id];
  state.selected = [pair.a.id, pair.b.id];
  state.message = { kind: 'hint', text: `💡 Hint (−${HINT_COST} pts): ${pair.a.word} + ${pair.b.word} forge a word. Click FORGE!` };
  state.messageAt = state.now;
  return pair;
}

export function shuffleHand(state) {
  if (state.screen !== 'play') return;
  state.chain = 0;
  state.selected = [];
  state.hintPair = null;
  state.hand = shuffle(state.hand, state.rng);
  state.message = { kind: 'info', text: '🔀 Hand shuffled. Chain reset — fresh eyes, fresh pairs.' };
  state.messageAt = state.now;
}

// Rank title for the victory screen, by total score.
export function rankTitle(total) {
  if (total >= 2600) return 'Grand Wordsmith';
  if (total >= 2000) return 'Master of the Forge';
  if (total >= 1500) return 'Journeyman Smith';
  if (total >= 1000) return 'Apprentice Forger';
  return 'Spark Keeper';
}

// Seconds left, whole, for the display.
export function secondsLeft(state) {
  return Math.ceil(state.timeLeftMs / 1000);
}
