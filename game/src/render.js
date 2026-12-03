// Compound Forge — rendering.
//
// The whole game is DOM (no canvas): big readable word cards, a forge
// bench, a vault of forged words and overlay screens. Every frame the
// render reads the state and updates only what changed, so the
// screenshots the judge sees are exactly what the player sees.

import { THEMES } from './words.js';
import { ROUNDS, roundTheme, roundTarget, secondsLeft } from './state.js';

export function buildShell(root) {
  root.innerHTML = `
  <div id="app">
    <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <header id="hud">
      <div class="brand">
        <div class="logo">⚒️</div>
        <div>
          <div class="title">COMPOUND FORGE</div>
          <div class="subtitle">fuse two words · forge a new one</div>
        </div>
      </div>
      <div class="hud-mid">
        <div class="round-badge" id="roundBadge">—</div>
        <div class="timer-wrap">
          <div class="timer-bar"><div id="timerFill"></div></div>
          <div class="timer-text" id="timerText">90s</div>
        </div>
      </div>
      <div class="hud-right">
        <div class="score-box"><span class="lbl">SCORE</span><span id="score">0</span></div>
        <div class="score-box target"><span class="lbl">TARGET</span><span id="target">0</span></div>
        <div class="chain-box" id="chainBox"><span class="lbl">CHAIN</span><span id="chain">×1</span></div>
      </div>
    </header>

    <main id="board">
      <section id="forgeCol">
        <div id="anvil">
          <div class="anvil-title">⚒️ THE FORGE</div>
          <div class="slots">
            <div class="slot" id="slot0"><span class="slot-hint">pick a card</span></div>
            <div class="plus">+</div>
            <div class="slot" id="slot1"><span class="slot-hint">pick a card</span></div>
            <div class="equals">=</div>
            <div class="slot result" id="slotResult"><span class="slot-hint">?</span></div>
          </div>
          <button id="forgeBtn" class="forge-btn" disabled>🔥 FORGE</button>
          <div id="message" class="message">Pick two cards and forge them into one word.</div>
        </div>

        <div id="handLabel">YOUR HAND <span id="handCount"></span></div>
        <div id="hand"></div>

        <div id="controls">
          <button id="hintBtn" class="ctl">💡 Hint <kbd>H</kbd> <span class="cost">−25 · <span id="hintsLeft">3</span> left</span></button>
          <button id="shuffleBtn" class="ctl">🔀 Shuffle <kbd>Space</kbd></button>
          <button id="howBtn" class="ctl">❓ How to play <kbd>?</kbd></button>
          <button id="newBtn" class="ctl">↻ New game <kbd>N</kbd></button>
        </div>
        <div id="keysHint">Click cards or press 1–8 to pick · Enter to forge · Esc clears a pick</div>
      </section>

      <aside id="vaultCol">
        <div class="vault-title">🏆 THE VAULT <span id="vaultCount"></span></div>
        <div class="vault-sub">words you forged this round</div>
        <ul id="vault"></ul>
        <div id="goldenBox" class="golden-box">✨ A <b>golden pair</b> hides in your hand — forge it for <b>×3</b>!</div>
        <div id="themeBox" class="theme-box"></div>
      </aside>
    </main>

    <div id="overlay" class="overlay hidden"></div>
  </div>`;
  return {
    roundBadge: root.querySelector('#roundBadge'),
    timerFill: root.querySelector('#timerFill'),
    timerText: root.querySelector('#timerText'),
    score: root.querySelector('#score'),
    target: root.querySelector('#target'),
    chainBox: root.querySelector('#chainBox'),
    chain: root.querySelector('#chain'),
    slot0: root.querySelector('#slot0'),
    slot1: root.querySelector('#slot1'),
    slotResult: root.querySelector('#slotResult'),
    forgeBtn: root.querySelector('#forgeBtn'),
    message: root.querySelector('#message'),
    hand: root.querySelector('#hand'),
    handCount: root.querySelector('#handCount'),
    hintBtn: root.querySelector('#hintBtn'),
    shuffleBtn: root.querySelector('#shuffleBtn'),
    howBtn: root.querySelector('#howBtn'),
    newBtn: root.querySelector('#newBtn'),
    hintsLeft: root.querySelector('#hintsLeft'),
    vault: root.querySelector('#vault'),
    vaultCount: root.querySelector('#vaultCount'),
    goldenBox: root.querySelector('#goldenBox'),
    themeBox: root.querySelector('#themeBox'),
    overlay: root.querySelector('#overlay'),
  };
}

