// The cove's living state and its rules: casting, reading a bite,
// the tension fight, landing a catch, the journal and the shop.
import { BAITS, DAY, GEAR, SPECIES, SPOTS, spotAtX, timeOfDay } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createWorld(seed = 7) {
  const rng = makeRng(seed);
  return {
    rng, t: 0, phase: 'aim', phaseT: 0,
    minutes: DAY.startMinutes, coins: 24, earned: 0, catches: 0,
    baitIndex: 0, gearOwned: {}, journal: {}, best: null,
    aimX: 790, power: 0, charging: false,
    bobber: null, castFrom: null, spot: null,
    visitor: null, nibblesLeft: 0, biteWindow: 0, message: 'Hold SPACE or mouse to charge a cast — land it in a spot.',
    hooked: null, lastCatch: null, ledgerOpen: false, dayOver: false,
    splash: [], rings: [], floaters: [], buttons: [],
    ambient: Array.from({ length: 9 }, (_, i) => ({
      species: SPECIES[i % SPECIES.length], x: 430 + rng() * 760,
      y: 520 + rng() * 210, dir: rng() > 0.5 ? 1 : -1,
      speed: 12 + rng() * 26, size: 34 + rng() * 46, phase: rng() * 9,
    })),
    fireflies: Array.from({ length: 26 }, () => ({
      x: rng() * 1280, y: 180 + rng() * 240, phase: rng() * 9, drift: 4 + rng() * 10,
    })),
  };
}

export function rodTip(world) {
  const bend = world.phase === 'fight' ? 46 : world.charging ? world.power * 26 : 8;
  return { x: 368 - bend * 0.35, y: 292 + bend };
}

export function castRange(world) {
  return world.gearOwned.rod ? 880 : 700;
}

export function predictedLanding(world) {
  return Math.min(1210, rodTip(world).x + 90 + world.power * castRange(world));
}

export function startCharge(world) {
  if (world.phase !== 'aim' || world.ledgerOpen || world.dayOver) return;
  world.charging = true; world.power = 0; world.phase = 'charge';
}

export function releaseCast(world, audio) {
  if (world.phase !== 'charge') return;
  const landing = predictedLanding(world);
  world.charging = false;
  world.castFrom = { ...rodTip(world), t: 0, landing, power: world.power };
  world.phase = 'cast'; world.phaseT = 0;
  world.minutes += 11;
  audio?.cast();
}

function pickSpecies(world, spot) {
  const tod = timeOfDay(world.minutes);
  const bait = BAITS[world.baitIndex].id;
  const pool = SPECIES.filter((s) => s.spots.includes(spot.id) && s.times.includes(tod));
  const weighted = pool.map((s) => {
    let w = { common: 46, uncommon: 24, rare: 9, legendary: 2.2 }[s.rarity];
    if (s.bait === bait) w *= 2.1;
    if (world.gearOwned.lure && (s.rarity === 'rare' || s.rarity === 'legendary')) w *= 2.6;
    return [s, w];
  });
  let roll = world.rng() * weighted.reduce((a, [, w]) => a + w, 0);
  for (const [s, w] of weighted) { roll -= w; if (roll <= 0) return s; }
  return weighted[0][0];
}

function landBobber(world, audio) {
  const x = world.castFrom.landing;
  world.spot = spotAtX(x);
  world.bobber = { x, y: 432, dip: 0 };
  world.rings.push({ x, y: 436, r: 6, a: 0.9 });
  audio?.plip();
  if (!world.spot) {
    world.phase = 'aim'; world.bobber = null;
    world.message = 'That landed in open water — aim for the reeds, channel or logs.';
    return;
  }
  const species = pickSpecies(world, world.spot);
  world.visitor = {
    species, x: x + (world.rng() > 0.5 ? 240 : -240), y: 560 + world.rng() * 90,
    size: 52 + world.rng() * 40, state: 'approach', timer: 1.4 + world.rng() * 1.6,
  };
  world.nibblesLeft = 1 + Math.floor(world.rng() * 3);
  world.phase = 'wait'; world.phaseT = 0;
  world.message = `${world.spot.name} — watch the bobber. Nibbles tease; the real bite plunges.`;
}

