// Painting the twelve fish: one body plan per shape, then the pattern
// that makes each species itself — bars, stars, plates, a crown.
function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === 'round') {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.28, -H * 0.62, L * 0.3, -H * 0.58, L / 2, 0);
    ctx.bezierCurveTo(L * 0.3, H * 0.58, -L * 0.28, H * 0.62, -L / 2, 0);
  } else if (shape === 'long') {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.1, -H * 0.42, L * 0.32, -H * 0.34, L / 2, -H * 0.05);
    ctx.lineTo(L / 2, H * 0.12);
    ctx.bezierCurveTo(L * 0.3, H * 0.4, -L * 0.1, H * 0.42, -L / 2, 0);
  } else if (shape === 'cat') {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.55, L * 0.34, -H * 0.5, L / 2, -H * 0.08);
    ctx.bezierCurveTo(L * 0.36, H * 0.46, -L * 0.2, H * 0.55, -L / 2, 0);
  } else { // slim, perch, trout
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.18, -H * 0.55, L * 0.28, -H * 0.5, L / 2, 0);
    ctx.bezierCurveTo(L * 0.28, H * 0.5, -L * 0.18, H * 0.55, -L / 2, 0);
  }
  ctx.closePath();
}

function drawPattern(ctx, species, L, H, t) {
  ctx.save();
  bodyPath(ctx, species.shape, L, H);
  ctx.clip();
  if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(60,30,40,0.45)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.32 + i * L * 0.16, -H / 2, L * 0.07, H);
  } else if (species.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(-L / 2, -H * 0.08, L, H * 0.16);
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
      ctx.beginPath();
      ctx.arc(-L * 0.36 + c * L * 0.12 + (r % 2) * 6, -H * 0.3 + r * H * 0.2, L * 0.055, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  } else if (species.pattern === 'spots' || species.pattern === 'stars') {
    ctx.fillStyle = species.pattern === 'stars' ? '#ffe9a8' : 'rgba(20,70,60,0.55)';
    for (let i = 0; i < 16; i++) {
      const x = -L * 0.4 + ((i * 37) % 80) / 100 * L;
      const y = -H * 0.32 + ((i * 53) % 64) / 100 * H;
      ctx.beginPath(); ctx.arc(x, y, species.pattern === 'stars' ? 2.6 : 3.4, 0, 7); ctx.fill();
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = '#e07840';
    for (const [x, y, r] of [[-0.22, -0.14, 0.2], [0.08, 0.1, 0.24], [0.3, -0.16, 0.15]]) {
      ctx.beginPath(); ctx.ellipse(x * L, y * H, r * L, r * H * 0.8, 0.4, 0, 7); ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    ctx.strokeStyle = 'rgba(60,48,28,0.6)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-L * 0.36 + i * L * 0.14, -H * 0.34);
      ctx.lineTo(-L * 0.32 + i * L * 0.14, H * 0.34); ctx.stroke();
    }
  } else if (species.pattern === 'glow') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, L * 0.55);
    g.addColorStop(0, 'rgba(255,240,170,0.95)'); g.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = g; ctx.fillRect(-L / 2, -H / 2, L, H);
  } else if (species.pattern === 'crown') {
    ctx.fillStyle = 'rgba(232,179,106,0.8)';
    ctx.fillRect(-L / 2, -H * 0.1, L, H * 0.14);
  }
  ctx.restore();
}

