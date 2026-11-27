// Gobble Dash — the game itself: states (title, playing, paused, caught,
// escaped), scoring, stages, collisions, the HUD and every screen.
import { GROUND_Y, OBSTACLE_DEFS, STAGES, STATES, TUNING, VIEW_H, VIEW_W } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer, farmerWarningLevel } from './farmer.js';
import { Obstacles } from './obstacles.js';
import { Pickups } from './pickups.js';
import { Particles } from './particles.js';
import { Scenery } from './scenery.js';
import {
  drawCorn, drawFarmer, drawFeatherPickup, drawFence, drawHayBale,
  drawKnife, drawOven, drawTurkey,
} from './render.js';

export class Game {
  constructor(canvas, sounds) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sounds = sounds;
    this.state = STATES.TITLE;
    this.time = 0;
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.obstacles = new Obstacles();
    this.pickups = new Pickups();
    this.particles = new Particles();
    this.scenery = new Scenery();
    this.score = 0;
    this.distanceM = 0;
    this.lives = TUNING.startLives;
    this.speed = TUNING.baseSpeed;
    this.stageIndex = 0;
    this.bestCombo = 0;
    this.combo = 0;
    this.flashTimer = 0;
    this.shakeTimer = 0;
    this.endReason = '';
    this.muted = false;
    this.dustTimer = 0;
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  stageIndexFor(distanceM) {
    if (distanceM >= STAGES[1].until) return 2;
    if (distanceM >= STAGES[0].until) return 1;
    return 0;
  }

  startRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.obstacles.reset();
    this.pickups.reset();
    this.particles.reset();
    this.score = 0;
    this.distanceM = 0;
    this.lives = TUNING.startLives;
    this.speed = TUNING.baseSpeed;
    this.stageIndex = 0;
    this.combo = 0;
    this.state = STATES.PLAYING;
    this.sounds?.startMusic();
    this.sounds?.gobble();
  }

  toTitle() {
    this.state = STATES.TITLE;
    this.turkey.reset();
    this.farmer.reset();
    this.obstacles.reset();
    this.pickups.reset();
    this.score = 0;
    this.distanceM = 0;
    this.lives = TUNING.startLives;
    this.stageIndex = 0;
    this.sounds?.stopMusic();
  }

  handleAction(action) {
    if (typeof action === 'object' && action.type === 'click') {
      this._handleClick(action.x, action.y);
      return;
    }
    if (action === 'mute') {
      this.muted = this.sounds?.toggleMute() ?? false;
      return;
    }
    if (action === 'pause') {
      if (this.state === STATES.PLAYING) {
        this.state = STATES.PAUSED;
        this.sounds?.stopMusic();
      } else if (this.state === STATES.PAUSED) {
        this.state = STATES.PLAYING;
        this.sounds?.startMusic();
      }
      return;
    }
    if (action === 'restart') {
      if (this.state !== STATES.TITLE) this.startRun();
      return;
    }
    if (this.state === STATES.TITLE && (action === 'jump')) {
      this.sounds?.unlock();
      this.startRun();
      return;
    }
    if ((this.state === STATES.CAUGHT || this.state === STATES.ESCAPED) && action === 'jump') {
      this.startRun();
      return;
    }
    if (this.state !== STATES.PLAYING) return;
    if (action === 'jump') this.turkey.jump(this.sounds);
    if (action === 'slide') this.turkey.slide(this.sounds);
  }

  _handleClick(x, y) {
    this.sounds?.unlock();
    if (this.state === STATES.TITLE) {
      if (this._inButton(x, y, this._startButton())) this.startRun();
      return;
    }
    if (this.state === STATES.CAUGHT || this.state === STATES.ESCAPED) {
      if (this._inButton(x, y, this._restartButton())) this.startRun();
      return;
    }
    if (this.state === STATES.PLAYING) {
      // Tap low on the screen to slide, tap high (or anywhere else) to jump.
      if (y > VIEW_H * 0.72) this.turkey.slide(this.sounds);
      else this.turkey.jump(this.sounds);
    }
  }

  _inButton(x, y, b) {
    return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  }

  _startButton() {
    return { x: VIEW_W / 2 - 130, y: 372, w: 260, h: 58 };
  }

  _restartButton() {
    return { x: VIEW_W / 2 - 130, y: 400, w: 260, h: 58 };
  }

  _onStumble() {
    this.lives -= 1;
    this.combo = 0;
    this.turkey.takeHit();
    this.farmer.stumble();
    this.particles.feathers(this.turkey.x - 10, this.turkey.y - 30, 12);
    this.flashTimer = 0.25;
    this.shakeTimer = 0.3;
    this.sounds?.hit();
    if (this.lives <= 0 || this.farmer.caught) {
      this._caught();
    }
  }

  _caught() {
    this.state = STATES.CAUGHT;
    this.endReason = 'Farmer Bram grabbed you by the tail feathers!';
    this.particles.feathers(this.turkey.x, this.turkey.y - 30, 26);
    this.sounds?.stopMusic();
    this.sounds?.caught();
  }

  _escaped() {
    this.state = STATES.ESCAPED;
    this.endReason = 'You made it to the woods — Thanksgiving is cancelled!';
    this.particles.confetti(VIEW_W / 2, 180, 90);
    this.score += 500;
    this.sounds?.stopMusic();
    this.sounds?.escaped();
  }

  update(dt) {
    this.time += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;

    if (this.state === STATES.TITLE) {
      this.turkey.update(dt, 0);
      this.turkey.gobbleTimer -= dt;
      if (this.turkey.gobbleTimer <= 0) {
        this.turkey.gobbleTimer = 4;
        this.sounds?.gobble();
      }
      this.particles.update(dt);
      return;
    }
    if (this.state !== STATES.PLAYING) {
      this.particles.update(dt);
      return;
    }

    this.speed = Math.min(TUNING.maxSpeed, TUNING.baseSpeed + this.distanceM * TUNING.speedPerMetre);
    const metres = (this.speed * dt) / 24;
    this.distanceM += metres;
    this.score += Math.floor(metres * TUNING.metreScore);

    const nextStage = this.stageIndexFor(this.distanceM);
    if (nextStage !== this.stageIndex) {
      this.stageIndex = nextStage;
      this.sounds?.stageUp();
    }

    this.scenery.update(dt, this.speed);
    this.turkey.update(dt, this.speed);
    this.farmer.update(dt, this.speed, this.turkey.x);
    this.obstacles.update(dt, this.speed, this.stageIndex, this.distanceM, this.sounds);
    this.pickups.update(dt, this.speed);
    this.particles.update(dt);

    // Running dust.
    this.dustTimer -= dt;
    if (this.turkey.onGround && this.dustTimer <= 0) {
      this.dustTimer = 0.16;
      this.particles.dust(this.turkey.x - 18, GROUND_Y - 2);
    }

    // Pickups.
    const got = this.pickups.collect(this.turkey.box);
    for (const p of got) {
      if (p.kind === 'corn') {
        this.score += 25;
        this.combo += 1;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        this.sounds?.pickup();
        this.particles.burst(p.x, p.y, { count: 6, colors: ['#facc15', '#eab308'], speed: 90, size: 4, life: 0.5 });
      } else {
        this.score += 100;
        if (this.lives < TUNING.maxLives) this.lives += 1;
        this.sounds?.goldenFeather();
        this.particles.burst(p.x, p.y, { count: 14, colors: ['#f4c542', '#fff3c4'], speed: 140, size: 5, life: 0.8 });
      }
    }

    // Obstacles: collision and clearing.
    const box = this.turkey.box;
    for (const o of this.obstacles.list) {
      if (!o.passed && o.x + o.w < this.turkey.x - this.turkey.width / 2) {
        o.passed = true;
        this.score += o.score;
      }
      if (!this.turkey.invulnerable && Obstacles.overlaps(box, this.obstacles.boxOf(o))) {
        this._onStumble();
        break;
      }
    }

    if (this.farmer.caught && this.state === STATES.PLAYING) {
      this._caught();
      return;
    }
    if (this.distanceM >= 1200) {
      this._escaped();
    }
  }

  // ---- drawing ----------------------------------------------------------

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 8 * this.shakeTimer, (Math.random() - 0.5) * 8 * this.shakeTimer);
    }
    this.scenery.draw(ctx, this.stageIndex, this.stage);
    this.particles.draw(ctx);

    if (this.state === STATES.TITLE) {
      this._drawTitle(ctx);
    } else {
      for (const p of this.pickups.list) {
        if (p.kind === 'corn') drawCorn(ctx, p);
        else drawFeatherPickup(ctx, p);
      }
      for (const o of this.obstacles.list) {
        if (o.type === 'fence') drawFence(ctx, o);
        else if (o.type === 'haybale') drawHayBale(ctx, o);
        else if (o.type === 'knife') drawKnife(ctx, o, this.time);
        else if (o.type === 'oven') drawOven(ctx, o, this.time);
      }
      drawFarmer(ctx, this.farmer, this.turkey.x);
      drawTurkey(ctx, this.turkey, this.time);
      this._drawHud(ctx);
      if (this.state === STATES.PAUSED) this._drawPaused(ctx);
      if (this.state === STATES.CAUGHT) this._drawEnd(ctx, 'CAUGHT!', '#c0392b');
      if (this.state === STATES.ESCAPED) this._drawEnd(ctx, 'ESCAPED!', '#2a9d8f');
    }

    if (this.flashTimer > 0) {
      ctx.fillStyle = `rgba(192, 57, 43, ${this.flashTimer * 1.6})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    ctx.restore();
  }

  _panel(ctx, x, y, w, h, alpha = 0.82) {
    ctx.fillStyle = `rgba(43, 26, 18, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 176, 75, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  _drawHud(ctx) {
    ctx.textBaseline = 'alphabetic';
    // Score, top left.
    ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
    ctx.beginPath();
    ctx.roundRect(14, 12, 210, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText('SCORE', 28, 32);
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText(String(this.score), 28, 58);

    // Distance progress to freedom, top centre.
    const barW = 260;
    const bx = VIEW_W / 2 - barW / 2;
    ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bx, 12, barW, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.stage.name}  •  ${Math.floor(this.distanceM)}m / 1200m`, VIEW_W / 2, 32);
    ctx.fillStyle = '#5d3a24';
    ctx.beginPath();
    ctx.roundRect(bx + 14, 42, barW - 28, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#2a9d8f';
    ctx.beginPath();
    ctx.roundRect(bx + 14, 42, (barW - 28) * Math.min(1, this.distanceM / 1200), 12, 6);
    ctx.fill();
    ctx.textAlign = 'left';

    // Lives as feathers, top right.
    ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
    ctx.beginPath();
    ctx.roundRect(VIEW_W - 150, 12, 136, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText('LIVES', VIEW_W - 136, 32);
    for (let i = 0; i < TUNING.maxLives; i++) {
      ctx.save();
      ctx.translate(VIEW_W - 124 + i * 34, 50);
      ctx.rotate(0.5);
      ctx.fillStyle = i < this.lives ? '#f4c542' : 'rgba(244, 197, 66, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Farmer proximity warning, on a dark pill so it reads over any stage.
    const warn = farmerWarningLevel(this.farmer);
    if (warn > 0 && this.state === STATES.PLAYING) {
      const pulse = 0.6 + 0.4 * Math.sin(this.time * (warn === 2 ? 12 : 7));
      const text = warn === 2 ? '⚠ FARMER BRAM IS RIGHT BEHIND YOU! ⚠' : 'FARMER BRAM IS CLOSING IN…';
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
      ctx.beginPath();
      ctx.roundRect(VIEW_W / 2 - tw / 2 - 16, 80, tw + 32, 34, 12);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 120, 100, ${pulse})`;
      ctx.textAlign = 'center';
      ctx.fillText(text, VIEW_W / 2, 104);
      ctx.textAlign = 'left';
    }

    // Controls hint, bottom, on a dark pill so it reads over the dirt.
    ctx.font = '12px "Trebuchet MS", sans-serif';
    const hint = 'SPACE / CLICK — jump (twice for a flap)    •    ↓ / TAP LOW — slide    •    P pause    •    M sound';
    const hw = ctx.measureText(hint).width;
    ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
    ctx.beginPath();
    ctx.roundRect(VIEW_W / 2 - hw / 2 - 12, VIEW_H - 26, hw + 24, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.textAlign = 'center';
    ctx.fillText(hint, VIEW_W / 2, VIEW_H - 12);
    ctx.textAlign = 'left';
  }

  _drawTitle(ctx) {
    // The turkey, posing on the title lawn.
    drawTurkey(ctx, this.turkey, this.time);
    drawFarmer(ctx, this.farmer, this.turkey.x);

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
    ctx.beginPath();
    ctx.roundRect(90, 52, VIEW_W - 180, 168, 18);
    ctx.fill();
    ctx.fillStyle = '#f4c542';
    ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2, 122);
    ctx.fillStyle = '#f4e3c2';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('The Great Thanksgiving Escape', VIEW_W / 2, 156);
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText('Farmer Bram wants you for dinner. Run 1200m to the woods —', VIEW_W / 2, 186);
    ctx.fillText('jump the fences, slide under the carving knife, dodge the oven.', VIEW_W / 2, 208);

    const b = this._startButton();
    const pulse = 1 + Math.sin(this.time * 4) * 0.04;
    ctx.save();
    ctx.translate(VIEW_W / 2, b.y + b.h / 2);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#2a9d8f';
    ctx.beginPath();
    ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.fillText('▶  START THE ESCAPE', 0, 8);
    ctx.restore();

    ctx.fillStyle = '#f4e3c2';
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText('SPACE / ↑ / CLICK — jump    •    ↓ — slide under the knife    •    Corn +25, golden feather +100 & a life', VIEW_W / 2, 470);
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = 'rgba(244, 227, 194, 0.75)';
    ctx.fillText('An original game — art, music and sounds drawn and synthesized in code. No turkeys were harmed.', VIEW_W / 2, 496);
    ctx.textAlign = 'left';
  }

  _drawPaused(ctx) {
    ctx.fillStyle = 'rgba(20, 12, 8, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4e3c2';
    ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 250);
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillText('Press P or click to keep running', VIEW_W / 2, 288);
    ctx.textAlign = 'left';
  }

  _drawEnd(ctx, headline, color) {
    ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    this._panel(ctx, VIEW_W / 2 - 250, 84, 500, 300, 0.92);
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = 'bold 52px "Trebuchet MS", sans-serif';
    ctx.fillText(headline, VIEW_W / 2, 152);
    ctx.fillStyle = '#f4e3c2';
    ctx.font = '17px "Trebuchet MS", sans-serif';
    const words = this.endReason.split(' ');
    let line = '';
    let y = 192;
    for (const w of words) {
      if ((line + ' ' + w).trim().length > 52) {
        ctx.fillText(line.trim(), VIEW_W / 2, y);
        line = w;
        y += 24;
      } else {
        line += ' ' + w;
      }
    }
    ctx.fillText(line.trim(), VIEW_W / 2, y);
    y += 44;
    ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
    ctx.fillText(`SCORE  ${this.score}   •   ${Math.floor(this.distanceM)}m   •   COMBO x${this.bestCombo}`, VIEW_W / 2, y);
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = 'rgba(244, 227, 194, 0.8)';
    ctx.fillText(this.state === STATES.ESCAPED
      ? 'The woods are yours. Same time next Thanksgiving?'
      : 'Three stumbles and the farmer always wins. Try a cleaner run!', VIEW_W / 2, y + 32);

    const b = this._restartButton();
    ctx.fillStyle = '#2a9d8f';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('↻  RUN AGAIN  (R)', VIEW_W / 2, b.y + 37);
    ctx.textAlign = 'left';
  }
}