export function hookAttempt(world, audio) {
  if (world.phase === 'wait') {
    // Struck at a nibble: the fish bolts and the evening moves on.
    world.message = 'Too soon — that was only a nibble. It bolted.';
    world.visitor = null; world.bobber = null; world.phase = 'aim'; world.minutes += 6;
    audio?.miss();
    return 'early';
  }
  if (world.phase !== 'bite') return null;
  const species = world.visitor.species;
  const sizeCm = Math.round(species.minCm + world.rng() * (species.maxCm - species.minCm));
  world.hooked = {
    species, sizeCm, x: world.bobber.x, y: 545, dir: world.rng() > 0.5 ? 1 : -1,
    stamina: 100, tension: 48, strain: 0, slack: 0, surgeT: 1.2, surging: 0, thrash: 0,
  };
  world.phase = 'fight'; world.phaseT = 0;
  world.message = `Hooked! Hold to reel, ease off on the surges — keep tension in the green.`;
  audio?.hook();
  return 'hooked';
}

function landCatch(world, audio) {
  const h = world.hooked;
  const weightKg = Math.max(0.1, (h.sizeCm ** 3) / 90000).toFixed(1);
  let coins = Math.round(h.species.coins * (0.7 + (h.sizeCm / h.species.maxCm) * 0.7));
  if (world.gearOwned.creel) coins = Math.round(coins * 1.25);
  world.catches += 1; world.coins += coins; world.earned += coins;
  const entry = world.journal[h.species.id] || { count: 0, bestCm: 0 };
  entry.count += 1; entry.bestCm = Math.max(entry.bestCm, h.sizeCm);
  world.journal[h.species.id] = entry;
  if (!world.best || coins > world.best.coins) world.best = { name: h.species.name, coins, sizeCm: h.sizeCm };
  world.lastCatch = { species: h.species, sizeCm: h.sizeCm, weightKg, coins, count: world.catches };
  world.hooked = null; world.visitor = null; world.bobber = null;
  world.phase = 'catch'; world.phaseT = 0;
  for (let i = 0; i < 26; i++) {
    world.splash.push({ x: 330 + world.rng() * 90, y: 420, vx: (world.rng() - 0.5) * 190, vy: -60 - world.rng() * 150, life: 0.9 });
  }
  audio?.catchJingle(h.species.rarity);
}

export function dismissCatch(world) {
  if (world.phase !== 'catch') return;
  world.phase = 'aim';
  world.message = world.minutes >= DAY.endMinutes
    ? 'Dark has settled over the cove.' : 'Lovely. Cast again — or press L for the journal & shop.';
  if (world.minutes >= DAY.endMinutes) world.dayOver = true;
}

export function buyGear(world, id, audio) {
  const item = GEAR.find((g) => g.id === id);
  if (!item || world.gearOwned[id] || world.coins < item.price) { audio?.miss(); return false; }
  world.coins -= item.price; world.gearOwned[id] = true;
  audio?.buy();
  return true;
}

export function newDay(world) {
  const fresh = createWorld(Math.floor(world.rng() * 1e9));
  fresh.journal = world.journal; fresh.gearOwned = world.gearOwned;
  fresh.coins = world.coins; fresh.best = world.best;
  Object.assign(world, fresh);
  world.message = 'A new dusk. The cove is waking up — cast when ready.';
}

