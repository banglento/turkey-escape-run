// Gobble Dash — scenery. A scrolling autumn farm that changes as the run
// goes on: farmyard fences and pumpkins, the barn, then the kitchen wall
// with its hanging pans and the oven's glow.
import { GROUND_Y, STAGES, VIEW_H, VIEW_W } from './config.js';

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Scenery {
  constructor() {
    this.offset = 0;
    // Fixed decorations, placed once with a seeded shuffle.
    const rng = mulberry(20261127);
    this.trees = [];
    this.pumpkins = [];
    this.clouds = [];
    for (let i = 0; i < 14; i++) this.trees.push({ x: i * 320 + rng() * 180, s: 0.8 + rng() * 0.5, hue: rng() });
    for (let i = 0; i < 20; i++) this.pumpkins.push({ x: i * 260 + rng() * 140, s: 0.7 + rng() * 0.6 });
    for (let i = 0; i < 6; i++) this.clouds.push({ x: i * 240 + rng() * 120, y: 40 + rng() * 90, s: 0.7 + rng() * 0.7 });
  }

  update(dt, speed) {
    this.offset += speed * dt;
  }

  _sky(ctx, stage) {
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, stage.sky[0]);
    grad.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
    // Low autumn sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(820, 84, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(820, 84, 52, 0, Math.PI * 2);
    ctx.fill();
  }

  _clouds(ctx) {
    ctx.fillStyle = 'rgba(255, 248, 235, 0.85)';
    for (const c of this.clouds) {
      const x = (((c.x - this.offset * 0.15) % 1400) + 1400) % 1400 - 200;
      ctx.beginPath();
      ctx.ellipse(x, c.y, 46 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 28 * c.s, c.y + 4, 32 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 30 * c.s, c.y + 5, 28 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _tree(ctx, x, y, s, hue) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(-5, -52, 10, 52);
    const shades = ['#c2571b', '#d97706', '#b45309'];
    ctx.fillStyle = shades[Math.floor(hue * 3) % 3];
    ctx.beginPath();
    ctx.arc(0, -62, 34, 0, Math.PI * 2);
    ctx.arc(-26, -46, 24, 0, Math.PI * 2);
    ctx.arc(26, -46, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _barn(ctx, x) {
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = '#9c3d2e';
    ctx.fillRect(-90, -150, 180, 150);
    ctx.fillStyle = '#7e2f23';
    ctx.beginPath();
    ctx.moveTo(-100, -148);
    ctx.lineTo(0, -205);
    ctx.lineTo(100, -148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(-34, -84, 68, 84);
    ctx.strokeStyle = '#7e2f23';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-34, -42); ctx.lineTo(34, -42);
    ctx.moveTo(0, -84); ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath();
    ctx.arc(0, -118, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _farmhouse(ctx, x) {
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = '#e8dcc3';
    ctx.fillRect(-80, -120, 160, 120);
    ctx.fillStyle = '#8f4b3a';
    ctx.beginPath();
    ctx.moveTo(-92, -118);
    ctx.lineTo(0, -168);
    ctx.lineTo(92, -118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a24';
    ctx.fillRect(-18, -62, 36, 62);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(-62, -96, 30, 30);
    ctx.fillRect(32, -96, 30, 30);
    ctx.restore();
  }

  _kitchenWall(ctx) {
    // Dark wooden ceiling beam across the top, then the warm tiled wall.
    ctx.fillStyle = '#4a2c1c';
    ctx.fillRect(0, 0, VIEW_W, 60);
    ctx.fillStyle = '#5d3a24';
    ctx.fillRect(0, 52, VIEW_W, 8);
    // Warm tiled wall, a window, hanging pans and a shelf of jars.
    ctx.fillStyle = '#a34a3a';
    ctx.fillRect(0, 60, VIEW_W, GROUND_Y - 60);
    ctx.strokeStyle = 'rgba(255, 220, 180, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 84; y < GROUND_Y; y += 34) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
    }
    for (let x = 0; x < VIEW_W; x += 44) {
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, GROUND_Y); ctx.stroke();
    }
    // Window with the farm outside.
    ctx.fillStyle = '#2b4a6b';
    ctx.fillRect(60, 92, 150, 110);
    ctx.fillStyle = '#f7b267';
    ctx.beginPath(); ctx.arc(150, 150, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a9a4d';
    ctx.fillRect(60, 178, 150, 24);
    ctx.strokeStyle = '#5d3a24';
    ctx.lineWidth = 6;
    ctx.strokeRect(60, 92, 150, 110);
    ctx.beginPath(); ctx.moveTo(135, 92); ctx.lineTo(135, 202); ctx.moveTo(60, 147); ctx.lineTo(210, 147); ctx.stroke();
    // Hanging pans.
    const pans = [300, 380, 470, 560, 660, 760, 850];
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 3;
    for (const px of pans) {
      ctx.beginPath(); ctx.moveTo(px, 78); ctx.lineTo(px, 96); ctx.stroke();
      ctx.fillStyle = '#44403c';
      ctx.beginPath(); ctx.arc(px, 118, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#57534e';
      ctx.beginPath(); ctx.arc(px, 118, 13, 0, Math.PI * 2); ctx.fill();
    }
  }

  _ground(ctx, stage) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = '#7a9a4d';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
    // Dirt speckles scrolling with the world.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 40; i++) {
      const x = (((i * 173 + 40) - this.offset) % 1000 + 1000) % 1000 - 20;
      ctx.fillRect(x, GROUND_Y + 22 + (i * 37) % 56, 14, 4);
    }
    for (const p of this.pumpkins) {
      const x = (((p.x - this.offset * 0.9) % 5200) + 5200) % 5200 - 200;
      ctx.save();
      ctx.translate(x, GROUND_Y + 66);
      ctx.scale(p.s, p.s);
      ctx.fillStyle = '#e07830';
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -14); ctx.quadraticCurveTo(0, 0, -8, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -14); ctx.quadraticCurveTo(0, 0, 8, 14); ctx.stroke();
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(-2, -20, 4, 8);
      ctx.restore();
    }
  }

  draw(ctx, stageIndex, stage) {
    if (stageIndex === 2) {
      this._kitchenWall(ctx);
    } else {
      this._sky(ctx, stage);
      this._clouds(ctx);
      // Far layer: trees, farmhouse, barn.
      for (const t of this.trees) {
        const x = (((t.x - this.offset * 0.35) % 4480) + 4480) % 4480 - 220;
        this._tree(ctx, x, GROUND_Y - 4, t.s, t.hue);
      }
      const houseX = (((900 - this.offset * 0.35) % 4480) + 4480) % 4480 - 220;
      this._farmhouse(ctx, houseX);
      if (stageIndex === 1) {
        const barnX = (((2100 - this.offset * 0.35) % 4480) + 4480) % 4480 - 220;
        this._barn(ctx, barnX);
      }
    }
    this._ground(ctx, stage);
  }
}
