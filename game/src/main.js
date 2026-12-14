// Mothlight Cove — boot, input and the frame loop. The rules live in
// world.js, the painting in scenery.js / hud.js / fish-art.js.
import { VIEW } from './config.js';
import {
  buyGear, createWorld, dismissCatch, hookAttempt, newDay, predictedLanding,
  releaseCast, rodTip, startCharge, updateWorld,
} from './world.js';
import { drawDockAndAngler, drawSkyAndShore, drawSurface, drawUnderwater } from './scenery.js';
import {
  drawCatchCard, drawDayEnd, drawHintBar, drawLedger, drawPowerMeter,
  drawSpotLabels, drawTensionMeter, drawTopBar, panel,
} from './hud.js';
import { drawFish } from './fish-art.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width; canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const world = createWorld(Number(params.get('seed')) || 7);
const shotMode = applyShot(world, params.get('shot'));
const audio = createAudio();
const input = { reeling: false, down: false };
window.__world = world;

function press() {
  audio.unlock();
  input.down = true; input.reeling = true;
  if (world.ledgerOpen || world.dayOver) return;
  if (world.phase === 'aim') startCharge(world);
  else if (world.phase === 'wait' || world.phase === 'bite') hookAttempt(world, audio);
  else if (world.phase === 'catch') dismissCatch(world);
}
function release() {
  input.down = false; input.reeling = false;
  if (world.phase === 'charge') releaseCast(world, audio);
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); press(); }
  else if (e.code === 'KeyQ' && world.phase === 'aim') {
    world.baitIndex = (world.baitIndex + 1) % 3;
    world.message = 'Bait changed — different fish, different appetites.';
  } else if (e.code === 'KeyL' || e.code === 'Tab') {
    e.preventDefault();
    if (!world.dayOver) world.ledgerOpen = !world.ledgerOpen;
  } else if (e.code === 'Escape') world.ledgerOpen = false;
  else if (e.code === 'KeyR' && world.dayOver) newDay(world);
  else if (world.ledgerOpen && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    const ids = ['rod', 'line', 'lure', 'creel'];
    buyGear(world, ids[Number(e.code.slice(-1)) - 1], audio);
  } else if (e.code === 'ArrowLeft') world.aimX = Math.max(420, world.aimX - 26);
  else if (e.code === 'ArrowRight') world.aimX = Math.min(1190, world.aimX + 26);
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });

function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * VIEW.width / r.width,
    y: (e.clientY - r.top) * VIEW.height / r.height,
  };
}
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPoint(e);
  if (world.ledgerOpen) {
    const hit = world.buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (hit) { audio.unlock(); buyGear(world, hit.id, audio); }
    return;
  }
  if (p.y > 736 && p.x > 1040) { world.ledgerOpen = true; return; }
  if (p.y > 736 && p.x < 240 && world.phase === 'aim') { world.baitIndex = (world.baitIndex + 1) % 3; return; }
  press();
});
window.addEventListener('pointerup', release);
canvas.addEventListener('pointermove', (e) => { world.aimX = canvasPoint(e).x; });

