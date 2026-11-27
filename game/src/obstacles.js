// Gobble Dash — obstacles: fences, hay bales, swinging carving knives and
// the dreaded oven. Spawning, movement, collision and the oven's flame burst.
import { GROUND_Y, OBSTACLE_DEFS, TUNING } from './config.js';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

export class Obstacles {
  constructor() {
    this.list = [];
    this.spawnTimer = 1.0;
    this.knivesSwung = 0;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 1.0;
    this.knivesSwung = 0;
  }

  // Which hazards belong to a stage: the farmyard is fences and hay, the
  // barn adds the carving knife, the kitchen is ovens and knives.
  static typesForStage(stageIndex) {
    if (stageIndex === 0) return ['fence', 'haybale', 'fence', 'haybale', 'knife'];
    if (stageIndex === 1) return ['fence', 'haybale', 'knife', 'knife', 'haybale'];
    return ['oven', 'knife', 'oven', 'fence', 'knife'];
  }

  spawn(stageIndex, speed, x, type = null) {
    const types = Obstacles.typesForStage(stageIndex);
    const chosen = type ?? types[Math.floor(Math.random() * types.length)];
    const def = OBSTACLE_DEFS[chosen];
    const obstacle = {
      type: chosen,
      x: x ?? 1000,
      y: GROUND_Y,
      w: def.w,
      h: def.h,
      score: def.score,
      passed: false,
      // Knife swing: angle oscillates; oven: flame burst cycle.
      phase: rand(0, Math.PI * 2),
      swingSpeed: rand(2.2, 3.4),
      flame: 0,
      flameTimer: rand(0.4, 1.2),
    };
    this.list.push(obstacle);
    return obstacle;
  }

  update(dt, speed, stageIndex, distanceM, sounds) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawn(stageIndex, speed);
      const gap = rand(TUNING.spawnMinGap, TUNING.spawnMaxGap) * (540 / Math.max(speed, 200));
      this.spawnTimer = Math.max(0.45, gap);
    }
    for (const o of this.list) {
      o.x -= speed * dt;
      o.phase += dt * o.swingSpeed;
      if (o.type === 'oven') {
        o.flameTimer -= dt;
        if (o.flameTimer <= 0) {
          o.flame = o.flame > 0 ? 0 : rand(0.5, 0.9);
          o.flameTimer = o.flame > 0 ? o.flame : rand(0.7, 1.4);
        }
      }
      if (o.type === 'knife' && Math.sin(o.phase) > 0.98 && this.knivesSwung < 99) {
        this.knivesSwung++;
        sounds?.knifeWhoosh();
      }
    }
    this.list = this.list.filter((o) => o.x + o.w > -80);
  }

  // A knife hangs from the barn beam: its blade sweeps low, so the turkey
  // must slide under it. Everything else is jumped over.
  boxOf(o) {
    if (o.type === 'knife') {
      const swing = Math.sin(o.phase) * 0.55;
      const bladeTop = o.y - o.h + 26 + swing * 30;
      return { x: o.x, y: bladeTop, w: o.w, h: o.h - 26 - swing * 30 };
    }
    if (o.type === 'oven') {
      const extra = o.flame > 0 ? 46 : 0;
      return { x: o.x, y: o.y - o.h - extra, w: o.w, h: o.h + extra };
    }
    return { x: o.x, y: o.y - o.h, w: o.w, h: o.h };
  }

  static overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
}