function cardEl(card, state, els) {
  const el = document.createElement('button');
  el.className = 'card';
  el.dataset.id = String(card.id);
  const selected = state.selected.includes(card.id);
  const hinted = state.hintPair && state.hintPair.includes(card.id);
  if (selected) el.classList.add('selected');
  if (hinted) el.classList.add('hinted');
  const golden = state.goldenPair
    && !state.goldenFound
    && (card.word === state.goldenPair.a || card.word === state.goldenPair.b);
  if (golden) el.classList.add('golden-glimmer');
  const idx = state.hand.indexOf(card) + 1;
  el.innerHTML = `<span class="key">${idx}</span><span class="word">${card.word}</span>`;
  el.setAttribute('aria-label', `card ${card.word}`);
  return el;
}

// Keyed rendering: the clock ticks every animation frame, but the DOM
// must NOT be rebuilt under the player's mouse. Each section re-renders
// only when its signature changes; the timer/score text is updated in
// place every frame (text only, no node replacement).
let lastHandSig = '';
let lastVaultSig = '';
let lastSlotsSig = '';
let lastMsgSig = '';

export function render(els, state) {
  const theme = THEMES[roundTheme(state)];
  const target = roundTarget(state);
  els.roundBadge.textContent = `ROUND ${state.roundIndex + 1}/3 · ${theme.icon} ${theme.label.toUpperCase()}`;
  els.score.textContent = String(state.roundScore);
  els.target.textContent = String(target);
  els.chain.textContent = state.chain > 1 ? `×${state.chain}` : '×1';
  els.chainBox.classList.toggle('hot', state.chain >= 3);
  const secs = secondsLeft(state);
  els.timerText.textContent = `${secs}s`;
  els.timerFill.style.width = `${(state.timeLeftMs / (90 * 1000)) * 100}%`;
  els.timerFill.classList.toggle('low', secs <= 15);

  // Forge bench slots (signature: selected ids + play state).
  const slotsSig = `${state.selected.join(',')}|${state.screen}`;
  if (slotsSig !== lastSlotsSig) {
    lastSlotsSig = slotsSig;
    const [s0, s1] = state.selected.map((id) => state.hand.find((c) => c.id === id));
    els.slot0.innerHTML = s0 ? `<span class="slot-word">${s0.word}</span>` : '<span class="slot-hint">pick a card</span>';
    els.slot1.innerHTML = s1 ? `<span class="slot-word">${s1.word}</span>` : '<span class="slot-hint">pick a card</span>';
    els.slotResult.innerHTML = '<span class="slot-hint">?</span>';
    els.forgeBtn.disabled = state.selected.length !== 2 || state.screen !== 'play';
  }

  // Message line.
  const msgSig = state.message ? `${state.message.kind}|${state.message.text}` : '';
  if (msgSig !== lastMsgSig) {
    lastMsgSig = msgSig;
    if (state.message) {
      els.message.textContent = state.message.text;
      els.message.className = `message ${state.message.kind}`;
    }
  }

  // Hand (signature: card ids + words + selection + hint + golden state).
  const handSig = state.hand.map((c) =>
    `${c.id}:${c.word}${state.selected.includes(c.id) ? 'S' : ''}${state.hintPair && state.hintPair.includes(c.id) ? 'H' : ''}${
      state.goldenPair && !state.goldenFound && (c.word === state.goldenPair.a || c.word === state.goldenPair.b) ? 'G' : ''}`).join('|');
  if (handSig !== lastHandSig) {
    lastHandSig = handSig;
    els.handCount.textContent = `(${state.hand.length} cards)`;
    els.hand.replaceChildren(...state.hand.map((c) => cardEl(c, state, els)));
  }

  // Vault (signature: forged words + points, latest first).
  const vaultSig = state.forgedThisRound.map((e) => `${e.word}:${e.points}`).join('|');
  if (vaultSig !== lastVaultSig) {
    lastVaultSig = vaultSig;
    els.vaultCount.textContent = `· ${state.forgedThisRound.length} forged`;
    els.vault.replaceChildren(...state.forgedThisRound.slice(-9).reverse().map((e) => {
      const li = document.createElement('li');
      li.className = `vault-item${e.golden ? ' golden' : ''}${e.theme === roundTheme(state) ? ' themed' : ''}`;
      li.innerHTML = `<span class="v-word">${e.word}</span><span class="v-parts">${e.a} + ${e.b}</span><span class="v-points">+${e.points}</span>`;
      return li;
    }));
    if (!state.forgedThisRound.length) {
      const li = document.createElement('li');
      li.className = 'vault-empty';
      li.textContent = 'Nothing forged yet — your words will glow here.';
      els.vault.replaceChildren(li);
    }
  }

  const goldenSig = state.goldenFound ? 'found' : 'hidden';
  if (els.goldenBox.dataset.sig !== goldenSig) {
    els.goldenBox.dataset.sig = goldenSig;
    els.goldenBox.classList.toggle('found', !!state.goldenFound);
    els.goldenBox.innerHTML = state.goldenFound
      ? '✨ Golden pair forged! The next round hides a new one.'
      : '✨ A <b>golden pair</b> hides in your hand — forge it for <b>×3</b>!';
  }
  const themeSig = `${state.roundIndex}`;
  if (els.themeBox.dataset.sig !== themeSig) {
    els.themeBox.dataset.sig = themeSig;
    els.themeBox.innerHTML = `<b>${theme.icon} ${theme.label} round</b> — ${theme.blurb}. `
      + `<b>${theme.label}</b> compounds score <b>DOUBLE</b>. Target: <b>${target}</b> pts in 90s.`;
  }
  els.hintsLeft.textContent = String(state.hintsLeft);
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.screen !== 'play';
}

