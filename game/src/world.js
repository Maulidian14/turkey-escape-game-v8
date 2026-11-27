// The world: the escape route itself. Four stages — farmyard, barn,
// kitchen, forest gate — each with its own sky, buildings and props, all
// drawn as parallax layers that scroll past as the turkey runs. Corn and
// haystacks (hiding spots) are spawned here too.

import { ESCAPE_DISTANCE, GROUND_Y, PALETTE, STAGES, VIEW_H, VIEW_W } from './config.js';
import { intBetween, mulberry32, pick } from './random.js';

export function stageAt(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to || i === STAGES.length - 1) return i;
  }
  return 0;
}

export function stageName(distance) {
  return STAGES[stageAt(distance)].name;
}

// One decorative prop placed along the route (a tree, a pumpkin, a fence
// post, a barrel): pure scenery, never a collision.
function makeProps(rng) {
  const props = [];
  const kinds = ['tree', 'pumpkin', 'post', 'barrel', 'bush', 'mushroom'];
  for (let d = 40; d < ESCAPE_DISTANCE; d += 55 + rng() * 60) {
    props.push({ d, kind: pick(rng, kinds), seed: rng() });
  }
  return props;
}

export class World {
  constructor(seed = 20261127) {
    this.rng = mulberry32(seed);
    this.props = makeProps(this.rng);
    this.corn = []; // {d, y, taken}
    this.haystacks = []; // {d, w}
    this._spawnPickups();
  }

  _spawnPickups() {
    const rng = mulberry32(777);
    // Corn in little arcs: some low, some high enough to need a jump.
    for (let d = 25; d < ESCAPE_DISTANCE - 30; d += 28 + rng() * 30) {
      const high = rng() < 0.35;
      this.corn.push({ d, y: high ? GROUND_Y - 190 : GROUND_Y - 70, taken: false });
    }
    // Haystacks to hide in: roughly one per stage, never in the final sprint.
    // Kept clear of the ovens (620, 700, 775, 835) so the hay is visible.
    for (const d of [180, 420, 690, 800]) {
      this.haystacks.push({ d, w: 130 });
    }
  }

  // Convert a route distance (metres) to a screen x for a given camera.
  screenX(d, cameraM) {
    return (d - cameraM) * 34 + 340;
  }

  haystackAt(distance) {
    for (const h of this.haystacks) {
      if (Math.abs(distance - h.d) < h.w / 34 / 2 + 1.2) return h;
    }
    return null;
  }

  drawSky(ctx, distance, cameraM) {
    const stage = STAGES[stageAt(distance)];
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    grad.addColorStop(0, stage.sky);
    grad.addColorStop(0.75, PALETTE.skyBottom);
    grad.addColorStop(1, '#e8a04c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Sun.
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,122,0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 78, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drift slowly with the camera.
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 397 - cameraM * 8) % 1500 + 1500) % 1500 - 110;
      const cy = 70 + (i % 3) * 55;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 44, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHills(ctx, cameraM) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      const wx = x + cameraM * 12;
      ctx.lineTo(x, GROUND_Y - 90 - Math.sin(wx * 0.004) * 46);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      const wx = x + cameraM * 26;
      ctx.lineTo(x, GROUND_Y - 34 - Math.sin(wx * 0.006 + 2) * 22);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  drawBuildings(ctx, distance, cameraM) {
    const stage = stageAt(distance);
    // Farmhouse on the left of the farmyard, barn in the barn stage,
    // a kitchen window glow in the kitchen stage, forest gate at the end.
    if (stage === 0) this._farmhouse(ctx, this.screenX(60, cameraM));
    if (stage === 1) this._barn(ctx, this.screenX(430, cameraM));
    if (stage === 2) this._kitchenHouse(ctx, this.screenX(720, cameraM));
    if (stage === 3 || distance > 820) {
      this._forestGate(ctx, this.screenX(ESCAPE_DISTANCE, cameraM));
    }
  }

  _farmhouse(ctx, x) {
    if (x < -260 || x > VIEW_W + 260) return;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(-110, -170, 220, 170);
    ctx.fillStyle = '#b3261e';
    ctx.beginPath();
    ctx.moveTo(-130, -170);
    ctx.lineTo(0, -250);
    ctx.lineTo(130, -170);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(-80, -140, 44, 44);
    ctx.fillRect(36, -140, 44, 44);
    ctx.fillStyle = '#7c4a1e';
    ctx.fillRect(-18, -90, 36, 90);
    ctx.restore();
  }

  _barn(ctx, x) {
    if (x < -300 || x > VIEW_W + 300) return;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.moveTo(-140, 0);
    ctx.lineTo(-140, -150);
    ctx.quadraticCurveTo(0, -230, 140, -150);
    ctx.lineTo(140, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f4ead8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-140, -150);
    ctx.lineTo(140, -150);
    ctx.moveTo(0, -226);
    ctx.lineTo(0, -150);
    ctx.stroke();
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.moveTo(-50, 0);
    ctx.lineTo(-50, -100);
    ctx.lineTo(50, -100);
    ctx.lineTo(50, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f4ead8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-50, -100);
    ctx.lineTo(50, 0);
    ctx.moveTo(50, -100);
    ctx.lineTo(-50, 0);
    ctx.stroke();
    ctx.restore();
  }

