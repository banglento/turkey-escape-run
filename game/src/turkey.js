// Gobble Dash — the turkey. A plucky bird with a double jump, a low slide
// and a habit of shedding feathers when the farmer gets too close.
import { GROUND_Y, PLAYER_X, TUNING } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PLAYER_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.jumpsUsed = 0;
    this.sliding = false;
    this.slideTimer = 0;
    this.slideCooldown = 0;
    this.invulnerableTimer = 0;
    this.runCycle = 0;      // leg-animation phase
    this.squash = 0;        // landing squash, 0..1
    this.gobbleTimer = 2.5; // idle gobble on the title screen
  }

  get width() {
    return this.sliding ? 58 : 46;
  }

  get height() {
    return this.sliding ? 30 : 54;
  }

  // Hitbox in world space (feet at y).
  get box() {
    return { x: this.x - this.width / 2, y: this.y - this.height, w: this.width, h: this.height };
  }

  jump(sounds) {
    if (this.sliding) this.sliding = false;
    if (this.onGround) {
      this.vy = TUNING.jumpVelocity;
      this.onGround = false;
      this.jumpsUsed = 1;
      this.squash = 0;
      sounds?.jump();
      return true;
    }
    if (this.jumpsUsed < 2) {
      this.vy = TUNING.doubleJumpVelocity;
      this.jumpsUsed = 2;
      sounds?.doubleJump();
      return true;
    }
    return false;
  }

  slide(sounds) {
    if (!this.onGround || this.slideCooldown > 0) return false;
    this.sliding = true;
    this.slideTimer = TUNING.slideTime;
    this.slideCooldown = TUNING.slideTime + TUNING.slideCooldown;
    sounds?.slide();
    return true;
  }

  update(dt, speed) {
    this.runCycle += dt * (this.onGround ? speed / 26 : 4);
    if (this.squash > 0) this.squash = Math.max(0, this.squash - dt * 4);

    if (!this.onGround) {
      this.vy += TUNING.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.jumpsUsed = 0;
        this.squash = 1;
      }
    }

    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    if (this.slideCooldown > 0) this.slideCooldown -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
    this.gobbleTimer -= dt;
  }

  get invulnerable() {
    return this.invulnerableTimer > 0;
  }

  takeHit() {
    this.invulnerableTimer = TUNING.invulnerableTime;
    this.squash = 1;
  }
}
