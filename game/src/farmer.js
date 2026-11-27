// Gobble Dash — Farmer Bram. He never stops coming: every stumble lunges
// him closer, clean running slowly buys the turkey room again.
import { GROUND_Y, TUNING } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = TUNING.farmerStartGap; // px behind the turkey
    this.runCycle = 0;
    this.lunge = 0; // 0..1, spikes right after a stumble
    this.reaching = false;
  }

  get x() {
    return this.turkeyX - this.gap;
  }

  // The turkey's x is fed in every frame; the farmer mirrors it minus gap.
  update(dt, speed, turkeyX) {
    this.turkeyX = turkeyX;
    this.runCycle += dt * (speed / 24);
    if (this.lunge > 0) this.lunge = Math.max(0, this.lunge - dt * 2.2);
    this.gap = Math.min(
      TUNING.farmerStartGap,
      this.gap + TUNING.farmerRecover * dt,
    );
    this.reaching = this.gap < 70;
  }

  stumble() {
    this.gap = Math.max(TUNING.farmerCatchGap - 6, this.gap - TUNING.farmerHitLunge);
    this.lunge = 1;
  }

  get caught() {
    return this.gap <= TUNING.farmerCatchGap;
  }

  get closeness() {
    // 0 = far away, 1 = breathing down the turkey's neck.
    return 1 - (this.gap - TUNING.farmerCatchGap) / (TUNING.farmerStartGap - TUNING.farmerCatchGap);
  }
}

// A tiny helper the game uses for the "FARMER!" warning shake.
export function farmerWarningLevel(farmer) {
  if (farmer.closeness > 0.75) return 2;
  if (farmer.closeness > 0.5) return 1;
  return 0;
}
