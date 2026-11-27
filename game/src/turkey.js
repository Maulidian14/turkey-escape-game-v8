// The turkey: the player. It runs, jumps, hides in haystacks and takes
// hits. All of its art is drawn vector-style on the canvas — a plump body,
// a fanned tail, a red head and wattle — so the bird reads at a glance
// even when the screenshot is shrunk to a contact sheet.

import { GROUND_Y, PALETTE, TURKEY } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY.x;
    this.y = GROUND_Y; // feet on the ground
    this.vy = 0;
    this.onGround = true;
    this.hidden = false;
    this.hurtUntil = 0;
    this.runPhase = 0;
    this.facing = 1;
    this.squash = 0;
    this.airJumps = 1; // one extra jump in mid-air: a double jump
  }

  get w() {
    return TURKEY.w;
  }

  get h() {
    return TURKEY.h * (this.hidden ? 0.55 : 1);
  }

  // Bounding box used for collisions (feet at y, body above).
  get box() {
    return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h };
  }

  get invulnerable() {
    return performance.now() < this.hurtUntil;
  }

  // Jump from the ground, or one double jump in mid-air. Returns false
  // when there is no jump left (already used the double jump).
  jump(sfx) {
    if (this.hidden) return false;
    if (this.onGround) {
      this.vy = TURKEY.jumpV;
      this.onGround = false;
    } else if (this.airJumps > 0) {
      this.airJumps -= 1;
      this.vy = TURKEY.jumpV * 0.92;
    } else {
      return false;
    }
    this.squash = 1;
    if (sfx) sfx.jump();
    return true;
  }

  hurt(now) {
    this.hurtUntil = now + 1400;
    this.squash = 1;
  }

  update(dt, input, running) {
    if (this.hidden) {
      // Hiding: crouched low inside the haystack, barely moving.
      this.runPhase += dt * 2;
      return;
    }
    if (!this.onGround) {
      this.vy += TURKEY.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.airJumps = 1;
        this.squash = 1;
      }
    }
    if (running) this.runPhase += dt * 11;
    if (this.squash > 0) this.squash = Math.max(0, this.squash - dt * 5);
  }

  draw(ctx, now) {
    const blink = this.invulnerable && Math.floor(now / 120) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    const squashY = 1 - this.squash * 0.12 - (this.hidden ? 0.45 : 0);
    const squashX = 1 + this.squash * 0.1 + (this.hidden ? 0.15 : 0);
    ctx.translate(this.x, this.y);
    ctx.scale(squashX, squashY);
    const bob = this.onGround ? Math.sin(this.runPhase) * 4 : 0;
    ctx.translate(0, -bob);

    // Fanned tail: five feathers spread behind the body.
    ctx.save();
    ctx.translate(-34, -108);
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((i * 0.34) - 0.5);
      ctx.fillStyle = i % 2 === 0 ? PALETTE.turkeyTail : PALETTE.turkeyFeather;
      ctx.beginPath();
      ctx.ellipse(0, -34, 13, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(0, -58, 5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Body: a plump brown oval with a lighter breast.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -78, 52, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBreast;
    ctx.beginPath();
    ctx.ellipse(14, -66, 34, 44, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyTail;
    ctx.beginPath();
    ctx.ellipse(-6, -72, 26, 34, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Legs: two orange sticks, mid-stride when running.
    const stride = this.onGround ? Math.sin(this.runPhase) * 14 : 8;
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -22);
    ctx.lineTo(-12 + stride, 0);
    ctx.moveTo(12, -22);
    ctx.lineTo(12 - stride, 0);
    ctx.stroke();

    // Neck and head.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(30, -148, 13, 26, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(38, -172, 20, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(54, -176);
    ctx.lineTo(74, -168);
    ctx.lineTo(54, -160);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(48, -152, 6, 12, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(44, -176, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(46, -176, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
