// cards.js — the night-market card catalogue: four suits, three stalls,
// and every card either duelist can draw. Pure data, no game state.

export const SUITS = {
  chili:   { name: 'CHILI',   color: '#ff3d7f', soft: '#ffd3e4', glyph: 'flame' },
  coffee:  { name: 'COFFEE',  color: '#ffb020', soft: '#ffe9bd', glyph: 'bean' },
  batik:   { name: 'BATIK',   color: '#22d3ee', soft: '#c8f4fd', glyph: 'diamond' },
  jasmine: { name: 'JASMINE', color: '#a78bfa', soft: '#e6defe', glyph: 'bloom' },
};

// The three stalls are the lanes. A card played to its home stall (the
// stall whose suit it carries) fights at +2 power: stall affinity.
export const STALLS = [
  { id: 'spice',  name: 'SPICE ROW',     suit: 'chili',  awning: ['#ff3d7f', '#7c1238'], key: 'Q' },
  { id: 'coffee', name: 'COFFEE CORNER', suit: 'coffee', awning: ['#ffb020', '#7a4a00'], key: 'W' },
  { id: 'batik',  name: 'BATIK ALLEY',   suit: 'batik',  awning: ['#22d3ee', '#0b4a5c'], key: 'E' },
];

// ability tags the engine resolves when a card is played:
//   draw  — draw a card        coin  — gain 1 coin now
//   shield— gain 3 shield      heal  — restore 3 life
//   sap   — rival cards in this stall fight at -2 this round
//   surge — +3 power if this stall already holds a friendly card
export const CATALOG = [
  // CHILI — fast, hot, fragile
  { id: 'sambal-spark',   name: 'SAMBAL SPARK',   suit: 'chili',   cost: 1, power: 2, ability: null,     text: 'A first taste of fire.' },
  { id: 'chili-runner',   name: 'CHILI RUNNER',   suit: 'chili',   cost: 2, power: 3, ability: 'draw',   text: 'PLAY: draw a card.' },
  { id: 'ember-mortar',   name: 'EMBER MORTAR',   suit: 'chili',   cost: 3, power: 4, ability: 'sap',    text: 'PLAY: rival cards here fight at -2.' },
  { id: 'dragon-pepper',  name: 'DRAGON PEPPER',  suit: 'chili',   cost: 5, power: 8, ability: null,     text: 'Handle with tongs.' },
  { id: 'volcano-feast',  name: 'VOLCANO FEAST',  suit: 'chili',   cost: 6, power: 9, ability: 'surge',  text: '+3 power beside a friendly card.' },
  // COFFEE — economy and stamina
  { id: 'kopi-tubruk',    name: 'KOPI TUBRUK',    suit: 'coffee',  cost: 1, power: 1, ability: 'coin',   text: 'PLAY: gain 1 coin.' },
  { id: 'night-barista',  name: 'NIGHT BARISTA',  suit: 'coffee',  cost: 2, power: 3, ability: 'coin',   text: 'PLAY: gain 1 coin.' },
  { id: 'sugar-rush',     name: 'SUGAR RUSH',     suit: 'coffee',  cost: 3, power: 5, ability: null,     text: 'Sweet, then unstoppable.' },
  { id: 'midnight-roast', name: 'MIDNIGHT ROAST', suit: 'coffee',  cost: 4, power: 5, ability: 'draw',   text: 'PLAY: draw a card.' },
  { id: 'sultan-blend',   name: 'SULTAN BLEND',   suit: 'coffee',  cost: 6, power: 10, ability: null,    text: 'One sip. No sleep. Ever.' },
  // BATIK — pattern, patience, shields
  { id: 'wax-resist',     name: 'WAX RESIST',     suit: 'batik',   cost: 1, power: 2, ability: 'shield', text: 'PLAY: gain 3 shield.' },
  { id: 'mega-mendung',   name: 'MEGA MENDUNG',   suit: 'batik',   cost: 3, power: 4, ability: 'shield', text: 'PLAY: gain 3 shield.' },
  { id: 'parang-wave',    name: 'PARANG WAVE',    suit: 'batik',   cost: 4, power: 6, ability: 'surge',  text: '+3 power beside a friendly card.' },
  { id: 'kawung-court',   name: 'KAWUNG COURT',   suit: 'batik',   cost: 5, power: 7, ability: 'draw',   text: 'PLAY: draw a card.' },
  // JASMINE — grace, healing, disruption
  { id: 'melati-braid',   name: 'MELATI BRAID',   suit: 'jasmine', cost: 2, power: 2, ability: 'heal',   text: 'PLAY: restore 3 life.' },
  { id: 'dusk-garland',   name: 'DUSK GARLAND',   suit: 'jasmine', cost: 3, power: 4, ability: 'sap',    text: 'PLAY: rival cards here fight at -2.' },
  { id: 'moon-petal',     name: 'MOON PETAL',     suit: 'jasmine', cost: 4, power: 6, ability: 'heal',   text: 'PLAY: restore 3 life.' },
  { id: 'queen-of-night', name: 'QUEEN OF NIGHT', suit: 'jasmine', cost: 7, power: 11, ability: 'shield', text: 'PLAY: gain 3 shield.' },
];

export const cardById = (id) => CATALOG.find((c) => c.id === id);

// Both duelists draw from the same market deck recipe: cheap openers in
// pairs, the big finishers single. 26 cards a side.
export function deckRecipe() {
  const pairs = ['sambal-spark', 'chili-runner', 'kopi-tubruk', 'night-barista',
    'wax-resist', 'melati-braid', 'sugar-rush', 'mega-mendung'];
  const singles = ['ember-mortar', 'dragon-pepper', 'volcano-feast', 'midnight-roast',
    'sultan-blend', 'parang-wave', 'kawung-court', 'dusk-garland', 'moon-petal',
    'queen-of-night'];
  return [...pairs, ...pairs, ...singles];
}
