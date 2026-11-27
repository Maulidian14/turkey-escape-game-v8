// Gobble Run — The Great Turkey Escape: the game loop, the state machine
// and the wiring between the turkey, the farmer, the world, the obstacles
// and the HUD. The turkey auto-runs; the player steers its speed, jumps,
// hides, and grabs corn while the farmer closes in from behind.

import { ESCAPE_DISTANCE, GROUND_Y, PALETTE, PLAYER, TURKEY, VIEW_H, VIEW_W } from './config.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World, stageAt, stageName } from './world.js';
import { ObstacleField } from './obstacles.js';
import { drawEnd, drawHUD, drawPaused, drawTitle } from './hud.js';
import { applyShot, autopilot, playtestParam, shotParam } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

class Game {
  constructor() {
    this.sfx = new SoundFX();
    this.input = new Input(canvas);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World();
    this.obstacles = new ObstacleField();
    this.state = 'title'; // title | playing | paused | escaped | caught
    this.distance = 0;
    this.score = 0;
    this.lives = PLAYER.lives;
    this.cornCollected = 0;
    this.best = this._loadBest();
    this.timeSec = 0;
    this.stageIndex = 0;
    this.banner = '';
    this.bannerUntil = 0;
    this.spottedFlash = 0;
    this.stumbleUntil = 0;
    this.zoom = 1;
    this.shot = shotParam();
    this.playtest = playtestParam();
    this.result = null;
    this._shotApplied = false;
    this._last = performance.now();
  }

