// Painting Mothlight Cove: dusk sky, layered hills, the dock and its
// angler, and the lit underwater world the line drops into.
import { VIEW } from './config.js';
import { drawFish } from './fish-art.js';

const W = VIEW.width, H = VIEW.height, WL = VIEW.waterline;

function duskAmount(world) {
  return Math.max(0, Math.min(1, (world.minutes - 1060) / 200));
}

export function drawSkyAndShore(ctx, world) {
  const d = duskAmount(world);
  const sky = ctx.createLinearGradient(0, 0, 0, WL);
  sky.addColorStop(0, d > 0.6 ? '#1d2347' : '#3a3f73');
  sky.addColorStop(0.45, '#7a4a7e');
  sky.addColorStop(0.78, '#e07856');
  sky.addColorStop(1, '#f7b267');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WL);

  // Early stars and a low moon.
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % 210;
    ctx.globalAlpha = 0.25 + d * 0.7 * (0.5 + 0.5 * Math.sin(world.t * 2 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  const moon = ctx.createRadialGradient(1085, 92, 6, 1085, 92, 90);
  moon.addColorStop(0, 'rgba(255,240,200,0.9)'); moon.addColorStop(0.32, 'rgba(255,240,200,0.28)');
  moon.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = moon; ctx.fillRect(975, 0, 220, 200);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath(); ctx.arc(1085, 92, 27, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(220,200,160,0.7)';
  for (const [x, y, r] of [[1074, 84, 5], [1094, 100, 4], [1088, 78, 3]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // The sun, sinking behind the far hill.
  const sunY = 392 + d * 46;
  const sun = ctx.createRadialGradient(760, sunY, 8, 760, sunY, 190);
  sun.addColorStop(0, 'rgba(255,214,140,0.95)'); sun.addColorStop(0.25, 'rgba(255,160,90,0.4)');
  sun.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = sun; ctx.fillRect(540, sunY - 200, 440, 260);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(760, sunY, 34, 0, 7); ctx.fill();

  // Drifting clouds, lit from underneath.
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 263 + world.t * (4 + i)) % 1450) - 90;
    const cy = 56 + (i * 47) % 190, s = 0.7 + (i % 3) * 0.35;
    ctx.fillStyle = 'rgba(96,66,116,0.8)';
    for (const [ox, oy, r] of [[0, 0, 30], [34, 8, 22], [-36, 9, 20], [10, -15, 22], [-14, -11, 17]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox * s, cy + oy * s, r * s * 1.25, r * s * 0.72, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(247,160,110,0.45)';
    for (const [ox, oy, r] of [[-20, 14, 20], [16, 16, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox * s, cy + oy * s, r * s * 1.2, r * s * 0.4, 0, 0, 7); ctx.fill();
    }
  }

  // Three hill layers, each darker and nearer.
  const hills = [
    { base: 400, amp: 120, color: '#5b4a7d', seed: 3 },
    { base: 424, amp: 92, color: '#42365f', seed: 11 },
    { base: 440, amp: 58, color: '#2c2748', seed: 23 },
  ];
  for (const hill of hills) {
    ctx.fillStyle = hill.color;
    ctx.beginPath(); ctx.moveTo(0, WL + 4);
    for (let x = 0; x <= W; x += 32) {
      const y = hill.base - Math.abs(Math.sin(x * 0.004 + hill.seed)) * hill.amp
        - Math.sin(x * 0.013 + hill.seed * 2) * 16;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, WL + 4); ctx.closePath(); ctx.fill();
  }
  // Pine silhouettes along the near shore.
  ctx.fillStyle = '#1e1c38';
  for (let i = 0; i < 34; i++) {
    const x = 330 + i * 29 + ((i * 37) % 13);
    const hgt = 44 + ((i * 53) % 46);
    const base = 438 - Math.abs(Math.sin(x * 0.004 + 23)) * 40;
    drawPine(ctx, x, base, hgt);
  }
  drawCabin(ctx, world);
}

function drawPine(ctx, x, base, hgt) {
  ctx.fillRect(x - 2, base - hgt * 0.24, 4, hgt * 0.24);
  for (let i = 0; i < 3; i++) {
    const w = hgt * (0.42 - i * 0.1), y = base - hgt * (0.2 + i * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - hgt * 0.38); ctx.lineTo(x + w / 2, y);
    ctx.closePath(); ctx.fill();
  }
}

function drawCabin(ctx, world) {
  // The keeper's cabin on the left shore, windows warm.
  ctx.fillStyle = '#241f3d';
  ctx.beginPath();
  ctx.moveTo(18, 432); ctx.lineTo(18, 330); ctx.quadraticCurveTo(130, 292, 268, 336);
  ctx.lineTo(300, 432); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2c4a'; ctx.fillRect(58, 342, 150, 90);
  ctx.fillStyle = '#241a33';
  ctx.beginPath(); ctx.moveTo(44, 346); ctx.lineTo(133, 292); ctx.lineTo(222, 346); ctx.closePath(); ctx.fill();
  ctx.fillRect(176, 298, 18, 40);
  // Smoke curls.
  ctx.strokeStyle = 'rgba(230,220,235,0.4)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 16; i++) {
    const y = 296 - i * 6, x = 185 + Math.sin(i * 0.7 + world.t * 1.4) * (3 + i * 0.8);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (const wx of [78, 140]) {
    const glow = ctx.createRadialGradient(wx + 16, 382, 2, wx + 16, 382, 46);
    glow.addColorStop(0, 'rgba(255,196,96,0.75)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow; ctx.fillRect(wx - 32, 334, 96, 96);
    ctx.fillStyle = '#ffc95e'; ctx.fillRect(wx, 366, 32, 34);
    ctx.strokeStyle = '#241a33'; ctx.lineWidth = 3;
    ctx.strokeRect(wx, 366, 32, 34);
    ctx.beginPath(); ctx.moveTo(wx + 16, 366); ctx.lineTo(wx + 16, 400); ctx.stroke();
  }
  ctx.fillStyle = '#2c2038'; ctx.fillRect(112, 392, 26, 40);
}

export function drawUnderwater(ctx, world) {
  const water = ctx.createLinearGradient(0, WL, 0, H);
  water.addColorStop(0, '#2e7d9b');
  water.addColorStop(0.35, '#1d5a7d');
  water.addColorStop(0.75, '#123c5c');
  water.addColorStop(1, '#0b2a45');
  ctx.fillStyle = water; ctx.fillRect(0, WL, W, H - WL);

  // Slanted light shafts from the surface.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = 470 + i * 135 + Math.sin(world.t * 0.4 + i) * 16;
    const g = ctx.createLinearGradient(x, WL, x + 130, H);
    g.addColorStop(0, 'rgba(255,190,120,0.16)'); g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, WL); ctx.lineTo(x + 52, WL); ctx.lineTo(x + 190, H); ctx.lineTo(x + 90, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Sunken logs on the right, the rarities' address.
  ctx.fillStyle = '#4a3826';
  for (const [x, y, len, ang] of [[985, 716, 210, 0.06], [1045, 752, 250, -0.04], [960, 668, 130, 0.32]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.roundRect(-len / 2, -17, len, 34, 16); ctx.fill();
    ctx.fillStyle = '#6b5136';
    ctx.beginPath(); ctx.ellipse(len / 2 - 4, 0, 10, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(40,26,14,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-len / 2 + 14, -9 + i * 6); ctx.lineTo(len / 2 - 22, -9 + i * 6); ctx.stroke();
    }
    ctx.fillStyle = '#4a3826';
    ctx.restore();
  }
  // Lakebed, rocks and weed.
  ctx.fillStyle = '#0e334e';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 772 - Math.sin(x * 0.008 + 2) * 14);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 16; i++) {
    const x = 360 + ((i * 211) % 880), y = 764 - ((i * 37) % 18);
    ctx.fillStyle = i % 2 ? '#17506e' : '#1d5f7d';
    ctx.beginPath(); ctx.ellipse(x, y, 22 + (i % 4) * 9, 11 + (i % 3) * 4, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(64,170,130,0.8)'; ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 400 + ((i * 149) % 840), tall = 42 + ((i * 61) % 70);
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 786);
    ctx.quadraticCurveTo(x + Math.sin(world.t * 1.3 + i) * 12, 786 - tall * 0.6,
      x + Math.sin(world.t * 1.3 + i + 1) * 18, 786 - tall);
    ctx.stroke();
  }
  // Reeds breaking the surface in the shallows.
  ctx.strokeStyle = '#2e6e4e'; ctx.lineWidth = 5;
  for (let i = 0; i < 15; i++) {
    const x = 428 + i * 14 + ((i * 29) % 8), tall = 66 + ((i * 43) % 54);
    ctx.beginPath(); ctx.moveTo(x, 640);
    ctx.quadraticCurveTo(x + Math.sin(world.t + i) * 6, WL + 30, x + Math.sin(world.t * 0.9 + i) * 13, WL - tall + 60);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#6b4a2a';
      ctx.beginPath(); ctx.ellipse(x + Math.sin(world.t * 0.9 + i) * 13, WL - tall + 52, 5, 15, 0.12, 0, 7); ctx.fill();
    }
  }
  // Ambient fish going about their evening.
  for (const f of world.ambient) {
    ctx.globalAlpha = 0.82;
    drawFish(ctx, f.species, f.x, f.y + Math.sin(world.t * 1.6 + f.phase) * 7,
      f.size, f.dir, world.t, { phase: f.phase });
  }
  ctx.globalAlpha = 1;
  // Rising bubbles.
  ctx.strokeStyle = 'rgba(210,240,250,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i++) {
    const x = 420 + ((i * 173) % 820);
    const y = H - ((world.t * (14 + i % 5 * 5) + i * 67) % 330);
    ctx.beginPath(); ctx.arc(x + Math.sin(world.t * 2 + i) * 4, y, 2 + (i % 3), 0, 7); ctx.stroke();
  }
}

export function drawSurface(ctx, world) {
  // Sunset glitter path and moving wavelets on the waterline.
  const glitter = ctx.createLinearGradient(640, 0, 900, 0);
  glitter.addColorStop(0, 'rgba(255,170,90,0)');
  glitter.addColorStop(0.5, 'rgba(255,170,90,0.4)');
  glitter.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = glitter; ctx.fillRect(600, WL, 340, 60);
  ctx.strokeStyle = 'rgba(255,220,170,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = 340 + ((i * 197 + world.t * 22) % 920);
    const y = WL + 4 + ((i * 41) % 46);
    const len = 12 + ((i * 29) % 30) * (1 - (y - WL) / 70);
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(world.t * 1.7 + i * 1.3));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(190,235,245,0.85)';
  ctx.fillRect(0, WL - 2, W, 3);
  // Ripple rings where things have touched the water.
  for (const r of world.rings) {
    ctx.strokeStyle = `rgba(220,245,250,${Math.max(0, r.a)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.19, 0, 0, 7); ctx.stroke();
  }
}

export function drawDockAndAngler(ctx, world, tip) {
  // Posts going down into the water.
  ctx.fillStyle = '#33241c';
  for (const x of [66, 168, 272, 352]) ctx.fillRect(x, 428, 15, 150);
  // Deck planks with warm lantern light pooling on them.
  const deck = ctx.createLinearGradient(0, 414, 0, 448);
  deck.addColorStop(0, '#8a5f3d'); deck.addColorStop(1, '#5c3d26');
  ctx.fillStyle = deck; ctx.fillRect(0, 414, 392, 30);
  ctx.strokeStyle = 'rgba(40,24,12,0.6)'; ctx.lineWidth = 2;
  for (let x = 18; x < 392; x += 36) { ctx.beginPath(); ctx.moveTo(x, 414); ctx.lineTo(x - 5, 444); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,190,100,0.16)';
  ctx.beginPath(); ctx.ellipse(250, 428, 150, 15, 0, 0, 7); ctx.fill();
  // Creel, bucket and a second resting rod.
  ctx.fillStyle = '#a8763e';
  ctx.beginPath(); ctx.roundRect(128, 378, 56, 38, 7); ctx.fill();
  ctx.strokeStyle = '#7a5426'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(130, 386 + i * 8); ctx.lineTo(182, 386 + i * 8); ctx.stroke(); }
  ctx.fillStyle = '#4a6e8a';
  ctx.beginPath(); ctx.moveTo(196, 388); ctx.lineTo(232, 388); ctx.lineTo(226, 416); ctx.lineTo(202, 416); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd4e8'; ctx.beginPath(); ctx.ellipse(214, 389, 18, 4, 0, 0, 7); ctx.fill();

  // String lights sagging along the dock posts.
  const posts = [[58, 322], [180, 306], [308, 316], [384, 330]];
  ctx.strokeStyle = 'rgba(30,22,40,0.85)'; ctx.lineWidth = 2.4;
  for (const [x, y] of posts) { ctx.fillStyle = '#3a2a20'; ctx.fillRect(x - 4, y, 8, 416 - y); }
  for (let s = 0; s < posts.length - 1; s++) {
    const [x0, y0] = posts[s], [x1, y1] = posts[s + 1];
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 34, x1, y1); ctx.stroke();
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      const x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * (Math.max(y0, y1) + 34) + u * u * y1;
      const glow = ctx.createRadialGradient(x, y + 8, 1, x, y + 8, 22);
      glow.addColorStop(0, 'rgba(255,205,110,0.9)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = glow; ctx.fillRect(x - 22, y - 14, 44, 44);
      ctx.fillStyle = ['#ffd98c', '#ffb3a0', '#a8e0c8'][(s + i) % 3];
      ctx.beginPath(); ctx.arc(x, y + 8, 5, 0, 7); ctx.fill();
    }
  }

  drawAngler(ctx, world, tip);
  // Fireflies over the shore.
  for (const f of world.fireflies) {
    const a = 0.25 + 0.75 * Math.max(0, Math.sin(world.t * 1.8 + f.phase));
    ctx.fillStyle = `rgba(255,232,150,${a})`;
    ctx.beginPath();
    ctx.arc(f.x + Math.sin(world.t * 0.5 + f.phase) * f.drift,
      f.y + Math.cos(world.t * 0.7 + f.phase) * 9, 2.6, 0, 7);
    ctx.fill();
  }
}

function drawAngler(ctx, world, tip) {
  const x = 262, feet = 416;
  const lean = world.phase === 'fight' ? -7 : world.charging ? world.power * 7 : Math.sin(world.t * 1.1) * 1.6;
  ctx.save();
  ctx.translate(x, feet);
  ctx.fillStyle = 'rgba(20,14,30,0.35)';
  ctx.beginPath(); ctx.ellipse(4, 3, 44, 7, 0, 0, 7); ctx.fill();
  // Boots and trousers.
  ctx.fillStyle = '#2e3a52';
  ctx.beginPath(); ctx.roundRect(-17, -58, 14, 56, 6); ctx.fill();
  ctx.beginPath(); ctx.roundRect(4, -58, 14, 56, 6); ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.roundRect(-20, -8, 20, 9, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(2, -8, 20, 9, 4); ctx.fill();
  // Coat, leaning into the cast.
  ctx.save(); ctx.rotate(lean * Math.PI / 180); ctx.translate(0, -56);
  const coat = ctx.createLinearGradient(0, -74, 0, 6);
  coat.addColorStop(0, '#c95f3d'); coat.addColorStop(1, '#9c4226');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-21, 6); ctx.quadraticCurveTo(-25, -52, -11, -72);
  ctx.lineTo(15, -72); ctx.quadraticCurveTo(27, -44, 22, 6);
  ctx.quadraticCurveTo(0, 13, -21, 6); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(-21, -16, 43, 6);
  // Scarf.
  ctx.fillStyle = '#3e8e7e';
  ctx.beginPath(); ctx.roundRect(-13, -80, 30, 12, 6); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-16, -72, 10, 30 + Math.sin(world.t * 2.2) * 3, 5); ctx.fill();
  // Head, hair bun and a wide hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(3, -92, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a2c1c';
  ctx.beginPath(); ctx.arc(-9, -102, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(3, -104, 27, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-11, -122, 28, 20, 8); ctx.fill();
  ctx.fillStyle = '#e07856'; ctx.fillRect(-11, -108, 28, 6);
  ctx.fillStyle = '#2c1c12';
  ctx.beginPath(); ctx.arc(12, -91, 2.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b3714a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(11, -84, 5, 0.3, 1.7); ctx.stroke();
  ctx.restore();
  // Arms reaching to the rod handle.
  const hand = { x: 46, y: -96 };
  ctx.strokeStyle = '#c95f3d'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10 + lean, -118); ctx.quadraticCurveTo(34, -104, hand.x, hand.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 + lean, -108); ctx.quadraticCurveTo(26, -92, hand.x - 13, hand.y + 9); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(hand.x, hand.y, 7, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(hand.x - 13, hand.y + 9, 7, 0, 7); ctx.fill();
  ctx.restore();

  // The rod itself, bending toward the tip the line leaves from.
  const handle = { x: x + 30, y: feet - 88 };
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(handle.x - 16, handle.y + 12); ctx.lineTo(handle.x + 8, handle.y - 6); ctx.stroke();
  ctx.strokeStyle = world.gearOwned.rod ? '#c98d4e' : '#9a743f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(handle.x, handle.y);
  ctx.quadraticCurveTo((handle.x + tip.x) / 2 + 12, (handle.y + tip.y) / 2 - 34, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a24e';
  ctx.beginPath(); ctx.arc(handle.x + 4, handle.y + 8, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a6e2e';
  ctx.beginPath(); ctx.arc(handle.x + 4, handle.y + 8, 4, 0, 7); ctx.fill();
}
