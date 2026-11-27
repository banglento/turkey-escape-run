// Gobble Dash — tuning constants. One place for every number that decides
// how the escape feels: speed, jumps, lives, stages and the road to freedom.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;

// Game states, shared by the game and the screenshot staging hook.
export const STATES = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

export const PLAYER_X = 235;

export const ESCAPE_DISTANCE_M = 1200;

// Stage boundaries in metres. Farmyard -> barn -> the kitchen.
export const STAGES = [
  { name: 'THE FARMYARD', until: 400, sky: ['#f7b267', '#f4845f'], ground: '#8a5a2e' },
  { name: 'THE BARN', until: 800, sky: ['#e07856', '#b65c4e'], ground: '#6e4423' },
  { name: 'THE KITCHEN', until: Infinity, sky: ['#c96f4a', '#8f4b3a'], ground: '#5d3a24' },
];

export const TUNING = {
  baseSpeed: 250,          // px/s at the start line
  speedPerMetre: 0.16,     // px/s gained per metre run
  maxSpeed: 540,
  gravity: 2500,           // px/s^2
  jumpVelocity: -880,
  doubleJumpVelocity: -720,
  slideTime: 0.5,          // seconds a slide lasts
  slideCooldown: 0.25,
  invulnerableTime: 1.4,   // seconds of mercy after a hit
  startLives: 3,
  maxLives: 3,
  cornScore: 25,
  featherScore: 100,
  metreScore: 1,
  spawnMinGap: 0.62,       // seconds between obstacle spawns
  spawnMaxGap: 1.25,
  farmerStartGap: 150,     // px behind the turkey
  farmerHitLunge: 52,      // px closer after every stumble
  farmerRecover: 7,        // px/s the gap reopens while running clean
  farmerCatchGap: 34,      // px — closer than this and dinner is served
};

export const OBSTACLE_DEFS = {
  fence:   { w: 34, h: 74,  score: 10 },
  haybale: { w: 62, h: 62,  score: 15 },
  knife:   { w: 30, h: 120, score: 20, duckUnder: true },
  oven:    { w: 96, h: 104, score: 25 },
};

export const PICKUP_DEFS = {
  corn:    { r: 15, score: 25 },
  feather: { r: 17, score: 100 },
};
