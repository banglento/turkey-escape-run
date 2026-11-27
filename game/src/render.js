// Gobble Dash — all the drawing. The turkey, Farmer Bram, the oven, the
// swinging carving knife, fences, hay bales and corn: every sprite is drawn
// from canvas paths, so the game needs no image files at all.
import { GROUND_Y } from './config.js';

export function drawTurkey(ctx, turkey, time) {
  const { x, y } = turkey;
  const squash = 1 - turkey.squash * 0.18;
  const stretch = 1 + turkey.squash * 0.12;
  const blink = turkey.invulnerable && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(stretch, squash);
  if (blink) ctx.globalAlpha = 0.35;

  const legSwing = turkey.onGround ? Math.sin(turkey.runCycle) * 10 : 6;
  const sliding = turkey.sliding;

  // Tail fan: five proud feathers.
  ctx.save();
  ctx.translate(-20, -34);
  ctx.rotate(sliding ? -0.9 : -0.35);
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2e' : '#a9713a';
    ctx.beginPath();
    ctx.ellipse(0, -22, 7, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b04b';
    ctx.beginPath();
    ctx.ellipse(0, -36, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs.
  ctx.strokeStyle = '#e07830';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -16); ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -16); ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(0, -30, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9713a';
  ctx.beginPath();
  ctx.ellipse(2, -26, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6e4423';
  ctx.beginPath();
  ctx.ellipse(-4, -30, 13, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();

  if (sliding) {
    // Low slide: body tipped forward, head down.
    ctx.rotate(0.5);
  }
  // Neck and head.
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(20, -52, 7, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc3';
  ctx.beginPath();
  ctx.arc(24, -62, 10, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e07830';
  ctx.beginPath();
  ctx.moveTo(32, -64); ctx.lineTo(44, -60); ctx.lineTo(32, -57);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(30, -54, 3.5, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(26, -65, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Snood.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, -70); ctx.quadraticCurveTo(30, -76, 26, -78);
  ctx.stroke();

  ctx.restore();
}

export function drawFarmer(ctx, farmer, turkeyX) {
  const x = farmer.turkeyX - farmer.gap;
  const y = GROUND_Y;
  const legSwing = Math.sin(farmer.runCycle) * 11;
  const lungeLean = farmer.lunge * 0.25;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lungeLean);

  // Legs, mid-stride.
  ctx.strokeStyle = '#3b2f2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, -34); ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -34); ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();

  // Overalls.
  ctx.fillStyle = '#3f5e8c';
  ctx.fillRect(-14, -72, 28, 40);
  ctx.fillStyle = '#33507a';
  ctx.fillRect(-14, -72, 28, 12);
  // Shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-15, -88, 30, 20);
  // Arms reaching for the turkey.
  const reach = farmer.reaching ? 14 : 6;
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -82); ctx.lineTo(26 + reach, -72);
  ctx.moveTo(10, -82); ctx.lineTo(24 + reach, -60);
  ctx.stroke();
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(28 + reach, -72, 5, 0, Math.PI * 2);
  ctx.arc(26 + reach, -60, 5, 0, Math.PI * 2);
  ctx.fill();

  // Head, moustache and straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(2, -100, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2f2f';
  ctx.beginPath();
  ctx.ellipse(4, -94, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(8, -103, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath();
  ctx.ellipse(2, -112, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.ellipse(2, -116, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFence(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(0, -o.h, 6, o.h);
  ctx.fillRect(o.w - 6, -o.h, 6, o.h);
  ctx.fillStyle = '#9c6b30';
  ctx.fillRect(-4, -o.h + 8, o.w + 8, 8);
  ctx.fillRect(-4, -o.h + 34, o.w + 8, 8);
  ctx.fillStyle = '#b98a4a';
  ctx.fillRect(-4, -o.h + 8, o.w + 8, 3);
  ctx.restore();
}

export function drawHayBale(ctx, o) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y - o.h / 2);
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath();
  ctx.arc(0, 0, o.w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, o.w / 2 - 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, o.w / 2 - 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a) * (o.w / 2 - 3), Math.sin(a) * (o.w / 2 - 3));
    ctx.stroke();
  }
  ctx.restore();
}

export function drawKnife(ctx, o, time) {
  const swing = Math.sin(o.phase) * 0.55;
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y - o.h);
  // Rope from the barn beam.
  ctx.strokeStyle = '#6b4226';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -6); ctx.lineTo(0, 10);
  ctx.stroke();
  ctx.rotate(swing);
  // Handle.
  ctx.fillStyle = '#3b2f2f';
  ctx.fillRect(-4, 8, 8, 26);
  // Blade, glinting.
  ctx.fillStyle = '#d1d5db';
  ctx.beginPath();
  ctx.moveTo(-9, 34); ctx.lineTo(9, 34); ctx.lineTo(0, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f9fafb';
  ctx.beginPath();
  ctx.moveTo(-4, 38); ctx.lineTo(2, 38); ctx.lineTo(-1, 96);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x, o.y);
  // Body.
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(0, -o.h, o.w, o.h);
  ctx.fillStyle = '#374151';
  ctx.fillRect(0, -o.h, o.w, 10);
  // Door window with the roast glowing inside.
  ctx.fillStyle = '#111827';
  ctx.fillRect(12, -o.h + 22, o.w - 24, 44);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(o.w / 2, -o.h + 44, 12 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
  ctx.fill();
  // Knobs.
  ctx.fillStyle = '#d1d5db';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(20 + i * 28, -o.h + 76, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flame burst licking out of the door.
  if (o.flame > 0) {
    const f = o.flame;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(8, -o.h + 18);
    ctx.quadraticCurveTo(o.w * 0.3, -o.h - 34 * f, o.w * 0.5, -o.h + 14);
    ctx.quadraticCurveTo(o.w * 0.7, -o.h - 40 * f, o.w - 8, -o.h + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(22, -o.h + 18);
    ctx.quadraticCurveTo(o.w * 0.45, -o.h - 20 * f, o.w - 22, -o.h + 18);
    ctx.closePath();
    ctx.fill();
  }
  // Chimney with a lazy puff.
  ctx.fillStyle = '#374151';
  ctx.fillRect(o.w - 26, -o.h - 22, 16, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(o.w - 18 + Math.sin(time * 2) * 4, -o.h - 30 - (time * 8 % 14), 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCorn(ctx, p) {
  const y = p.y + (p.bob || 0);
  ctx.save();
  ctx.translate(p.x, y);
  ctx.rotate(Math.sin(p.phase) * 0.15);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eab308';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 5, 0, 2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.moveTo(-9, 8); ctx.quadraticCurveTo(-14, 18, -6, 16);
  ctx.lineTo(-2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, 8); ctx.quadraticCurveTo(14, 18, 6, 16);
  ctx.lineTo(2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeatherPickup(ctx, p) {
  const y = p.y + (p.bob || 0);
  ctx.save();
  ctx.translate(p.x, y);
  ctx.rotate(Math.sin(p.phase) * 0.3);
  ctx.fillStyle = 'rgba(232, 176, 75, 0.35)';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4c542';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 15, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(0, -4, 3, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 12); ctx.lineTo(0, 20);
  ctx.stroke();
  ctx.restore();
}