export function updateWorld(world, dt, input, audio) {
  world.t += dt; world.phaseT += dt;
  for (const f of world.ambient) {
    f.x += f.dir * f.speed * dt;
    if (f.x < 390) f.dir = 1;
    if (f.x > 1240) f.dir = -1;
  }
  world.rings = world.rings.filter((r) => (r.r += dt * 46, r.a -= dt * 0.55, r.a > 0));
  world.splash = world.splash.filter((p) => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; return (p.life -= dt) > 0;
  });

  if (world.phase === 'charge') {
    world.power = Math.min(1, world.power + dt * 0.85);
    if (world.power >= 1) releaseCast(world, audio);
  }
  if (world.phase === 'cast') {
    world.castFrom.t += dt / 0.85;
    if (world.castFrom.t >= 1) landBobber(world, audio);
  }
  if (world.phase === 'wait' && world.visitor) {
    const v = world.visitor;
    v.x += Math.sign(world.bobber.x - v.x) * Math.min(Math.abs(world.bobber.x - v.x), dt * 95);
    v.y += Math.sign(512 - v.y) * dt * 42;
    v.timer -= dt;
    world.bobber.dip = Math.max(0, world.bobber.dip - dt * 26);
    if (v.timer <= 0) {
      if (world.nibblesLeft > 0) {
        world.nibblesLeft -= 1;
        world.bobber.dip = 7;
        world.rings.push({ x: world.bobber.x, y: 436, r: 5, a: 0.8 });
        world.message = '…a nibble. Wait for it…';
        v.timer = 0.9 + world.rng() * 1.3;
        audio?.nibble();
      } else {
        world.phase = 'bite'; world.biteWindow = 0.95;
        world.bobber.dip = 20;
        world.rings.push({ x: world.bobber.x, y: 436, r: 8, a: 1 });
        for (let i = 0; i < 12; i++) world.splash.push({ x: world.bobber.x, y: 430, vx: (world.rng() - 0.5) * 150, vy: -50 - world.rng() * 110, life: 0.6 });
        world.message = 'BITE! Strike now — SPACE or click!';
        audio?.bite();
      }
    }
  }
  if (world.phase === 'bite') {
    world.biteWindow -= dt;
    world.bobber.dip = 20 + Math.sin(world.t * 30) * 4;
    if (world.biteWindow <= 0) {
      world.message = 'It spat the hook and slipped away. Cast again.';
      world.visitor = null; world.bobber = null; world.phase = 'aim'; world.minutes += 5;
      audio?.miss();
    }
  }
  if (world.phase === 'fight' && world.hooked) {
    const h = world.hooked;
    h.surgeT -= dt;
    if (h.surgeT <= 0) { h.surging = 0.8 + world.rng() * 0.7; h.surgeT = 1.6 + world.rng() * 1.8; h.dir *= -1; }
    if (h.surging > 0) h.surging -= dt;
    const reel = input.reeling ? 46 : -34;
    const surge = h.surging > 0 ? 30 * h.species.fight : -6;
    h.tension = Math.max(0, Math.min(100, h.tension + (reel + surge) * dt));
    const [lo, hi] = world.gearOwned.line ? [26, 82] : [34, 74];
    const inZone = h.tension >= lo && h.tension <= hi;
    if (inZone) { h.stamina -= dt * (13 + (input.reeling ? 9 : 0)); h.strain = Math.max(0, h.strain - dt * 2); h.slack = Math.max(0, h.slack - dt * 2); }
    if (h.tension > 92) h.strain += dt;
    if (h.tension < 12) h.slack += dt;
    h.x += h.dir * dt * (h.surging > 0 ? 150 : 55) * h.species.fight;
    h.x = Math.max(430, Math.min(1180, h.x));
    if (h.x <= 432 || h.x >= 1178) h.dir *= -1;
    h.y = 545 + Math.sin(world.t * 2.6) * 42;
    h.thrash = h.surging > 0 ? 1 : 0.35;
    if (world.bobber) { world.bobber.x += (h.x - world.bobber.x) * dt * 2.2; world.bobber.dip = 14; }
    if (h.stamina <= 0) landCatch(world, audio);
    else if (h.strain > 1.1) {
      world.message = 'The line sang… and snapped. Ease off when it surges.';
      world.hooked = null; world.visitor = null; world.bobber = null; world.phase = 'aim'; audio?.snap();
    } else if (h.slack > 1.4) {
      world.message = 'Too much slack — it shook the hook free.';
      world.hooked = null; world.visitor = null; world.bobber = null; world.phase = 'aim'; audio?.miss();
    }
  }
  if (world.phase === 'aim' && world.minutes >= DAY.endMinutes && !world.dayOver) {
    world.dayOver = true;
    world.message = 'Dark has settled over the cove.';
  }
}

export { SPOTS };
