// engine.js — Pasar Malam Duel rules: state, rounds, stall battles and
// Madame Sinta's readable AI. No DOM here; render.js draws what this says.
import { CATALOG, STALLS, cardById, deckRecipe } from './cards.js';

export const MAX_LANE = 3;          // cards a side may crowd into one stall
export const LANE_DAMAGE_CAP = 7;   // one stall never deals more than this
export const START_LIFE = 24;

export const DIFFICULTIES = {
  santai: { label: 'SANTAI', note: 'A gentle first market', aiCoins: -1, aiLife: 20 },
  pasar:  { label: 'PASAR',  note: 'The true night bazaar', aiCoins: 0,  aiLife: 24 },
  sultan: { label: 'SULTAN', note: 'Sinta shows no mercy',  aiCoins: 1,  aiLife: 28 },
};

// Small seeded RNG so a ?seed= game replays exactly (screenshots, tests).
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(ids, rng) {
  const deck = ids.map((id, i) => ({ uid: `${id}#${i}`, ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function newSide(deck, life) {
  return { deck, hand: [], life, maxLife: life, shield: 0, coins: 0, won: 0 };
}

export function newMatch(difficulty = 'pasar', seed = Date.now() % 2147483647) {
  const rng = makeRng(seed);
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.pasar;
  const state = {
    difficulty, seed, rng,
    phase: 'title',            // title | play | resolving | over
    round: 0,
    player: newSide(shuffled(deckRecipe(), rng), START_LIFE),
    rival: newSide(shuffled(deckRecipe(), rng), diff.aiLife),
    lanes: STALLS.map(() => ({ player: [], rival: [], sapPlayer: 0, sapRival: 0 })),
    intent: '',
    log: [],
    popups: [],
    stats: { played: 0, combos: 0, damageDealt: 0, damageTaken: 0, bestLane: 0 },
    winner: null,
  };
  drawCards(state, 'player', 5);
  drawCards(state, 'rival', 5);
  return state;
}

export function drawCards(state, who, count) {
  const side = state[who];
  for (let i = 0; i < count; i++) {
    if (side.deck.length === 0) side.deck = shuffled(deckRecipe(), state.rng);
    if (side.hand.length < 8) side.hand.push(side.deck.pop());
  }
}

// Coins grow with the night: 3 on round 1, +1 a round, capped at 9.
export const roundCoins = (round) => Math.min(2 + round, 9);

// Power of one card where it stands: base, +2 at its home stall,
// +3 surge beside a friend, +1 resonance for each same-suit neighbour.
export function cardPower(state, laneIndex, who, card) {
  const lane = state.lanes[laneIndex];
  const friends = lane[who];
  let power = card.power;
  if (STALLS[laneIndex].suit === card.suit) power += 2;
  if (card.ability === 'surge' && friends.length > 1) power += 3;
  const kin = friends.filter((c) => c !== card && c.suit === card.suit).length;
  power += kin;
  return power;
}

export function lanePower(state, laneIndex, who) {
  const lane = state.lanes[laneIndex];
  const sap = who === 'player' ? lane.sapPlayer : lane.sapRival;
  const raw = lane[who].reduce((sum, c) => sum + cardPower(state, laneIndex, who, c), 0);
  return Math.max(0, raw - sap);
}

export function laneForecast(state, laneIndex) {
  const mine = lanePower(state, laneIndex, 'player');
  const theirs = lanePower(state, laneIndex, 'rival');
  const diff = Math.min(LANE_DAMAGE_CAP, Math.abs(mine - theirs));
  return { mine, theirs, diff, leader: mine === theirs ? 'tied' : mine > theirs ? 'player' : 'rival' };
}

function applyAbility(state, who, laneIndex, card, events) {
  const side = state[who];
  const lane = state.lanes[laneIndex];
  if (card.ability === 'draw') { drawCards(state, who, 1); events.push({ kind: 'draw', who }); }
  if (card.ability === 'coin') { side.coins += 1; events.push({ kind: 'coin', who }); }
  if (card.ability === 'shield') { side.shield += 3; events.push({ kind: 'shield', who }); }
  if (card.ability === 'heal') { side.life = Math.min(side.maxLife, side.life + 3); events.push({ kind: 'heal', who }); }
  if (card.ability === 'sap') {
    if (who === 'player') lane.sapRival += 2; else lane.sapPlayer += 2;
    events.push({ kind: 'sap', who, lane: laneIndex });
  }
}

export function canPlay(state, who, card, laneIndex) {
  return state.phase === 'play'
    && state[who].coins >= card.cost
    && state.lanes[laneIndex][who].length < MAX_LANE;
}

export function playCard(state, who, uid, laneIndex) {
  const side = state[who];
  const index = side.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return null;
  const card = side.hand[index];
  if (!canPlay(state, who, card, laneIndex)) return null;
  side.hand.splice(index, 1);
  side.coins -= card.cost;
  state.lanes[laneIndex][who].push(card);
  const events = [{ kind: 'play', who, lane: laneIndex, card }];
  applyAbility(state, who, laneIndex, card, events);
  if (who === 'player') {
    state.stats.played += 1;
    const kin = state.lanes[laneIndex].player.filter((c) => c.suit === card.suit).length;
    if (kin >= 2) state.stats.combos += 1;
  }
  return events;
}

// Madame Sinta plays first, face up, so her intent can be read and
// countered. She values home-stall affinity, spreading across stalls,
// and finishing a stall she already leads.
export function rivalTurn(state) {
  const diff = DIFFICULTIES[state.difficulty];
  state.rival.coins = Math.max(1, roundCoins(state.round) + diff.aiCoins);
  drawCards(state, 'rival', state.round === 1 ? 0 : 2);
  const events = [];
  let guard = 12;
  while (guard-- > 0) {
    let best = null;
    for (const card of state.rival.hand) {
      if (card.cost > state.rival.coins) continue;
      for (let lane = 0; lane < STALLS.length; lane++) {
        if (state.lanes[lane].rival.length >= MAX_LANE) continue;
        let score = card.power + (STALLS[lane].suit === card.suit ? 2.4 : 0);
        score += state.lanes[lane].rival.filter((c) => c.suit === card.suit).length * 1.6;
        score -= state.lanes[lane].rival.length * 0.9;         // spread out
        if (card.ability === 'coin' || card.ability === 'draw') score += 1.2;
        if (card.ability === 'heal' && state.rival.life < 12) score += 2;
        score -= card.cost * 0.35;
        if (!best || score > best.score) best = { card, lane, score };
      }
    }
    if (!best) break;
    const played = playCard(state, 'rival', best.card.uid, best.lane);
    if (!played) break;
    events.push(...played);
  }
  state.intent = describeIntent(state);
  return events;
}

function describeIntent(state) {
  const powers = STALLS.map((_, i) => lanePower(state, i, 'rival'));
  const top = powers.indexOf(Math.max(...powers));
  if (powers[top] === 0) return 'Sinta is holding her cards close tonight.';
  return `Sinta floods ${STALLS[top].name} at ${powers[top]} power — answer there, or steal the other stalls.`;
}

export function startRound(state) {
  state.round += 1;
  state.phase = 'play';
  state.lanes = STALLS.map(() => ({ player: [], rival: [], sapPlayer: 0, sapRival: 0 }));
  state.player.coins = roundCoins(state.round);
  if (state.round > 1) drawCards(state, 'player', 2);
  const events = rivalTurn(state);
  state.log.unshift(`Round ${state.round}: the stalls light up.`);
  return events;
}

function dealDamage(state, who, amount, events, laneIndex) {
  const side = state[who];
  const blocked = Math.min(side.shield, amount);
  side.shield -= blocked;
  const through = amount - blocked;
  side.life -= through;
  events.push({ kind: 'damage', who, amount: through, blocked, lane: laneIndex });
  return through;
}

// Every stall settles at once: the stronger side deals the difference
// (capped) to the loser's life. Returns the battle events for animation.
export function resolveRound(state) {
  const events = [];
  for (let lane = 0; lane < STALLS.length; lane++) {
    const f = laneForecast(state, lane);
    events.push({ kind: 'battle', lane, ...f });
    if (f.leader === 'player' && f.diff > 0) {
      state.stats.damageDealt += dealDamage(state, 'rival', f.diff, events, lane);
      state.player.won += 1;
    } else if (f.leader === 'rival' && f.diff > 0) {
      state.stats.damageTaken += dealDamage(state, 'player', f.diff, events, lane);
      state.rival.won += 1;
    }
    state.stats.bestLane = Math.max(state.stats.bestLane, f.mine);
  }
  if (state.rival.life <= 0 || state.player.life <= 0) {
    state.phase = 'over';
    state.winner = state.rival.life <= 0 && state.player.life > 0 ? 'player'
      : state.player.life <= 0 && state.rival.life > 0 ? 'rival'
      : state.player.life >= state.rival.life ? 'player' : 'rival';
  }
  return events;
}

export { CATALOG };
