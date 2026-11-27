// Gobble Dash — screenshot poses. A ?shot= URL parameter stages one fixed
// scene so the maker's screenshots are real renders of the game's own code:
//   ?shot=title    the title screen
//   ?shot=play     mid-run in the farmyard, turkey mid-jump over a fence
//   ?shot=kitchen  mid-run in the kitchen, oven flames and a swinging knife
//   ?shot=caught   the caught end screen, feathers everywhere
// A ?shot=… scene never auto-advances: it holds still for the camera.
import { GROUND_Y, STATES } from './config.js';

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function applyShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') ?? 7);
  const rng = mulberry(seed);

  if (shot === 'title') {
    game.toTitle();
    game.turkey.x = 230;
    game.farmer.gap = 170;
    game.farmer.turkeyX = game.turkey.x;
    return shot;
  }

  if (shot === 'play' || shot === 'kitchen') {
    const kitchen = shot === 'kitchen';
    game.startRun();
    game.state = STATES.PLAYING;
    game.distanceM = kitchen ? 912 : 156;
    game.score = kitchen ? 5210 : 1240;
    game.lives = kitchen ? 2 : 3;
    game.stageIndex = kitchen ? 2 : 0;
    game.speed = kitchen ? 420 : 320;
    game.turkey.y = GROUND_Y - 84;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.turkey.jumpsUsed = 1;
    game.farmer.gap = kitchen ? 82 : 132;
    game.farmer.turkeyX = game.turkey.x;
    game.obstacles.list = [];
    if (kitchen) {
      game.obstacles.spawn(2, game.speed, 560, 'oven');
      game.obstacles.list[0].flame = 0.8;
      game.obstacles.spawn(2, game.speed, 780, 'knife');
      game.obstacles.spawn(2, game.speed, 900, 'oven');
    } else {
      game.obstacles.spawn(0, game.speed, 520, 'fence');
      game.obstacles.spawn(0, game.speed, 690, 'knife');
      game.obstacles.spawn(0, game.speed, 850, 'haybale');
    }
    game.pickups.list = [];
    game.pickups.spawnArc(360);
    if (!kitchen) game.pickups.spawnFeather(760);
    game.particles.list = [];
    for (let i = 0; i < 8; i++) {
      game.particles.list.push({
        x: rng() * 960, y: rng() * 300, vx: -10, vy: 40,
        gravity: 0, size: 5 + rng() * 3,
        color: ['#d97706', '#b45309', '#ea580c'][i % 3],
        life: 9, age: rng() * 2, spin: 2, angle: rng() * 6, shape: 'leaf',
      });
    }
    // Hold the scene: freeze updates so the screenshot is deterministic.
    game.holdShot = true;
    return shot;
  }

  if (shot === 'caught') {
    game.startRun();
    game.state = STATES.PLAYING;
    game.distanceM = 487;
    game.score = 3120;
    game.lives = 1;
    game.stageIndex = 1;
    game.speed = 380;
    game.turkey.y = GROUND_Y;
    game.farmer.gap = 40;
    game.farmer.turkeyX = game.turkey.x;
    game._caught();
    game.particles.feathers(game.turkey.x, game.turkey.y - 30, 26);
    game.holdShot = true;
    return shot;
  }

  return null;
}
