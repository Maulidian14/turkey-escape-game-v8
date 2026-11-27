// The HUD and the screens: score, distance, lives and the stage name, plus
// the title screen, the pause card and both end screens (ESCAPED and
// CAUGHT). Text is drawn large with a dark backing panel and generous
// spacing, so nothing ever overlaps at contact-sheet size.

import { ESCAPE_DISTANCE, PALETTE, VIEW_H, VIEW_W } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function shadowText(ctx, text, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(text, x + 3, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawHUD(ctx, state) {
  // Score (left), distance + stage (centre), lives (right): three separate
  // panels with wide gaps between them, so no text ever collides.
  panel(ctx, 16, 14, 250, 64);
  shadowText(ctx, `SCORE ${state.score}`, 32, 42, 'bold 26px sans-serif', PALETTE.textLight);
  shadowText(ctx, `BEST ${state.best}`, 32, 66, 'bold 15px sans-serif', PALETTE.corn);

  const stageLabel = `${state.stageName}  ·  ${Math.floor(state.distance)}m / ${ESCAPE_DISTANCE}m`;
  panel(ctx, VIEW_W / 2 - 210, 14, 420, 64);
  shadowText(ctx, stageLabel, VIEW_W / 2, 44, 'bold 24px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, 'ESCAPE THE FARMER — REACH THE FOREST GATE', VIEW_W / 2, 68, 'bold 13px sans-serif', PALETTE.corn, 'center');

  panel(ctx, VIEW_W - 236, 14, 220, 64);
  shadowText(ctx, 'LIVES', VIEW_W - 220, 42, 'bold 20px sans-serif', PALETTE.textLight);
  for (let i = 0; i < 3; i++) {
    const hx = VIEW_W - 150 + i * 34;
    const hy = 52;
    ctx.fillStyle = i < state.lives ? '#e23b3b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 14, hy - 6, hx - 6, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 6, hy - 16, hx + 14, hy - 6, hx, hy + 8);
    ctx.fill();
  }

  // Stage banner: a big centred flash when a new stage begins.
  if (state.bannerUntil > performance.now()) {
    const alpha = Math.min(1, (state.bannerUntil - performance.now()) / 500);
    ctx.save();
    ctx.globalAlpha = alpha;
    panel(ctx, VIEW_W / 2 - 260, 96, 520, 72);
    shadowText(ctx, state.banner, VIEW_W / 2, 142, 'bold 36px sans-serif', PALETTE.corn, 'center');
    ctx.restore();
  }

  // "HIDDEN!" feedback while the turkey is in a haystack.
  if (state.hidden) {
    panel(ctx, VIEW_W / 2 - 130, 186, 260, 52);
    shadowText(ctx, 'HIDDEN IN THE HAY!', VIEW_W / 2, 220, 'bold 24px sans-serif', PALETTE.hay, 'center');
  }
  // "SPOTTED!" flash when the farmer closes in.
  if (state.spottedFlash > performance.now()) {
    panel(ctx, VIEW_W / 2 - 150, 186, 300, 52);
    shadowText(ctx, 'HE SEES YOU — RUN!', VIEW_W / 2, 220, 'bold 24px sans-serif', '#ff5b4d', 'center');
  }
}

export function drawTitle(ctx, best) {
  // Warm dusk gradient behind the title art.
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#f7b267');
  grad.addColorStop(1, '#c65d21');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1050, 120, 56, 0, Math.PI * 2);
  ctx.fill();

  // Title block, centred, with the turkey art drawn big beside it.
  panel(ctx, VIEW_W / 2 - 420, 78, 840, 210);
  shadowText(ctx, 'GOBBLE RUN', VIEW_W / 2, 150, 'bold 84px sans-serif', PALETTE.corn, 'center');
  shadowText(ctx, 'THE GREAT TURKEY ESCAPE', VIEW_W / 2, 200, 'bold 34px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, 'Thanksgiving is coming. The farmer has the carving knife.', VIEW_W / 2, 244, '20px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, 'Run the farmyard, the barn and the kitchen — reach the forest gate!', VIEW_W / 2, 272, '20px sans-serif', PALETTE.textLight, 'center');

  // Controls card.
  panel(ctx, VIEW_W / 2 - 340, 318, 680, 150);
  shadowText(ctx, 'HOW TO ESCAPE', VIEW_W / 2, 350, 'bold 24px sans-serif', PALETTE.corn, 'center');
  shadowText(ctx, '← →  or  A D — run          SPACE / ↑ / W — jump', VIEW_W / 2, 388, '22px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, 'SPACE again mid-air — double jump over the ovens', VIEW_W / 2, 418, '22px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, '↓ / S — hide in a haystack      P — pause      M — mute', VIEW_W / 2, 448, '22px sans-serif', PALETTE.textLight, 'center');

  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink) {
    shadowText(ctx, 'PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 540, 'bold 30px sans-serif', PALETTE.textLight, 'center');
  }
  if (best > 0) {
    shadowText(ctx, `BEST SCORE ${best}`, VIEW_W / 2, 586, 'bold 20px sans-serif', PALETTE.corn, 'center');
  }
  shadowText(ctx, 'Dodge the oven. Dodge the knife. Do not become dinner.', VIEW_W / 2, 660, '18px sans-serif', PALETTE.textLight, 'center');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 260, VIEW_H / 2 - 90, 520, 180);
  shadowText(ctx, 'PAUSED', VIEW_W / 2, VIEW_H / 2 - 20, 'bold 56px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, 'Press P or click to keep running', VIEW_W / 2, VIEW_H / 2 + 30, '22px sans-serif', PALETTE.textLight, 'center');
}

export function drawEnd(ctx, result) {
  // result: { escaped, score, best, distance, corn, timeSec }
  ctx.fillStyle = result.escaped ? 'rgba(20,60,25,0.45)' : 'rgba(40,8,4,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const title = result.escaped ? 'ESCAPED!' : 'CAUGHT FOR DINNER';
  const titleColor = result.escaped ? '#7ee081' : '#ff5b4d';
  panel(ctx, VIEW_W / 2 - 430, 110, 860, 150);
  shadowText(ctx, title, VIEW_W / 2, 190, 'bold 78px sans-serif', titleColor, 'center');
  shadowText(
    ctx,
    result.escaped
      ? 'You reached the forest gate. No Thanksgiving dinner for you!'
      : 'The farmer caught you at the table. Better luck next run!',
    VIEW_W / 2, 234, '22px sans-serif', PALETTE.textLight, 'center',
  );

  panel(ctx, VIEW_W / 2 - 320, 300, 640, 210);
  shadowText(ctx, `SCORE  ${result.score}`, VIEW_W / 2, 356, 'bold 40px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, `BEST  ${result.best}`, VIEW_W / 2, 398, 'bold 24px sans-serif', PALETTE.corn, 'center');
  shadowText(ctx, `Distance  ${Math.floor(result.distance)}m   ·   Corn  ${result.corn}`, VIEW_W / 2, 440, '22px sans-serif', PALETTE.textLight, 'center');
  shadowText(ctx, `Time  ${result.timeSec.toFixed(1)}s`, VIEW_W / 2, 472, '22px sans-serif', PALETTE.textLight, 'center');

  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink) {
    shadowText(ctx, 'PRESS SPACE OR CLICK TO RUN AGAIN', VIEW_W / 2, 580, 'bold 28px sans-serif', PALETTE.textLight, 'center');
  }
}
