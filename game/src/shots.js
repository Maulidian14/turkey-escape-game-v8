// Deterministic shots and the autopilot: ?shot=1..4 freezes one posed
// frame of the real game for the screenshots, and ?playtest=escape|caught
// lets a headless run play itself to either ending so both endings can be
// verified without a human at the keyboard. Everything here drives the
// same Game object the player uses — a shot is a real render, never a
// mock-up.

import { ESCAPE_DISTANCE, GROUND_Y } from './config.js';
import { nextObstacleAhead } from './obstacles.js';

export function shotParam() {
  const params = new URLSearchParams(window.location.search);
  const shot = parseInt(params.get('shot') || '0', 10);
  return Number.isFinite(shot) && shot >= 1 && shot <= 4 ? shot : 0;
}

export function playtestParam() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('playtest') || '';
  return mode === 'escape' || mode === 'caught' || mode === 'demo' ? mode : '';
}

// Pose the game for a screenshot. Called once, before the first frame.
export function applyShot(game, shot) {
  game.sfx.muted = true;
  if (shot === 1) {
    // COVER: mid-run in the kitchen, turkey big and mid-jump over a flaming
    // oven, the farmer close behind with his knife raised, a thrown knife
    // in the air, corn ahead, HUD on.
    game.state = 'playing';
    game.distance = 620;
    game.score = 1280;
    game.best = 1280;
    game.cornCollected = 12;
    game.lives = 3;
    game.farmer.gap = 58;
    game.farmer.swingTimer = 0.5;
    game.turkey.y = GROUND_Y - 150;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.turkey.runPhase = 1.2;
    game.obstacles.throwKnife(game.farmer.x, GROUND_Y, game.turkey.x + 40, game.turkey.y - 60);
    game.obstacles.knives[0].x = 700;
    game.obstacles.knives[0].y = 545;
    game.banner = 'KITCHEN';
    game.bannerUntil = performance.now() + 900;
    game.zoom = 1.18;
  } else if (shot === 2) {
    // TITLE: the title screen with the big turkey art.
    game.state = 'title';
    game.best = 2450;
  } else if (shot === 3) {
    // KITCHEN STEALTH: the turkey hidden in a haystack while the farmer
    // searches, an oven glowing nearby.
    game.state = 'playing';
    game.distance = 690;
    game.score = 940;
    game.best = 940;
    game.cornCollected = 8;
    game.lives = 2;
    game.turkey.hidden = true;
    game.farmer.gap = 130;
    game.farmer.searching = true;
    game.farmer.searchTimer = 1.4;
    game.zoom = 1.1;
  } else if (shot === 4) {
    // END: the ESCAPED screen with the final score.
    game.state = 'escaped';
    game.distance = ESCAPE_DISTANCE;
    game.score = 3420;
    game.best = 3420;
    game.cornCollected = 21;
    game.timeSec = 74.6;
    game.farmer.gap = 500; // the farmer is left far behind at the gate
    game.result = {
      escaped: true,
      score: 3420,
      best: 3420,
      distance: ESCAPE_DISTANCE,
      corn: 21,
      timeSec: 74.6,
    };
  }
}

// The autopilot: plays the game like a careful player. Returns an object
// shaped like the input the game reads ({jump, down, fast, slow}).
export function autopilot(game) {
  const out = { jump: false, down: false, fast: false, slow: false };
  if (game.state !== 'playing') return out;
  // The 'caught' playtest: dawdle and never jump, so the farmer catches up.
  if (game.playtest === 'caught') {
    out.slow = true;
    return out;
  }
  const t = game.turkey;

  // Hide when a haystack is right here and the farmer is closing in.
  const hay = game.world.haystackAt(game.distance);
  if (hay && game.farmer.gap < 120 && !t.hidden) {
    out.down = true;
    return out;
  }
  if (t.hidden) {
    out.down = game.farmer.gap < 200;
    return out;
  }

  // Jump the next obstacle in time: the turkey's leading edge reaches it
  // ~2.5m before its centre does, so the jump starts well ahead of it.
  // Ovens are tall, so they are jumped earliest of all.
  const next = nextObstacleAhead(game.obstacles, game.distance);
  if (next && t.onGround) {
    const gapM = next.d - game.distance;
    const threshold = next.kind === 'oven' ? 4.8 : 5.5;
    if (gapM < threshold) out.jump = true;
  }

  // Jump a low knife as it comes in: trigger before the knife's hitbox
  // reaches the turkey (its leading edge arrives ~5px before its centre).
  for (const k of game.obstacles.knives) {
    if (k.vx > 0 && k.x > t.x - 120 && k.x < t.x + 120 && t.onGround) {
      out.jump = true;
    }
  }

  // Double jump: airborne and falling toward an obstacle or a knife that
  // the first jump will not clear — the recovery that saves a run when a
  // knife and a fence arrive together, and the way to clear a wide oven.
  // It only fires for an obstacle still ahead (not the one already being
  // cleared) and for a knife still approaching (not one already past).
  if (!t.onGround && t.vy > 0 && t.airJumps > 0) {
    const gapM = next ? next.d - game.distance : 99;
    if (next && gapM > 0.5 && gapM < 3.5) out.jump = true;
    for (const k of game.obstacles.knives) {
      if (k.vx > 0 && k.x > t.x - 160 && k.x < t.x) out.jump = true;
    }
  }

  // Run at full speed; ease off just before a jump so the timing lands.
  out.fast = true;
  return out;
}
