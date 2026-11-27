// Gobble Dash — pickups. Corn on the cob for points, and a rare golden
// feather worth a hundred and a life back.
import { GROUND_Y, PICKUP_DEFS, TUNING } from './config.js';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

export class Pickups {
  constructor() {
    this.list = [];
    this.spawnTimer = 2.2;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 2.2;
  }

  // Corn comes in little arcs of three; a golden feather drifts alone.
  spawnArc(x) {
    const baseY = GROUND_Y - 96;
    for (let i = 0; i < 3; i++) {
      this.list.push({
        kind: 'corn',
        x: x + i * 46,
        y: baseY - Math.sin((i / 2) * Math.PI) * 42,
        r: PICKUP_DEFS.corn.r,
        phase: rand(0, Math.PI * 2),
        taken: false,
      });
    }
  }

  spawnFeather(x) {
    this.list.push({
      kind: 'feather',
      x,
      y: GROUND_Y - rand(120, 190),
      r: PICKUP_DEFS.feather.r,
      phase: rand(0, Math.PI * 2),
      taken: false,
    });
  }

  update(dt, speed) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      if (Math.random() < 0.14) {
        this.spawnFeather(1020);
      } else {
        this.spawnArc(1020);
      }
      this.spawnTimer = rand(2.4, 4.2);
    }
    for (const p of this.list) {
      p.x -= speed * dt;
      p.phase += dt * 3;
      p.bob = Math.sin(p.phase) * 5;
    }
    this.list = this.list.filter((p) => !p.taken && p.x + p.r > -40);
  }

  // Returns the pickups the turkey just collected.
  collect(turkeyBox) {
    const got = [];
    for (const p of this.list) {
      const py = p.y + (p.bob || 0);
      const dx = Math.max(turkeyBox.x - p.x, 0, p.x - (turkeyBox.x + turkeyBox.w));
      const dy = Math.max(turkeyBox.y - py, 0, py - (turkeyBox.y + turkeyBox.h));
      if (dx * dx + dy * dy < p.r * p.r) {
        p.taken = true;
        got.push(p);
      }
    }
    return got;
  }
}