  _kitchenHouse(ctx, x) {
    if (x < -300 || x > VIEW_W + 300) return;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-150, -190, 300, 190);
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.moveTo(-170, -190);
    ctx.lineTo(0, -260);
    ctx.lineTo(170, -190);
    ctx.closePath();
    ctx.fill();
    // Warm kitchen windows.
    ctx.fillStyle = '#ffca3a';
    ctx.fillRect(-120, -150, 60, 60);
    ctx.fillRect(60, -150, 60, 60);
    ctx.fillStyle = '#3b2f2f';
    ctx.fillRect(-95, -150, 8, 60);
    ctx.fillRect(85, -150, 8, 60);
    // A chimney with smoke.
    ctx.fillStyle = '#6b4a3a';
    ctx.fillRect(100, -280, 30, 70);
    ctx.fillStyle = 'rgba(244,234,216,0.7)';
    ctx.beginPath();
    ctx.arc(115, -300, 14, 0, Math.PI * 2);
    ctx.arc(128, -322, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _forestGate(ctx, x) {
    if (x < -200 || x > VIEW_W + 200) return;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    // Two tall pines and a wooden arch: freedom.
    for (const px of [-120, 120]) {
      ctx.fillStyle = '#2f6b3a';
      ctx.beginPath();
      ctx.moveTo(px - 55, -60);
      ctx.lineTo(px, -260);
      ctx.lineTo(px + 55, -60);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5b3a1e';
      ctx.fillRect(px - 10, -60, 20, 60);
    }
    ctx.fillStyle = '#7c4a1e';
    ctx.fillRect(-120, -280, 240, 26);
    ctx.fillStyle = PALETTE.corn;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM', 0, -300);
    ctx.restore();
  }

  drawProp(ctx, prop, cameraM) {
    const x = this.screenX(prop.d, cameraM);
    if (x < -120 || x > VIEW_W + 120) return;
    const y = GROUND_Y;
    ctx.save();
    ctx.translate(x, y);
    if (prop.kind === 'tree') {
      ctx.fillStyle = '#5b3a1e';
      ctx.fillRect(-9, -90, 18, 90);
      ctx.fillStyle = '#c65d21';
      ctx.beginPath();
      ctx.arc(0, -120, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8833a';
      ctx.beginPath();
      ctx.arc(-28, -100, 30, 0, Math.PI * 2);
      ctx.arc(30, -104, 28, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'pumpkin') {
      ctx.fillStyle = '#e8641b';
      ctx.beginPath();
      ctx.ellipse(0, -22, 34, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c65d21';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -22, 18, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#5d7a35';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(8, -58, 16, -54);
      ctx.stroke();
    } else if (prop.kind === 'post') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(-7, -70, 14, 70);
      ctx.fillRect(-16, -78, 32, 12);
    } else if (prop.kind === 'barrel') {
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.ellipse(0, -30, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5b3a1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, -46, 24, 8, 0, 0, Math.PI);
      ctx.ellipse(0, -14, 24, 8, 0, 0, Math.PI);
      ctx.stroke();
    } else if (prop.kind === 'bush') {
      ctx.fillStyle = '#c65d21';
      ctx.beginPath();
      ctx.arc(-16, -18, 22, 0, Math.PI * 2);
      ctx.arc(14, -22, 26, 0, Math.PI * 2);
      ctx.arc(0, -34, 20, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#b3261e';
      ctx.beginPath();
      ctx.ellipse(0, -14, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4ead8';
      ctx.beginPath();
      ctx.ellipse(-8, -18, 8, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(10, -16, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawGround(ctx, distance) {
    const stage = STAGES[stageAt(distance)];
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    // Scattered autumn leaves on the ground.
    ctx.fillStyle = '#e8b64c';
    for (let i = 0; i < 26; i++) {
      const lx = ((i * 173 + distance * 34) % 1400 + 1400) % 1400 - 60;
      const ly = GROUND_Y + 18 + ((i * 37) % 86);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 4, (i % 5) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHaystack(ctx, h, cameraM, turkeyHiddenHere) {
    const x = this.screenX(h.d, cameraM);
    if (x < -160 || x > VIEW_W + 160) return;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.ellipse(0, -46, 78, 52, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(0, -52, 66, 46, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 22, -96);
      ctx.lineTo(i * 26, -40);
      ctx.stroke();
    }
    if (turkeyHiddenHere) {
      // The turkey's tail feathers poke out of the hay.
      ctx.fillStyle = PALETTE.turkeyTail;
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.translate(i * 16, -92);
        ctx.rotate(i * 0.3);
        ctx.beginPath();
        ctx.ellipse(0, -16, 8, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  drawCorn(ctx, corn, cameraM) {
    const x = this.screenX(corn.d, cameraM);
    if (x < -40 || x > VIEW_W + 40) return;
    ctx.save();
    ctx.translate(x, corn.y);
    const bob = Math.sin(corn.d * 7) * 4;
    ctx.translate(0, bob);
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a400';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -14);
    ctx.lineTo(-7, 14);
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.moveTo(7, -14);
    ctx.lineTo(7, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.quadraticCurveTo(-20, 26, -8, 30);
    ctx.lineTo(-2, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
