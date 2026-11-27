// Gobble Run — shared tuning and palette.
// One place for every number the rest of the game balances on, so a tune
// changes here and nowhere else.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;

// The escape route, in metres: farmyard -> barn -> kitchen -> forest gate.
export const ESCAPE_DISTANCE = 900;
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 300, sky: '#f7b267', ground: '#a4713b' },
  { name: 'BARN', from: 300, to: 600, sky: '#e8833a', ground: '#8a5a2b' },
  { name: 'KITCHEN', from: 600, to: 850, sky: '#c65d21', ground: '#7a4a22' },
  { name: 'FOREST GATE', from: 850, to: 900, sky: '#2f6b3a', ground: '#5d7a35' },
];

export const TURKEY = {
  x: 340, // screen position; the world scrolls past it
  w: 96,
  h: 190,
  runSpeed: 300, // px/s of world scroll at full run
  jumpV: -1400,
  gravity: 3000,
};

export const FARMER = {
  startGap: 150, // px behind the turkey when the run begins
  catchGap: 18, // gap at or below this means caught
  maxGap: 320, // the farmer never falls further back than this
  throwEvery: [4.5, 3.6, 2.8, 2.2], // seconds between knife throws, per stage
};

export const PLAYER = {
  lives: 3,
  cornScore: 25,
  metreScore: 1,
  stageBonus: 150,
  escapeBonus: 1000,
};

// Autumn palette: orange, brown and gold throughout, one coherent look.
export const PALETTE = {
  skyTop: '#f9c784',
  skyBottom: '#f7b267',
  sun: '#ffd97a',
  cloud: '#fff3d6',
  hillFar: '#d98e4a',
  hillNear: '#b96f2e',
  fence: '#7c4a1e',
  hay: '#e8b64c',
  hayDark: '#c9932f',
  corn: '#ffd23f',
  cornHusk: '#7fb069',
  turkeyBody: '#8b5e3c',
  turkeyBreast: '#c98a4b',
  turkeyHead: '#d64541',
  turkeyWattle: '#e23b3b',
  turkeyTail: '#6b4226',
  turkeyFeather: '#3e6b8e',
  farmerShirt: '#4a7c59',
  farmerApron: '#f4ead8',
  farmerHat: '#e8b64c',
  farmerSkin: '#f2c89b',
  ovenBody: '#5b5b66',
  ovenFire: '#ff7b1c',
  ovenFlame: '#ffd23f',
  knife: '#e8e8ec',
  knifeHandle: '#3b2f2f',
  textDark: '#2b1a0e',
  textLight: '#fff7e6',
  panel: 'rgba(43,26,14,0.82)',
  panelEdge: '#e8b64c',
};
