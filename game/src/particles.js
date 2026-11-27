// Gobble Dash — particles. Dust kicked up by running feet, feathers when
// the turkey is hit, falling autumn leaves, and victory confetti.
function rand(min, max) {
  return min + Math.random() * (max - min);
}

export class Particles {
  constructor() {
    this.list = [];
    this.leafTimer = 0.3;
  }

  reset() {
    this.list = [];
    this.leafTimer = 0.3;
  }

  burst(x, y, opts = {}) {
    const count = opts.count ?? 10;
    const colors = opts.colors ?? ['#ffffff'];
    const speed = opts.speed ?? 160;
    const gravity = opts.gravity ?? 500;
    const size = opts.size ?? 4;
    const life = opts.life ?? 0.8;
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(speed * 0.3, speed);
      this.list.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - speed * 0.3,
        gravity,
        size: rand(size * 0.5, size * 1.5),
        color: colors[Math.floor(Math.random() * colors.length)],
        life: rand(life * 0.6, life),
        age: 0,
        spin: rand(-6, 6),
        angle: rand(0, Math.PI * 2),
        shape: opts.shape ?? 'dot',
      });
    }
  }

  feathers(x, y, count = 12) {
    this.burst(x, y, {
      count,
      colors: ['#8a5a2e', '#a9713a', '#e8b04b', '#ffffff'],
      speed: 130, gravity: 320, size: 6, life: 1.1, shape: 'feather',
    });
  }

  dust(x, y) {
    this.burst(x, y, {
      count: 3, colors: ['#d9c1a3', '#c9a68a'], speed: 60, gravity: -40, size: 5, life: 0.5,
    });
  }

  confetti(x, y, count = 60) {
    this.burst(x, y, {
      count,
      colors: ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#e76f51'],
      speed: 320, gravity: 620, size: 6, life: 1.6, shape: 'rect',
    });
  }

  // Ambient autumn leaves drifting down across the whole scene.
  update(dt, wind = 12) {
    this.leafTimer -= dt;
    if (this.leafTimer <= 0) {
      this.leafTimer = rand(0.15, 0.5);
      this.list.push({
        x: rand(0, 960), y: -12,
        vx: rand(-30, 10) + wind * 0.4,
        vy: rand(28, 60),
        gravity: 0,
        size: rand(4, 8),
        color: ['#d97706', '#b45309', '#ea580c', '#a16207'][Math.floor(Math.random() * 4)],
        life: 9, age: 0, spin: rand(-3, 3), angle: rand(0, Math.PI * 2),
        shape: 'leaf',
      });
    }
    for (const p of this.list) {
      p.age += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt + Math.sin(p.age * 3 + p.angle) * 14 * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life && p.y < 560 && p.x > -30 && p.x < 1000);
  }

  draw(ctx) {
    for (const p of this.list) {
      const alpha = Math.max(0, 1 - p.age / p.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.shape === 'feather' || p.shape === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