function drawLineAndBobber() {
  const tip = rodTip(world);
  let end = null;
  if (world.phase === 'cast' && world.castFrom) {
    const u = Math.min(1, world.castFrom.t);
    end = {
      x: world.castFrom.x + (world.castFrom.landing - world.castFrom.x) * u,
      y: world.castFrom.y + (432 - world.castFrom.y) * u - Math.sin(u * Math.PI) * (90 + world.castFrom.power * 90),
    };
  } else if (world.bobber) {
    end = { x: world.bobber.x, y: 432 + world.bobber.dip };
  }
  if (!end) {
    // Idle: the lure dangles from the rod tip, glinting.
    const sway = Math.sin(world.t * 1.8) * 7;
    ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 4, tip.y + 34, tip.x + sway, tip.y + 62); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.ellipse(tip.x + sway, tip.y + 68, 5, 9, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#e07856';
    ctx.beginPath(); ctx.arc(tip.x + sway, tip.y + 60, 4, 0, 7); ctx.fill();
    return;
  }
  const taut = world.phase === 'fight';
  ctx.strokeStyle = taut ? 'rgba(255,240,210,0.95)' : 'rgba(240,248,255,0.85)';
  ctx.lineWidth = taut ? 2.6 : 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = taut ? 6 : 42;
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  ctx.stroke();
  if (world.phase !== 'cast') {
    // Underwater leader down to the hook — and to the fish, when hooked.
    const hookY = world.hooked ? world.hooked.y - 6 : 506;
    const hookX = world.hooked ? world.hooked.x + (world.hooked.dir > 0 ? 34 : -34) : end.x;
    ctx.strokeStyle = 'rgba(230,250,255,0.92)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(end.x, end.y);
    ctx.quadraticCurveTo(end.x, (end.y + hookY) / 2, hookX, hookY); ctx.stroke();
    if (!world.hooked) {
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.ellipse(hookX, hookY + 6, 4, 8, 0.3, 0, 7); ctx.fill();
    }
  }
  // The bobber: red over white, dipping with the bite.
  ctx.save(); ctx.translate(end.x, end.y);
  ctx.fillStyle = '#fdf6e8';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0483e';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-1.6, -24, 3.2, 14);
  ctx.fillStyle = '#e0483e';
  ctx.beginPath(); ctx.arc(0, -25, 4, 0, 7); ctx.fill();
  ctx.restore();
  if (world.phase === 'bite') {
    const pulse = 1 + Math.sin(world.t * 18) * 0.12;
    ctx.save(); ctx.translate(end.x, end.y - 78); ctx.scale(pulse, pulse);
    ctx.fillStyle = '#e0483e';
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '900 38px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 2);
    ctx.restore();
  }
}

function drawCreatures() {
  if (world.visitor && (world.phase === 'wait' || world.phase === 'bite')) {
    const v = world.visitor;
    const dir = world.bobber && v.x < world.bobber.x ? 1 : -1;
    drawFish(ctx, v.species, v.x, v.y + Math.sin(world.t * 3) * 5, v.size, dir, world.t, {});
  }
  if (world.hooked) {
    const h = world.hooked;
    // Struggle bubbles streaming off the hooked fish.
    ctx.strokeStyle = 'rgba(225,248,255,0.8)'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 10; i++) {
      const bx = h.x + Math.sin(i * 2.4 + world.t * 6) * 44;
      const by = h.y - 14 - ((world.t * 70 + i * 23) % 74);
      ctx.beginPath(); ctx.arc(bx, by, 2.5 + (i % 3), 0, 7); ctx.stroke();
    }
    drawFish(ctx, h.species, h.x, h.y, 118 + h.sizeCm * 0.55, h.dir, world.t,
      { thrash: h.thrash > 0.5, tilt: h.dir * -0.16 });
  }
  // Splash droplets.
  ctx.fillStyle = 'rgba(220,245,252,0.9)';
  for (const p of world.splash) {
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
  }
}

function drawAimGuide() {
  if (world.phase !== 'aim' || world.ledgerOpen || world.dayOver) return;
  ctx.strokeStyle = 'rgba(255,217,140,0.85)'; ctx.lineWidth = 2.4;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.ellipse(world.aimX, 436, 26, 8, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  panel(ctx, 408, 96, 464, 52, 14);
  ctx.font = '700 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fdf3d8';
  ctx.fillText('Hold SPACE / mouse — charge, release to cast', 640, 122);
}

function render() {
  drawSkyAndShore(ctx, world);
  drawUnderwater(ctx, world);
  drawSpotLabels(ctx, world);
  drawCreatures();
  drawSurface(ctx, world);
  const tip = rodTip(world);
  drawDockAndAngler(ctx, world, tip);
  drawLineAndBobber();
  drawTopBar(ctx, world);
  drawHintBar(ctx, world);
  drawAimGuide();
  if (world.phase === 'charge') drawPowerMeter(ctx, world, predictedLanding(world));
  if (world.phase === 'fight') drawTensionMeter(ctx, world);
  if (world.phase === 'catch') drawCatchCard(ctx, world);
  if (world.ledgerOpen) drawLedger(ctx, world);
  if (world.dayOver && !world.ledgerOpen) drawDayEnd(ctx, world);
  const status = document.getElementById('status');
  if (status) status.textContent = world.message;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) updateWorld(world, dt, input, audio);
  else world.t += dt;
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
