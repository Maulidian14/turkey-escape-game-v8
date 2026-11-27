// Obstacles and thrown knives: fences and hay bales to jump, ovens with
// fire to clear, and the farmer's carving knives arcing in from behind.
// Spawning is distance-based and seeded, so the same run always meets the
// same obstacles in the same order.

import { GROUND_Y, PALETTE, VIEW_W } from './config.js';

const SPAWN_PLAN = [
  // d (metres), kind. Ovens only appear from the kitchen stage on.
  [70, 'fence'], [120, 'bale'], [165, 'fence'], [210, 'bale'], [255, 'fence'],
  [320, 'fence'], [360, 'bale'], [405, 'fence'], [450, 'bale'], [500, 'fence'],
  [545, 'bale'], [585, 'fence'],
  [620, 'oven'], [660, 'fence'], [700, 'oven'], [740, 'bale'], [775, 'oven'],
  [810, 'fence'], [835, 'oven'],
  [865, 'fence'], [885, 'bale'],
];

export class ObstacleField {
  constructor() {
    this.obstacles = SPAWN_PLAN.map(([d, kind]) => ({ d, kind, hit: false }));
    this.knives = []; // thrown knives in flight: {x, y, vx, vy, rot}
  }

  reset() {
    for (const o of this.obstacles) o.hit = false;
    this.knives = [];
  }

  // Throw a knife from the farmer toward the turkey's feet: a low, flat
  // throw that skims the ground, so a jump always clears it and standing
  // still always gets hit. The target is the ground under the turkey, never
  // the turkey's mid-air position — the farmer aims at where it runs.
  throwKnife(fromX, fromY, targetX, targetY) {
    const dx = targetX - fromX;
    // A fixed 0.7-second flight: quick enough that it never lingers under
    // a landing turkey, slow enough to see coming and jump.
    const flight = 0.7;
    this.knives.push({
      x: fromX,
      y: fromY - 120,
      vx: dx / flight,
      vy: (targetY - (fromY - 120)) / flight,
      rot: 0,
    });
  }

  update(dt, cameraM, screenX) {
    // Knives fly straight: no gravity, so their line stays low and readable.
    for (const k of this.knives) {
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.rot += dt * 9;
    }
    this.knives = this.knives.filter((k) => k.x < VIEW_W + 80 && k.y < GROUND_Y - 2);
  }

  // Obstacles near the turkey's route distance, with screen positions.
  near(distance, screenX) {
    const out = [];
    for (const o of this.obstacles) {
      const x = screenX(o.d, distance);
      if (x > -140 && x < VIEW_W + 140) out.push({ ...o, x });
    }
    return out;
  }

  // Check the turkey against obstacles and knives. Returns 'hit' | 'knife' | null.
  checkHits(turkeyBox, distance, screenX, invulnerable) {
    if (invulnerable) return null;
    for (const o of this.near(distance, screenX)) {
      if (o.hit) continue;
      const dims = o.kind === 'oven'
        ? { w: 90, h: 150 }
        : o.kind === 'bale'
          ? { w: 96, h: 78 }
          : { w: 70, h: 96 };
      const box = { x: o.x - dims.w / 2, y: GROUND_Y - dims.h, w: dims.w, h: dims.h };
      if (overlap(turkeyBox, box)) {
        o.hit = true;
        return 'hit';
      }
    }
    for (const k of this.knives) {
      const box = { x: k.x - 17, y: k.y - 5, w: 34, h: 10 };
      if (overlap(turkeyBox, box)) {
        this.knives = this.knives.filter((n) => n !== k);
        return 'knife';
      }
    }
    return null;
  }

  draw(ctx, distance, screenX, now) {
    for (const o of this.near(distance, screenX)) {
      if (o.kind === 'fence') this._fence(ctx, o.x);
      else if (o.kind === 'bale') this._bale(ctx, o.x);
      else this._oven(ctx, o.x, now);
    }
    for (const k of this.knives) this._knife(ctx, k);
  }

  _fence(ctx, x) {
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(-34, -96, 10, 96);
    ctx.fillRect(24, -96, 10, 96);
    ctx.fillRect(-44, -84, 88, 10);
    ctx.fillRect(-44, -52, 88, 10);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(-40, -96);
    ctx.lineTo(40, -96);
    ctx.lineTo(0, -112);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _bale(ctx, x) {
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.ellipse(0, -36, 52, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(0, -40, 44, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -40, 30, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _oven(ctx, x, now) {
    ctx.save();
    ctx.translate(x, GROUND_Y);
    // Body: a squat iron oven with a door and a dial.
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.beginPath();
    ctx.roundRect(-45, -118, 90, 118, 10);
    ctx.fill();
    ctx.fillStyle = '#2b2b33';
    ctx.beginPath();
    ctx.roundRect(-33, -96, 66, 62, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.fillRect(-33, -96, 66, 10);
    ctx.fillStyle = '#e8e8ec';
    ctx.beginPath();
    ctx.arc(0, -118 + 8, 7, 0, Math.PI * 2);
    ctx.fill();
    // Fire licking out of the top: three animated flames.
    for (let i = -1; i <= 1; i++) {
      const flick = Math.sin(now / 90 + i * 2.1) * 8;
      const h = 34 + flick;
      ctx.fillStyle = i === 0 ? PALETTE.ovenFlame : PALETTE.ovenFire;
      ctx.beginPath();
      ctx.moveTo(i * 24 - 12, -118);
      ctx.quadraticCurveTo(i * 24 - 15, -118 - h, i * 24, -118 - h - 14);
      ctx.quadraticCurveTo(i * 24 + 15, -118 - h, i * 24 + 12, -118);
      ctx.closePath();
      ctx.fill();
    }
    // Danger sign.
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.lineTo(14, -36);
    ctx.lineTo(-14, -36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b1a0e';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -40);
    ctx.restore();
  }

  _knife(ctx, k) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.rot);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-26, -4, 12, 8);
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(-14, -7);
    ctx.lineTo(26, -2);
    ctx.lineTo(-14, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// The next obstacle ahead of the turkey, for the autopilot.
export function nextObstacleAhead(field, distance) {
  let best = null;
  for (const o of field.obstacles) {
    if (o.d > distance + 0.5 && (!best || o.d < best.d)) best = o;
  }
  return best;
}