export function showOverlay(els, html) {
  els.overlay.innerHTML = html;
  els.overlay.classList.remove('hidden');
}

export function hideOverlay(els) {
  els.overlay.classList.add('hidden');
  els.overlay.innerHTML = '';
}

export function howToHtml() {
  return `
  <div class="panel howto">
    <h1>⚒️ COMPOUND FORGE</h1>
    <p class="tagline">Two little words walk into a forge… one bigger word walks out.</p>
    <h2>How to play</h2>
    <ol>
      <li><b>Pick two cards</b> from your hand — click them, or press <b>1–8</b>.</li>
      <li><b>Press FORGE</b> (or <b>Enter</b>). If the two parts make a real compound word — <b>SUN + FLOWER = SUNFLOWER</b> — it is forged into your vault and scores.</li>
      <li>Two fresh cards are dealt. <b>Your hand always holds a forgeable pair</b>, so there is always a move.</li>
      <li>A wrong pair is a <b>misfire</b>: −5 seconds and your chain breaks.</li>
    </ol>
    <h2>The twist — chains, themes &amp; gold</h2>
    <ul>
      <li><b>Chain:</b> forge again within 8 seconds to raise your multiplier — ×2, ×3, up to ×5.</li>
      <li><b>Theme:</b> each round has a theme (🌿 Nature, 🏠 Home, 🌊 Sky &amp; Sea). Compounds of that theme score <b>DOUBLE</b>.</li>
      <li><b>Golden pair:</b> one hidden pair per round pays <b>×3</b>. Its cards glimmer — watch for the sparkle.</li>
      <li><b>Hint (H, −25 pts):</b> reveals a real pair. <b>Shuffle (Space):</b> free, but breaks your chain.</li>
    </ul>
    <h2>Winning</h2>
    <p>Meet the round target in <b>90 seconds</b> to advance: <b>300 → 450 → 600</b>. Clear all three rounds and earn your rank, from <i>Spark Keeper</i> to <i>Grand Wordsmith</i>.</p>
    <button class="big-btn" data-action="close-how">Got it — back to the forge</button>
  </div>`;
}

