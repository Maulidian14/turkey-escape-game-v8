// The farmer: the chaser. He runs behind the turkey, closes the gap when
// the turkey stumbles, throws carving knives, and when he gets close he
// raises the knife to strike. When the turkey hides in a haystack he stops,
// scratches his head and searches — the turkey's chance to slip away.

import { FARMER, GROUND_Y, PALETTE } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.startGap; // px behind the turkey
    this.throwTimer = 3;
    this.runPhase = 0;
    this.searching = false;
    this.searchTimer = 0;
    this.swinging = false;
    this.swingTimer = 0;
    this.spotted = false;
  }

  // Screen x of the farmer, from the turkey's screen x and the gap.
  get x() {
    return 340 - this.gap;
  }

  // Update the chase. `speedPx` is how fast the world scrolls (the turkey's
  // run speed in px/s). Returns 'caught' when the gap closes to nothing.
  update(dt, stageIndex, turkeyHidden, turkeyStumbled, speedPx, sfx) {
    this.runPhase += dt * 10;
    if (this.swingTimer > 0) this.swingTimer -= dt;
    this.swinging = this.swingTimer > 0;

    if (turkeyHidden) {
      // The turkey vanished into the hay: the farmer stops and searches.
      if (!this.searching) {
        this.searching = true;
        this.searchTimer = 2.2;
        if (sfx) sfx.spotted();
      }
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) {
        // Gave up searching this spot: the gap opens back up a little.
        this.searching = false;
        this.gap = Math.min(FARMER.maxGap, this.gap + 70);
      }
      return null;
    }
    this.searching = false;

    // The chase: at a full run (300 px/s) the turkey slowly pulls away;
    // dawdling or stumbling lets the farmer close in, and he is a touch
    // faster in the later stages. A stumble costs a big chunk at once.
    const drift = (speedPx - 300) * 0.06 - 2 - stageIndex * 1.5;
    this.gap += drift * dt;
    if (turkeyStumbled) this.gap -= 40 * dt;
    this.gap = Math.min(FARMER.maxGap, this.gap);

    // Close in: raise the knife when nearly on the turkey.
    if (this.gap < 70) {
      if (!this.swinging) {
        this.swingTimer = 0.6;
        if (sfx) sfx.whoosh();
      }
    }
    if (this.gap <= FARMER.catchGap) return 'caught';
    return null;
  }

  // Should the farmer throw a knife now? Returns true once per interval.
  maybeThrow(dt, stageIndex) {
    this.throwTimer -= dt;
    if (this.throwTimer > 0) return false;
    this.throwTimer = FARMER.throwEvery[stageIndex] * (0.85 + Math.random() * 0.3);
    return true;
  }

  draw(ctx) {
    const x = this.x;
    const y = GROUND_Y;
    ctx.save();
    ctx.translate(x, y);
    const bob = Math.sin(this.runPhase) * 3;
    ctx.translate(0, -bob);

    // Legs: dark trousers, mid-stride.
    const stride = Math.sin(this.runPhase) * 16;
    ctx.strokeStyle = '#3b2f2f';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -58);
    ctx.lineTo(-8 + stride, 0);
    ctx.moveTo(8, -58);
    ctx.lineTo(8 - stride, 0);
    ctx.stroke();

    // Body: green shirt under a cream apron.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.ellipse(0, -92, 30, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerApron;
    ctx.beginPath();
    ctx.roundRect(-20, -118, 40, 66, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-20, -118, 40, 8);

    // Arm holding the carving knife, raised when swinging.
    const armAngle = this.swinging ? -1.9 : -0.5;
    ctx.save();
    ctx.translate(14, -112);
    ctx.rotate(armAngle);
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(26, 0);
    ctx.stroke();
    // Knife: silver blade, dark handle.
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(24, -4, 12, 8);
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(36, -7);
    ctx.lineTo(66, -2);
    ctx.lineTo(36, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Head with a straw hat and a moustache.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -146, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.ellipse(4, -140, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eyes (angry when close).
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-7, -150, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -150, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -162, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -168, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b3261e';
    ctx.fillRect(-20, -168, 40, 5);

    // A "!" when he spots the turkey hiding, a "?" while searching.
    if (this.searching) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 34, -196);
    }
    ctx.restore();
  }
}