  _loadBest() {
    try {
      return parseInt(window.localStorage.getItem('gobble-run-best') || '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  _saveBest() {
    if (this.score > this.best) this.best = Math.floor(this.score);
    try {
      window.localStorage.setItem('gobble-run-best', String(this.best));
    } catch {
      // Storage may be unavailable (file://, private mode): best stays in memory.
    }
  }

  startRun() {
    this.sfx.unlock();
    this.turkey.reset();
    this.farmer.reset();
    this.world = new World();
    this.obstacles.reset();
    this.state = 'playing';
    this.distance = 0;
    this.score = 0;
    this.lives = PLAYER.lives;
    this.cornCollected = 0;
    this.timeSec = 0;
    this.stageIndex = 0;
    this.stumbleUntil = 0;
    this.spottedFlash = 0;
    this.result = null;
    this._showBanner('FARMYARD — RUN!');
    this.sfx.gobble();
  }

  _showBanner(text) {
    this.banner = text;
    this.bannerUntil = performance.now() + 2200;
  }

  _end(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    if (escaped) {
      this.score += PLAYER.escapeBonus;
      this.sfx.fanfare();
    } else {
      this.sfx.caught();
    }
    this._saveBest();
    this.result = {
      escaped,
      score: Math.floor(this.score),
      best: this.best,
      distance: this.distance,
      corn: this.cornCollected,
      timeSec: this.timeSec,
    };
    // Headless playtest reads the ending from the title.
    if (this.playtest) {
      document.title = `GOBBLE-RESULT state=${this.state} score=${this.result.score} distance=${Math.floor(this.distance)} corn=${this.cornCollected} lives=${this.lives} time=${this.timeSec.toFixed(1)}`;
      window.__gobble = this.result;
    }
  }

  _collectCorn() {
    const box = this.turkey.box;
    for (const c of this.world.corn) {
      if (c.taken) continue;
      const x = this.world.screenX(c.d, this.distance);
      if (Math.abs(x - this.turkey.x) < 46 && Math.abs(c.y - (this.turkey.y - 90)) < 90) {
        c.taken = true;
        this.cornCollected++;
        this.score += PLAYER.cornScore;
        this.farmer.gap = Math.min(320, this.farmer.gap + 4);
        this.sfx.corn();
      }
    }
  }

  _speedFactor(auto) {
    if (this.turkey.hidden) return 0;
    if (performance.now() < this.stumbleUntil) return 0.35;
    let f = 1;
    if (auto ? auto.fast : this.input.right) f = 1.25;
    if (auto ? auto.slow : this.input.left) f = 0.55;
    return f;
  }

  update(dt) {
    const now = performance.now();
    if (this.input.mutePressed) this.sfx.muted = !this.sfx.muted;

    if (this.state === 'title') {
      this.sfx.unlock();
      // A headless playtest starts itself; a human presses Space or clicks.
      if (this.playtest || this.input.actionPressed) this.startRun();
      return;
    }
    if (this.state === 'escaped' || this.state === 'caught') {
      if (this.input.actionPressed) this.startRun();
      return;
    }
    if (this.state === 'paused') {
      if (this.input.pausePressed || this.input.actionPressed) this.state = 'playing';
      return;
    }

    // Playing.
    if (this.input.pausePressed) {
      this.state = 'paused';
      return;
    }
    const auto = this.playtest ? autopilot(this) : null;
    const wantJump = auto ? auto.jump : this.input.jumpPressed;
    const wantDown = auto ? auto.down : this.input.down;

    // Hiding: only inside a haystack, and only while held down.
    const hay = this.world.haystackAt(this.distance);
    const wasHidden = this.turkey.hidden;
    this.turkey.hidden = Boolean(hay && wantDown && this.turkey.onGround);
    if (this.turkey.hidden && !wasHidden) this.sfx.hide();
    if (wantJump) this.turkey.jump(this.sfx);

    const speedPx = TURKEY.runSpeed * this._speedFactor(auto);
    const prevDistance = this.distance;
    this.distance += (speedPx * dt) / 34;
    this.timeSec += dt;
    this.score += ((this.distance - prevDistance) * PLAYER.metreScore);

    // Stage change.
    const stage = stageAt(this.distance);
    if (stage !== this.stageIndex) {
      this.stageIndex = stage;
      this.score += PLAYER.stageBonus;
      this._showBanner(`${stageName(this.distance)}!`);
      this.sfx.stageUp();
    }

    this.turkey.update(dt, this.input, speedPx > 0);
    this._collectCorn();

    // The farmer throws low, at the turkey's feet on the ground.
    if (this.farmer.maybeThrow(dt, stage)) {
      this.obstacles.throwKnife(this.farmer.x, GROUND_Y, this.turkey.x + 30, GROUND_Y - 15);
      this.sfx.whoosh();
    }
    const stumbled = performance.now() < this.stumbleUntil;
    const caught = this.farmer.update(dt, stage, this.turkey.hidden, stumbled, speedPx, this.sfx);
    if (this.farmer.gap < 90 && this.spottedFlash < now) {
      this.spottedFlash = now + 900;
      this.sfx.spotted();
    }
    this.obstacles.update(dt, this.distance, (d, cam) => this.world.screenX(d, cam));

    const hit = this.obstacles.checkHits(this.turkey.box, this.distance, (d, cam) => this.world.screenX(d, cam), this.turkey.invulnerable);
    if (hit) {
      this.lives -= 1;
      this.turkey.hurt(now);
      this.farmer.gap = Math.max(20, this.farmer.gap - 40);
      this.stumbleUntil = now + 600;
      this.sfx.hit();
      if (this.lives <= 0) {
        this._end(false);
        return;
      }
    }

    if (caught === 'caught') {
      this._end(false);
      return;
    }
    if (this.distance >= ESCAPE_DISTANCE) {
      this.distance = ESCAPE_DISTANCE;
      this._end(true);
    }
  }

  render() {
    const now = performance.now();
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    if (this.state === 'title') {
      drawTitle(ctx, this.best);
      // A big turkey standing in front of the title art.
      ctx.save();
      ctx.translate(195, 645);
      ctx.scale(1.25, 1.25);
      ctx.translate(-340, -600);
      this.turkey.x = 340;
      this.turkey.y = GROUND_Y;
      this.turkey.runPhase = 0.6;
      this.turkey.draw(ctx, now);
      ctx.restore();
      return;
    }

    // Camera zoom for the posed cover / stealth shots.
    ctx.save();
    if (this.zoom !== 1) {
      ctx.translate(this.turkey.x, this.turkey.y - 90);
      ctx.scale(this.zoom, this.zoom);
      ctx.translate(-this.turkey.x, -(this.turkey.y - 90));
    }

    const cam = this.distance;
    const screenX = (d, c) => this.world.screenX(d, c);
    this.world.drawSky(ctx, this.distance, cam);
    this.world.drawHills(ctx, cam);
    this.world.drawBuildings(ctx, this.distance, cam);
    for (const p of this.world.props) this.world.drawProp(ctx, p, cam);
    this.world.drawGround(ctx, this.distance);
    for (const h of this.world.haystacks) {
      // When hidden, the turkey is drawn first and the hay covers it.
      if (this.turkey.hidden && this.world.haystackAt(this.distance) === h) {
        this.turkey.draw(ctx, now);
      }
      this.world.drawHaystack(ctx, h, cam, this.turkey.hidden && this.world.haystackAt(this.distance) === h);
    }
    for (const c of this.world.corn) {
      if (!c.taken) this.world.drawCorn(ctx, c, cam);
    }
    this.obstacles.draw(ctx, this.distance, screenX, now);
    this.farmer.draw(ctx);
    if (!this.turkey.hidden) this.turkey.draw(ctx, now);
    ctx.restore();

    if (this.state === 'playing' || this.state === 'paused') {
      drawHUD(ctx, {
        score: Math.floor(this.score),
        best: this.best,
        distance: this.distance,
        stageName: stageName(this.distance),
        lives: this.lives,
        banner: this.banner,
        bannerUntil: this.bannerUntil,
        hidden: this.turkey.hidden,
        spottedFlash: this.spottedFlash,
      });
    }
    if (this.state === 'paused') drawPaused(ctx);
    if ((this.state === 'escaped' || this.state === 'caught') && this.result) {
      drawEnd(ctx, this.result);
    }
  }

  frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
    this._last = now;
    if (this.shot && !this._shotApplied) {
      // A posed shot: freeze the clock so every render is identical.
      performance.now = () => 1000;
      applyShot(this, this.shot);
      this._shotApplied = true;
      this.render();
      this.input.endFrame();
      return;
    }
    if (!this.shot) this.update(dt);
    this.render();
    this.input.endFrame();
  }
}

const game = new Game();
window.__gobbleGame = game;

function loop(now) {
  game.frame(now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