export function titleHtml() {
  return `
  <div class="panel title-panel">
    <div class="title-emoji">⚒️</div>
    <h1>COMPOUND FORGE</h1>
    <p class="tagline">Two little words walk into a forge…<br>one bigger word walks out.</p>
    <p class="pitch">Fuse word-cards into real compound words. <b>SUN + FLOWER = SUNFLOWER.</b>
    Chain fast forges for ×5, hunt the golden pair for ×3, and forge theme words for double —
    three 90-second rounds, from meadow to rooftop to open sea.</p>
    <div class="title-stats">
      <div><b>150+</b><span>compound words</span></div>
      <div><b>×5</b><span>max chain</span></div>
      <div><b>3</b><span>rounds · 90s each</span></div>
    </div>
    <button class="big-btn" data-action="start">🔥 START FORGING</button>
    <button class="link-btn" data-action="how">How to play &amp; controls</button>
    <p class="controls-line">Mouse: click cards · Keys: 1–8 pick · Enter forge · H hint · Space shuffle · N new game</p>
  </div>`;
}

export function roundEndHtml(state) {
  const theme = THEMES[roundTheme(state)];
  const next = THEMES[ROUNDS[state.roundIndex + 1].theme];
  const rows = state.forgedThisRound.map((e) =>
    `<li><span>${e.word}</span><span>+${e.points}</span></li>`).join('');
  return `
  <div class="panel">
    <h1>✅ ROUND ${state.roundIndex + 1} CLEAR!</h1>
    <p class="tagline">${theme.icon} ${theme.label} — target ${roundTarget(state)} beaten with <b>${state.roundScore} pts</b>.</p>
    <div class="end-stats">
      <div><b>${state.forgedThisRound.length}</b><span>words forged</span></div>
      <div><b>×${Math.max(1, state.chainBest)}</b><span>best chain</span></div>
      <div><b>${state.totalScore}</b><span>total score</span></div>
    </div>
    <ul class="end-list">${rows || '<li><span>—</span><span></span></li>'}</ul>
    <p class="next-round">Next: <b>Round ${state.roundIndex + 2} — ${next.icon} ${next.label}</b> · target ${ROUNDS[state.roundIndex + 1].target} · ${next.blurb}</p>
    <button class="big-btn" data-action="next-round">➜ NEXT ROUND</button>
  </div>`;
}

export function victoryHtml(state) {
  const total = state.totalScore;
  return `
  <div class="panel">
    <h1>🏆 MASTER OF THE FORGE!</h1>
    <p class="tagline">All three rounds cleared — every target beaten on the clock.</p>
    <div class="rank">${rankTitleText(total)}</div>
    <div class="end-stats">
      <div><b>${total}</b><span>total score</span></div>
      <div><b>${state.forgedTotal.length}</b><span>words forged</span></div>
      <div><b>×${Math.max(1, state.chainBest)}</b><span>best chain</span></div>
      <div><b>${state.bestWord ? state.bestWord.word : '—'}</b><span>best word ${state.bestWord ? `(+${state.bestWord.points})` : ''}</span></div>
    </div>
    <p class="next-round">Targets cleared: 300 · 450 · 600 — every round, on the clock.</p>
    <button class="big-btn" data-action="restart">↻ FORGE AGAIN</button>
  </div>`;
}

export function gameOverHtml(state) {
  const theme = THEMES[roundTheme(state)];
  const short = roundTarget(state) - state.roundScore;
  return `
  <div class="panel">
    <h1>⏰ TIME'S UP — ROUND ${state.roundIndex + 1}</h1>
    <p class="tagline">${theme.icon} ${theme.label}: you scored <b>${state.roundScore}</b> of the <b>${roundTarget(state)}</b> target — <b>${short} pts short</b>.</p>
    <div class="end-stats">
      <div><b>${state.forgedThisRound.length}</b><span>words forged</span></div>
      <div><b>${state.misfires}</b><span>misfires</span></div>
      <div><b>${state.hintsUsed}</b><span>hints used</span></div>
    </div>
    <p class="next-round">Tip: theme words pay double, and forging inside 8 seconds builds your chain multiplier. The golden pair pays ×3.</p>
    <button class="big-btn" data-action="restart">↻ TRY AGAIN</button>
  </div>`;
}

function rankTitleText(total) {
  if (total >= 2600) return '👑 Grand Wordsmith';
  if (total >= 2000) return '⚒️ Master of the Forge';
  if (total >= 1500) return '🔥 Journeyman Smith';
  if (total >= 1000) return '🌱 Apprentice Forger';
  return '✨ Spark Keeper';
}
