// Compound Forge — input: mouse clicks and keyboard.
//
// Clicks land on cards, the FORGE button and the control buttons.
// Keyboard: 1–8 pick a card, Enter forges, Esc clears the pick,
// H hints, Space shuffles, N starts a new game, ? opens how-to-play.
// Overlay buttons carry data-action attributes; this module maps each
// action to a state transition and asks the renderer to redraw.

import { selectCard, forge, useHint, shuffleHand, startGame, startRound } from './state.js';
import { render, showOverlay, hideOverlay, howToHtml, titleHtml, roundEndHtml, victoryHtml, gameOverHtml } from './render.js';

export function bindInput(els, state, redraw) {
  const act = (action) => {
    if (action === 'start') {
      startGame(state);
      hideOverlay(els);
    } else if (action === 'how') {
      showOverlay(els, howToHtml());
    } else if (action === 'close-how') {
      if (state.screen === 'title') showOverlay(els, titleHtml());
      else hideOverlay(els);
    } else if (action === 'next-round') {
      startRound(state, state.roundIndex + 1);
      hideOverlay(els);
    } else if (action === 'restart') {
      startGame(state);
      hideOverlay(els);
    }
    redraw();
  };

  els.hand.addEventListener('click', (ev) => {
    const card = ev.target.closest('.card');
    if (!card) return;
    selectCard(state, Number(card.dataset.id));
    redraw();
  });

  els.forgeBtn.addEventListener('click', () => {
    forge(state);
    afterAction(els, state);
    redraw();
  });

  els.hintBtn.addEventListener('click', () => { useHint(state); redraw(); });
  els.shuffleBtn.addEventListener('click', () => { shuffleHand(state); redraw(); });
  els.howBtn.addEventListener('click', () => showOverlay(els, howToHtml()));
  els.newBtn.addEventListener('click', () => { startGame(state); hideOverlay(els); redraw(); });

  els.overlay.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-action]');
    if (btn) act(btn.dataset.action);
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key >= '1' && ev.key <= '8') {
      const card = state.hand[Number(ev.key) - 1];
      if (card && state.screen === 'play') {
        selectCard(state, card.id);
        redraw();
      }
      return;
    }
    if (ev.key === 'Enter') {
      if (state.screen === 'play') {
        forge(state);
        afterAction(els, state);
        redraw();
      } else if (!els.overlay.classList.contains('hidden')) {
        const btn = els.overlay.querySelector('.big-btn');
        if (btn) act(btn.dataset.action);
      }
      return;
    }
    if (ev.key === 'Escape') {
      state.selected = [];
      state.hintPair = null;
      redraw();
      return;
    }
    if (ev.key === 'h' || ev.key === 'H') { useHint(state); redraw(); return; }
    if (ev.key === ' ') { ev.preventDefault(); shuffleHand(state); redraw(); return; }
    if (ev.key === 'n' || ev.key === 'N') { startGame(state); hideOverlay(els); redraw(); return; }
    if (ev.key === '?') { showOverlay(els, howToHtml()); return; }
  });

  return { act };
}

// After a forge (or any action that can end a round), show the right
// end-of-round overlay. Called after forge and after each clock tick.
export function afterAction(els, state) {
  if (state.screen === 'roundEnd') showOverlay(els, roundEndHtml(state));
  else if (state.screen === 'victory') showOverlay(els, victoryHtml(state));
  else if (state.screen === 'gameOver') showOverlay(els, gameOverHtml(state));
}

export { titleHtml };