export function drawFish(ctx, species, x, y, length, dir = 1, t = 0, opts = {}) {
  const L = length;
  const H = L * (species.shape === 'round' ? 0.52 : species.shape === 'long' ? 0.3 : species.shape === 'eel' ? 0.2 : 0.42);
  const wag = Math.sin(t * (opts.thrash ? 17 : 6) + (opts.phase || 0)) * (opts.thrash ? 0.34 : 0.14);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate((opts.tilt || 0) + wag * 0.25);
  if (opts.silhouette) ctx.globalAlpha = 0.9;
  const ink = (c) => (opts.silhouette ? '#26324a' : c);

  if (species.shape === 'eel') {
    ctx.strokeStyle = ink(species.body); ctx.lineWidth = H * 0.95; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = -L / 2 + (i / 24) * L;
      const py = Math.sin(i * 0.55 + t * (opts.thrash ? 14 : 5)) * H * 0.55;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = ink(species.belly); ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = -L / 2 + (i / 24) * L;
      const py = Math.sin(i * 0.55 + t * (opts.thrash ? 14 : 5)) * H * 0.55 + H * 0.22;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    // Tail fin, wagging behind the body.
    ctx.fillStyle = ink(species.fin);
    ctx.save(); ctx.translate(-L / 2, 0); ctx.rotate(wag);
    ctx.beginPath();
    ctx.moveTo(4, 0); ctx.lineTo(-L * 0.2, -H * 0.44); ctx.lineTo(-L * 0.14, 0);
    ctx.lineTo(-L * 0.2, H * 0.44); ctx.closePath(); ctx.fill();
    ctx.restore();
    // Dorsal fin.
    ctx.beginPath();
    ctx.moveTo(-L * 0.16, -H * 0.4);
    ctx.quadraticCurveTo(L * 0.02, -H * (species.shape === 'perch' ? 0.92 : 0.72), L * 0.2, -H * 0.36);
    ctx.quadraticCurveTo(0, -H * 0.44, -L * 0.16, -H * 0.4);
    ctx.fill();
    // Body with a lit back and pale belly.
    const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    grad.addColorStop(0, ink(species.body));
    grad.addColorStop(0.62, ink(species.body));
    grad.addColorStop(1, ink(species.belly));
    bodyPath(ctx, species.shape, L, H);
    ctx.fillStyle = grad; ctx.fill();
    if (!opts.silhouette) drawPattern(ctx, species, L, H, t);
    // Pectoral fin.
    ctx.fillStyle = ink(species.fin);
    ctx.save(); ctx.translate(L * 0.16, H * 0.14); ctx.rotate(0.7 + wag * 0.7);
    ctx.beginPath(); ctx.ellipse(0, H * 0.14, L * 0.055, H * 0.2, 0, 0, 7); ctx.fill();
    ctx.restore();
    // Gill curve.
    ctx.strokeStyle = 'rgba(20,30,50,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(L * 0.24, 0, H * 0.34, -1.1, 1.1); ctx.stroke();
  }

  if (!opts.silhouette) {
    // Eye and mouth at the head (right end).
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.13, Math.min(9, Math.max(3, L * 0.04)), 0, 7); ctx.fill();
    ctx.fillStyle = '#17233a';
    ctx.beginPath(); ctx.arc(L * 0.375, -H * 0.13, Math.min(5, Math.max(1.8, L * 0.023)), 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,50,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(L * 0.47, H * 0.05, L * 0.045, 0.4, 2.2); ctx.stroke();
    if (species.shape === 'cat') {
      ctx.strokeStyle = 'rgba(230,240,245,0.85)'; ctx.lineWidth = 1.8;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(L * 0.46, s * H * 0.06);
        ctx.quadraticCurveTo(L * 0.6, s * (H * 0.16 + i * 4), L * 0.72, s * (H * 0.2 + i * 7));
        ctx.stroke();
      }
    }
    if (species.pattern === 'crown') {
      ctx.fillStyle = '#f2c14e';
      const cx = L * 0.3, cy = -H * 0.52;
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy); ctx.lineTo(cx - 13, cy - 13); ctx.lineTo(cx - 5, cy - 5);
      ctx.lineTo(cx, cy - 17); ctx.lineTo(cx + 5, cy - 5); ctx.lineTo(cx + 13, cy - 13);
      ctx.lineTo(cx + 13, cy); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
