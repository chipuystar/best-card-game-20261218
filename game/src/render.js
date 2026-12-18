// render.js — draws the whole night market from engine state: sky,
// string lights, three stalls, both hands, HUD plates and overlays.
import { STALLS, SUITS } from './cards.js';
import { cardPower, laneForecast, lanePower, DIFFICULTIES } from './engine.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Suit glyphs as inline SVG: flame, coffee bean, batik diamond, bloom.
export function suitIcon(glyph, color, size = 30) {
  const paths = {
    flame: 'M20 3 C26 12 33 16 33 25 a13 13 0 1 1 -26 0 C7 17 14 13 17 6 C18 11 20 13 22 14 C21 10 20 6 20 3 Z',
    bean: 'M20 4 a16 16 0 1 1 0 32 a16 16 0 1 1 0 -32 M20 5 C12 14 28 26 20 35',
    diamond: 'M20 3 L35 20 L20 37 L5 20 Z M20 11 L28 20 L20 29 L12 20 Z',
    bloom: 'M20 20 m-6 0 a6 6 0 1 1 12 0 a6 6 0 1 1 -12 0 M20 4 a5 8 0 1 1 0.01 0 M20 36 a5 -8 0 1 1 -0.01 0 M4 20 a8 5 0 1 1 0 0.01 M36 20 a8 -5 0 1 1 0 -0.01',
  };
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">`
    + `<path d="${paths[glyph]}" fill="${color}" fill-opacity="0.92" stroke="#0b0620" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

// Madame Sinta and the player as flat neon portraits.
export function portrait(who, mood = 'calm') {
  if (who === 'rival') {
    const mouth = mood === 'hurt' ? 'M44 66 q6 -5 12 0' : 'M43 64 q7 6 14 0';
    return `<svg viewBox="0 0 100 100" class="portrait-svg" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="#2a0a2e"/>
      <circle cx="50" cy="22" r="13" fill="#160a24"/>
      <circle cx="50" cy="22" r="13" fill="none" stroke="#ff3d7f" stroke-width="2.5"/>
      <circle cx="63" cy="14" r="5" fill="#ffb020"/>
      <path d="M18 100 C22 78 36 70 50 70 C64 70 78 78 82 100 Z" fill="#ff3d7f"/>
      <path d="M34 78 L50 92 L66 78 L60 100 L40 100 Z" fill="#ffb020"/>
      <ellipse cx="50" cy="48" rx="19" ry="22" fill="#f2c29b"/>
      <path d="M31 44 C31 28 69 28 69 44 C60 34 40 34 31 44 Z" fill="#160a24"/>
      <circle cx="42" cy="50" r="2.6" fill="#160a24"/><circle cx="58" cy="50" r="2.6" fill="#160a24"/>
      <path d="M37 44 q5 -3 10 0 M53 44 q5 -3 10 0" stroke="#160a24" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="${mouth}" stroke="#b3124f" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="35" cy="58" r="4" fill="#ff3d7f" opacity="0.45"/><circle cx="65" cy="58" r="4" fill="#ff3d7f" opacity="0.45"/>
      <circle cx="31" cy="56" r="3" fill="#ffb020"/><circle cx="69" cy="56" r="3" fill="#ffb020"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 100 100" class="portrait-svg" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="#062a33"/>
    <path d="M16 100 C20 78 34 70 50 70 C66 70 80 78 84 100 Z" fill="#0e7490"/>
    <path d="M38 74 L50 88 L62 74 L58 100 L42 100 Z" fill="#22d3ee"/>
    <ellipse cx="50" cy="48" rx="19" ry="22" fill="#e8b088"/>
    <path d="M28 42 C30 24 70 24 72 42 L64 40 C58 32 42 32 36 40 Z" fill="#0b3b4a"/>
    <rect x="26" y="40" width="48" height="6" rx="3" fill="#ffb020"/>
    <circle cx="42" cy="52" r="2.6" fill="#160a24"/><circle cx="58" cy="52" r="2.6" fill="#160a24"/>
    <path d="M43 65 q7 5 14 0" stroke="#8a4b1f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="35" cy="60" r="4" fill="#ffb020" opacity="0.4"/><circle cx="65" cy="60" r="4" fill="#ffb020" opacity="0.4"/>
  </svg>`;
}

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const power = opts.power ?? card.power;
  const boosted = power !== card.power;
  const classes = ['card', `suit-${card.suit}`, opts.small ? 'card-small' : '',
    opts.selected ? 'selected' : '', opts.unaffordable ? 'unaffordable' : '',
    opts.justPlayed ? 'just-played' : '', opts.faceDown ? 'face-down' : ''].join(' ');
  if (opts.faceDown) {
    return `<div class="${classes}" style="--suit:${suit.color}"><div class="card-back">
      <div class="back-diamond"></div><span>PASAR<br>MALAM</span></div></div>`;
  }
  return `<div class="${classes}" data-uid="${card.uid}" style="--suit:${suit.color};--suit-soft:${suit.soft}"
      ${opts.index !== undefined ? `data-hand-index="${opts.index}"` : ''} role="button"
      aria-label="${esc(card.name)}, cost ${card.cost}, power ${power}">
    <div class="card-cost" title="Coin cost">${card.cost}</div>
    <div class="card-art">${suitIcon(suit.glyph, suit.color, opts.small ? 34 : 46)}
      <div class="card-suit">${suit.name}</div></div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-text">${esc(card.text)}</div>
    <div class="card-power ${boosted ? 'boosted' : ''}" title="Power">${power}</div>
  </div>`;
}

function lifePlate(who, side, name, sub) {
  const pct = Math.max(0, Math.min(100, (side.life / side.maxLife) * 100));
  const low = side.life <= 7 ? ' low' : '';
  return `<div class="plate plate-${who}">
    <div class="plate-face">${portrait(who, side.life <= 7 ? 'hurt' : 'calm')}</div>
    <div class="plate-body">
      <div class="plate-name">${name} <span>${sub}</span></div>
      <div class="life-bar${low}"><div class="life-fill" style="width:${pct}%"></div>
        <div class="life-num">♥ ${Math.max(0, side.life)} / ${side.maxLife}</div></div>
      <div class="plate-meta">
        <span class="shield-chip" title="Shield blocks damage">SHIELD ${side.shield}</span>
        <span title="Stalls won">STALLS WON ${side.won}</span>
        <span title="Cards left in deck">DECK ${side.deck.length}</span>
      </div>
    </div>
  </div>`;
}

function stallHtml(state, ui, laneIndex) {
  const stall = STALLS[laneIndex];
  const lane = state.lanes[laneIndex];
  const f = laneForecast(state, laneIndex);
  const suit = SUITS[stall.suit];
  const rivalCards = lane.rival.map((c) => cardHtml(c, {
    small: true, power: cardPower(state, laneIndex, 'rival', c),
    justPlayed: ui.justPlayed.has(c.uid),
  })).join('');
  const playerCards = lane.player.map((c) => cardHtml(c, {
    small: true, power: cardPower(state, laneIndex, 'player', c),
    justPlayed: ui.justPlayed.has(c.uid),
  })).join('');
  const verdict = f.leader === 'tied' ? 'TIED'
    : f.leader === 'player' ? `YOU -${f.diff} ♥ SINTA` : `SINTA -${f.diff} ♥ YOU`;
  const verdictClass = f.leader === 'tied' ? 'tied' : f.leader === 'player' ? 'winning' : 'losing';
  const open = ui.selectedUid && lane.player.length < 3;
  return `<section class="stall ${open ? 'stall-open' : ''}" data-lane="${laneIndex}"
      style="--awning-a:${stall.awning[0]};--awning-b:${stall.awning[1]};--suit:${suit.color}">
    <div class="awning"></div>
    <div class="stall-head">
      <span class="stall-name">${suitIcon(suit.glyph, suit.color, 18)} ${stall.name}</span>
      <span class="stall-home">${suit.name} +2 HERE · KEY ${stall.key}</span>
    </div>
    <div class="lane-row lane-rival">${rivalCards || '<div class="lane-empty">Sinta has no card here</div>'}</div>
    <div class="lane-vs">
      <span class="vs-power vs-rival">${f.theirs}</span>
      <span class="vs-verdict ${verdictClass}">${verdict}</span>
      <span class="vs-power vs-player">${f.mine}</span>
    </div>
    <div class="lane-row lane-player">${playerCards || '<div class="lane-empty">Your stall is empty — play a card</div>'}</div>
    <div class="stall-counter"></div>
  </section>`;
}

function handHtml(state, ui) {
  const n = state.player.hand.length;
  return state.player.hand.map((card, i) => {
    const tilt = (i - (n - 1) / 2) * 3.5;
    const lift = Math.abs(i - (n - 1) / 2) * 4;
    return `<div class="hand-slot" style="transform:rotate(${tilt}deg) translateY(${lift}px)">
      ${cardHtml(card, {
        index: i,
        selected: ui.selectedUid === card.uid,
        unaffordable: card.cost > state.player.coins,
      })}
      <div class="hand-key">${i + 1}</div>
    </div>`;
  }).join('');
}

function stringLights() {
  let bulbs = '';
  for (let i = 0; i < 42; i++) {
    const x = (i / 41) * 100;
    const sag = Math.sin((i % 7) / 6 * Math.PI) * 26;
    const colors = ['#ff3d7f', '#ffb020', '#22d3ee', '#a78bfa'];
    bulbs += `<span class="bulb" style="left:${x}%;top:${6 + sag}px;background:${colors[i % 4]};color:${colors[i % 4]};animation-delay:${(i % 9) * 0.23}s"></span>`;
  }
  return `<div class="lights" aria-hidden="true">${bulbs}</div>`;
}

export function titleHtml(state) {
  const buttons = Object.entries(DIFFICULTIES).map(([id, d]) =>
    `<button class="diff-btn ${state.difficulty === id ? 'chosen' : ''}" data-diff="${id}">
       <strong>${d.label}</strong><span>${d.note}</span></button>`).join('');
  return `<div class="overlay overlay-title">
    <div class="title-card">
      <div class="title-kicker">A DUEL UNDER THE STRING LIGHTS</div>
      <h1>PASAR<br><span>MALAM</span> DUEL</h1>
      <p class="title-sub">Out-sell <strong>Madame Sinta</strong>, queen of the night bazaar.
        She plays first, face up — read her stalls, answer with chili, coffee,
        batik and jasmine, and take her <strong>♥ life</strong> stall by stall.</p>
      <div class="how-row">
        <div><b>1 · READ</b><span>Sinta floods a stall. Her intent is shown.</span></div>
        <div><b>2 · ANSWER</b><span>Click a card, then a stall. Home suit fights at +2, same-suit neighbours resonate +1.</span></div>
        <div><b>3 · SETTLE</b><span>Stronger stall deals the difference in ♥. First to zero loses the market.</span></div>
      </div>
      <div class="diff-row">${buttons}</div>
      <button class="big-btn" id="start-btn">OPEN THE MARKET ▸</button>
      <div class="title-keys">Keys 1–8 pick a card · Q / W / E choose a stall · Enter ends the round · M mutes</div>
    </div>
  </div>`;
}

export function endHtml(state) {
  const won = state.winner === 'player';
  const s = state.stats;
  return `<div class="overlay overlay-end ${won ? 'won' : 'lost'}">
    <div class="end-card">
      <div class="end-face">${portrait(won ? 'player' : 'rival')}</div>
      <h1>${won ? 'THE MARKET<br><span>IS YOURS!</span>' : 'SINTA KEEPS<br><span>THE NIGHT</span>'}</h1>
      <p>${won
        ? 'Madame Sinta bows, laughing, and hands you the golden stall key. Every string light in the bazaar spells your name.'
        : 'Sinta folds her fan with a smile. “Come back tomorrow night, sayang. The chili will be hotter.”'}</p>
      <div class="stat-grid">
        <div><b>${state.round}</b><span>ROUNDS</span></div>
        <div><b>${s.damageDealt}</b><span>♥ DEALT</span></div>
        <div><b>${s.combos}</b><span>COMBOS</span></div>
        <div><b>${s.bestLane}</b><span>BEST STALL</span></div>
        <div><b>${Math.max(0, state.player.life)}</b><span>YOUR ♥ LEFT</span></div>
        <div><b>${state.player.won}</b><span>STALLS WON</span></div>
      </div>
      <button class="big-btn" id="again-btn">PLAY AGAIN ▸</button>
      <div class="title-keys">Press Enter for a rematch</div>
    </div>
  </div>`;
}

export function render(state, ui) {
  const rivalBacks = state.rival.hand.map((c, i) =>
    `<div class="back-slot" style="transform:rotate(${(i - 2) * 5}deg)">${cardHtml(c, { small: true, faceDown: true })}</div>`).join('');
  const popups = ui.popups.map((p) =>
    `<div class="popup popup-${p.kind}" style="left:${p.x}%;top:${p.y}%">${esc(p.text)}</div>`).join('');
  const coins = '●'.repeat(Math.min(9, state.player.coins));
  return `
  <div class="sky"></div>
  ${stringLights()}
  <header class="topbar">
    ${lifePlate('rival', state.rival, 'MADAME SINTA', 'QUEEN OF THE BAZAAR')}
    <div class="round-badge"><span>ROUND</span><strong>${Math.max(1, state.round)}</strong>
      <em>${DIFFICULTIES[state.difficulty].label}</em></div>
    <div class="rival-hand">${rivalBacks}<div class="rival-hand-label">SINTA'S HAND · ${state.rival.hand.length}</div></div>
  </header>
  <div class="intent-banner"><span class="intent-tag">SINTA'S INTENT</span> ${esc(state.intent || 'The market is waking up…')}</div>
  <main class="stalls">${STALLS.map((_, i) => stallHtml(state, ui, i)).join('')}</main>
  <footer class="bottombar">
    ${lifePlate('player', state.player, 'YOU', 'THE NEW STALL-KEEPER')}
    <div class="hand">${handHtml(state, ui)}</div>
    <div class="controls">
      <div class="coin-box"><span class="coin-label">COINS</span>
        <strong>${state.player.coins}</strong><span class="coin-dots">${coins}</span></div>
      <button class="end-btn" id="end-btn" ${state.phase !== 'play' ? 'disabled' : ''}>
        SETTLE THE<br>STALLS ▸</button>
      <div class="controls-hint">${ui.selectedUid ? 'Now pick a stall (or Q / W / E)' : 'Pick a card, then a stall'}</div>
    </div>
  </footer>
  <div class="log-line">${esc(state.log[0] || '')}</div>
  ${popups}
  ${state.phase === 'title' ? titleHtml(state) : ''}
  ${state.phase === 'over' ? endHtml(state) : ''}`;
}
