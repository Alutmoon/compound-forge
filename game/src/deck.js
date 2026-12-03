// Compound Forge — the deck and the hand.
//
// The deck is built from whole compounds, not loose letters: we pick a
// set of compounds, put both parts of each into the deck and shuffle.
// That keeps every card forgeable with something, and lets one part
// (SUN, HOUSE, BALL…) serve several different compounds.
//
// The one promise the deck keeps: the hand always holds at least one
// forgeable pair. ensurePair() enforces it after every deal.

import { COMPOUNDS, PART_INDEX, findCompound } from './words.js';
import { pickN, shuffle } from './random.js';

export const HAND_SIZE = 8;

export class Deck {
  constructor(rng, roundTheme) {
    this.rng = rng;
    this.roundTheme = roundTheme;
    this.forgedWords = new Set();
    this.cards = [];
    this.nextId = 1;
    this.rebuild();
  }

  // Build a fresh deck: favour the round's theme, then fill with others.
  rebuild() {
    const themed = COMPOUNDS.filter((c) => c.theme === this.roundTheme && !this.forgedWords.has(c.word));
    const other = COMPOUNDS.filter((c) => c.theme !== this.roundTheme && !this.forgedWords.has(c.word));
    const chosen = pickN(themed, Math.min(9, themed.length), this.rng)
      .concat(pickN(other, 6, this.rng));
    const parts = [];
    for (const c of chosen) parts.push(c.a, c.b);
    this.cards = shuffle(parts, this.rng).map((word) => ({ id: this.nextId++, word }));
  }

  draw(n) {
    const out = [];
    while (out.length < n) {
      if (this.cards.length === 0) this.rebuild();
      if (this.cards.length === 0) break; // every compound forged: genuinely done
      out.push(this.cards.pop());
    }
    return out;
  }

  // Does this hand contain a forgeable pair? Returns [cardA, cardB] or null.
  static findPairInHand(hand) {
    for (let i = 0; i < hand.length; i++) {
      for (let j = i + 1; j < hand.length; j++) {
        if (findCompound(hand[i].word, hand[j].word)) return [hand[i], hand[j]];
      }
    }
    return null;
  }

  // Every pair the hand can forge right now (for hints and the AI-free
  // guarantee; capped at a handful so the hint stays a hint).
  static allPairsInHand(hand) {
    const pairs = [];
    for (let i = 0; i < hand.length; i++) {
      for (let j = i + 1; j < hand.length; j++) {
        const c = findCompound(hand[i].word, hand[j].word);
        if (c) pairs.push({ a: hand[i], b: hand[j], compound: c });
      }
    }
    return pairs;
  }

  // Guarantee a forgeable pair: if the hand has none, swap one card out
  // for the partner of another card still in the hand.
  ensurePair(hand) {
    if (Deck.findPairInHand(hand)) return hand;
    for (let i = 0; i < hand.length; i++) {
      const partners = (PART_INDEX.get(hand[i].word) || [])
        .map((c) => (c.a === hand[i].word ? c.b : c.a))
        .filter((p) => !hand.some((h) => h.word === p));
      if (partners.length) {
        const swapIndex = (i + 3) % hand.length;
        hand[swapIndex] = { id: this.nextId++, word: partners[0] };
        return hand;
      }
    }
    return hand; // no partner exists anywhere (should not happen)
  }
}

// Re-exported for callers that only need the lookup helper.
export { findCompound };
