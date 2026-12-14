// Everything the player reads: the top bar, spot labels, the tension
// meter, the catch card, and the journal-and-shop ledger.
import { BAITS, DAY, GEAR, SPECIES, SPOTS, clockLabel } from './config.js';
import { drawFish } from './fish-art.js';

export function panel(ctx, x, y, w, h, r = 18) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(24,26,48,0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}

function text(ctx, s, x, y, size, color = '#fdf3d8', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(16,14,34,0.65)';
  ctx.fillText(s, x + 2, y + 2);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function drawTopBar(ctx, world) {
  panel(ctx, 18, 16, 470, 64, 16);
  text(ctx, 'Mothlight Cove', 38, 40, 27, '#ffd98c');
  text(ctx, 'one dusk · twelve fish', 38, 64, 15, '#c9c3e8', 'left', 600);
  panel(ctx, 796, 16, 466, 64, 16);
  text(ctx, `🕗 ${clockLabel(world.minutes)}`, 820, 40, 24);
  text(ctx, `🎣 ${world.catches} caught`, 945, 40, 24);
  text(ctx, `🪙 ${world.coins}`, 1128, 40, 24, '#ffd98c');
  const frac = Math.min(1, world.earned / DAY.goalCoins);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(820, 60, 418, 9, 5); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.roundRect(820, 60, 418 * frac, 9, 5); ctx.fill();
  ctx.font = '600 13px "Trebuchet MS", sans-serif'; ctx.textAlign = 'right';
  ctx.fillStyle = '#e8e2f5'; ctx.fillText(`goal ${world.earned}/${DAY.goalCoins}`, 1238, 64);
}

export function drawSpotLabels(ctx, world) {
  for (const spot of SPOTS) {
    const cx = (spot.x0 + spot.x1) / 2;
    const active = world.spot?.id === spot.id && world.bobber;
    ctx.fillStyle = active ? 'rgba(255,205,110,0.30)' : 'rgba(160,225,245,0.13)';
    ctx.beginPath(); ctx.roundRect(spot.x0, 446, spot.x1 - spot.x0, 330, 16); ctx.fill();
    ctx.strokeStyle = active ? 'rgba(255,205,110,0.8)' : 'rgba(190,235,250,0.35)';
    ctx.setLineDash([7, 7]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(spot.x0, 446, spot.x1 - spot.x0, 330, 16); ctx.stroke();
    ctx.setLineDash([]);
    panel(ctx, cx - 92, 452, 184, 44, 12);
    text(ctx, spot.name, cx, 468, 18, spot.color, 'center');
    text(ctx, spot.hint, cx, 487, 13, '#d8d2f0', 'center', 600);
  }
}

export function drawHintBar(ctx, world) {
  panel(ctx, 240, 742, 800, 46, 14);
  text(ctx, world.message, 640, 765, 19, '#fdf3d8', 'center', 600);
  const bait = BAITS[world.baitIndex];
  panel(ctx, 18, 742, 206, 46, 14);
  text(ctx, `🪱 ${bait.name}  [Q]`, 121, 765, 16, '#c9f0d8', 'center');
  panel(ctx, 1056, 742, 206, 46, 14);
  text(ctx, '📖 Journal & shop [L]', 1159, 765, 16, '#ffd9a0', 'center');
}

export function drawPowerMeter(ctx, world, landing) {
  panel(ctx, 470, 96, 340, 58, 14);
  text(ctx, 'CAST POWER', 640, 114, 15, '#c9c3e8', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(492, 128, 296, 14, 7); ctx.fill();
  const grad = ctx.createLinearGradient(492, 0, 788, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.65, '#f2c14e'); grad.addColorStop(1, '#e07856');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(492, 128, 296 * world.power, 14, 7); ctx.fill();
  // Dotted arc to where the bobber will land.
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  for (let i = 1; i < 16; i++) {
    const u = i / 16;
    const x = 360 + (landing - 360) * u;
    const y = 300 + (432 - 300) * u - Math.sin(u * Math.PI) * (90 + world.power * 90);
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#ffd98c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(landing, 436, 22, 7, 0, 0, 7); ctx.stroke();
}

export function drawTensionMeter(ctx, world) {
  const h = world.hooked;
  if (!h) return;
  const x = 390, y = 100, w = 500;
  panel(ctx, x - 18, y - 16, w + 36, 112, 16);
  text(ctx, `🎣 ${h.species.name} on the line!`, x + w / 2, y + 6, 22, '#ffd98c', 'center');
  const [lo, hi] = world.gearOwned.line ? [26, 82] : [34, 74];
  ctx.fillStyle = '#5c2e3a';
  ctx.beginPath(); ctx.roundRect(x, y + 24, w, 20, 10); ctx.fill();
  ctx.fillStyle = '#3e8e5a';
  ctx.fillRect(x + w * lo / 100, y + 24, w * (hi - lo) / 100, 20);
  ctx.fillStyle = '#e8b36a';
  ctx.fillRect(x + w * 0.92, y + 24, w * 0.08, 20);
  text(ctx, 'slack', x + 34, y + 34, 13, '#f0c8c8', 'center');
  text(ctx, 'KEEP IN THE GREEN', x + w / 2, y + 34, 14, '#eaffea', 'center');
  text(ctx, 'SNAP!', x + w - 34, y + 34, 13, '#5c2e1a', 'center');
  const nx = x + w * h.tension / 100;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(nx, y + 20); ctx.lineTo(nx - 8, y + 10); ctx.lineTo(nx + 8, y + 10); ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y + 22, 5, 24);
  text(ctx, 'fish stamina', x, y + 62, 14, '#c9c3e8');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x + 108, y + 55, w - 108, 13, 7); ctx.fill();
  ctx.fillStyle = h.surging > 0 ? '#e07856' : '#6fc3e7';
  ctx.beginPath(); ctx.roundRect(x + 108, y + 55, (w - 108) * Math.max(0, h.stamina) / 100, 13, 7); ctx.fill();
  if (h.surging > 0) text(ctx, '⚠ IT SURGES — ease off!', x + w / 2, y + 82, 17, '#ffb3a0', 'center');
  else text(ctx, 'hold SPACE / mouse to reel · release to ease', x + w / 2, y + 82, 15, '#d8d2f0', 'center', 600);
}

export function drawCatchCard(ctx, world) {
  const c = world.lastCatch;
  if (!c) return;
  ctx.fillStyle = 'rgba(14,12,34,0.45)'; ctx.fillRect(0, 0, 1280, 800);
  const pop = Math.min(1, world.phaseT * 3.2);
  const scale = 0.82 + 0.18 * (1 - (1 - pop) ** 3);
  ctx.save(); ctx.translate(640, 400); ctx.scale(scale, scale); ctx.translate(-640, -400);
  panel(ctx, 370, 168, 540, 464, 26);
  const rarityColor = { common: '#a8c8a8', uncommon: '#6fc3e7', rare: '#c9a2e8', legendary: '#f2c14e' }[c.species.rarity];
  text(ctx, c.species.rarity === 'legendary' ? '✦ LEGENDARY CATCH! ✦' : '✦ CATCH LANDED ✦',
    640, 208, 24, rarityColor, 'center');
  // A little pool for the fish to shine in.
  const pool = ctx.createRadialGradient(640, 330, 20, 640, 330, 230);
  pool.addColorStop(0, 'rgba(90,180,210,0.55)'); pool.addColorStop(1, 'rgba(30,80,120,0.12)');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(640, 332, 232, 104, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(190,235,250,0.5)'; ctx.lineWidth = 2;
  for (const r of [70, 130, 190]) {
    ctx.beginPath(); ctx.ellipse(640, 332, r, r * 0.42, 0, 0, 7); ctx.stroke();
  }
  drawFish(ctx, c.species, 640, 326, 300, 1, world.t, { thrash: false });
  text(ctx, c.species.name, 640, 462, 40, '#fff3d0', 'center');
  text(ctx, c.species.blurb, 640, 494, 17, '#c9c3e8', 'center', 600);
  text(ctx, `📏 ${c.sizeCm} cm    ⚖ ${c.weightKg} kg    🪙 +${c.coins} coins`, 640, 532, 23, '#ffd98c', 'center');
  panel(ctx, 480, 556, 320, 44, 12);
  text(ctx, `✓ Catch #${c.count} counted in the journal`, 640, 578, 18, '#a8e8b8', 'center');
  ctx.restore();
}

export function drawLedger(ctx, world) {
  ctx.fillStyle = 'rgba(14,12,34,0.62)'; ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 70, 66, 1140, 668, 26);
  text(ctx, '📖 The Evening Journal', 110, 108, 32, '#ffd98c');
  const found = Object.keys(world.journal).length;
  text(ctx, `${found} of 12 species found`, 110, 140, 17, '#c9c3e8', 'left', 600);
  // Species grid: painted once caught, a silhouette until then.
  SPECIES.forEach((s, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 104 + col * 196, y = 166 + row * 128;
    const entry = world.journal[s.id];
    ctx.fillStyle = entry ? 'rgba(70,110,150,0.4)' : 'rgba(40,42,72,0.55)';
    ctx.beginPath(); ctx.roundRect(x, y, 184, 116, 14); ctx.fill();
    ctx.strokeStyle = entry ? 'rgba(255,205,130,0.6)' : 'rgba(160,160,200,0.3)';
    ctx.lineWidth = 1.6; ctx.stroke();
    drawFish(ctx, s, x + 92, y + 44, 118, 1, world.t + i, { silhouette: !entry, phase: i });
    text(ctx, entry ? s.name : '???', x + 92, y + 84, 16, entry ? '#fdf3d8' : '#8a90b8', 'center');
    text(ctx, entry ? `×${entry.count} · best ${entry.bestCm} cm` : s.rarity,
      x + 92, y + 104, 13, '#b8c8e0', 'center', 600);
  });
  // Right column: what the day was worth, then the shop.
  const rx = 716;
  text(ctx, '🌇 What the day was worth', rx, 108, 26, '#ffd98c');
  const rows = [
    ['Fish caught', `${world.catches}`],
    ['Coins earned today', `${world.earned} / ${DAY.goalCoins} goal`],
    ['Coins in purse', `${world.coins}`],
    ['Best catch', world.best ? `${world.best.name} · ${world.best.sizeCm} cm · ${world.best.coins}🪙` : '—'],
    ['Species in journal', `${found} / 12`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, rx, 146 + i * 30, 17, '#c9c3e8', 'left', 600);
    text(ctx, v, 1170, 146 + i * 30, 17, '#fdf3d8', 'right');
  });
  text(ctx, '🛒 Dockside shop — click or press 1–4', rx, 316, 22, '#ffd98c');
  world.buttons = [];
  GEAR.forEach((g, i) => {
    const y = 340 + i * 88;
    const owned = world.gearOwned[g.id];
    const afford = world.coins >= g.price;
    ctx.fillStyle = owned ? 'rgba(62,120,80,0.45)' : afford ? 'rgba(90,70,40,0.5)' : 'rgba(44,44,70,0.55)';
    ctx.beginPath(); ctx.roundRect(rx, y, 454, 76, 14); ctx.fill();
    ctx.strokeStyle = owned ? '#7fd08a' : afford ? '#f2c14e' : 'rgba(150,150,190,0.4)';
    ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${i + 1}. ${g.name}`, rx + 18, y + 24, 20, '#fdf3d8');
    text(ctx, g.note, rx + 18, y + 52, 15, '#c9c3e8', 'left', 600);
    text(ctx, owned ? '✓ OWNED' : `🪙 ${g.price}`, rx + 436, y + 38, 21,
      owned ? '#a8e8b8' : afford ? '#ffd98c' : '#8a90b8', 'right');
    world.buttons.push({ id: g.id, x: rx, y, w: 454, h: 76 });
  });
  text(ctx, 'L / Esc — back to the water', 640, 706, 16, '#c9c3e8', 'center', 600);
}

export function drawDayEnd(ctx, world) {
  ctx.fillStyle = 'rgba(12,10,32,0.66)'; ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 340, 196, 600, 408, 26);
  text(ctx, '🌙 Dark over Mothlight Cove', 640, 252, 34, '#ffd98c', 'center');
  const won = world.earned >= DAY.goalCoins;
  text(ctx, won ? 'The creel is heavy and the lanterns are lit. A fine day.'
    : 'The fish keep their secrets tonight — tomorrow, then.',
    640, 296, 18, '#e8e2f5', 'center', 600);
  const rows = [
    ['Fish caught', `${world.catches}`],
    ['Coins earned', `${world.earned} ${won ? '✓ goal met!' : `/ ${DAY.goalCoins} goal`}`],
    ['Best catch', world.best ? `${world.best.name}, ${world.best.sizeCm} cm` : '—'],
    ['Journal', `${Object.keys(world.journal).length} of 12 species`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 430, 352 + i * 42, 20, '#c9c3e8', 'left', 600);
    text(ctx, v, 850, 352 + i * 42, 20, '#fdf3d8', 'right');
  });
  panel(ctx, 500, 524, 280, 52, 14);
  text(ctx, 'Press R — a new dusk', 640, 550, 20, '#a8e8b8', 'center');
}
