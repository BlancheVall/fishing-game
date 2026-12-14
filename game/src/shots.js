// Deterministic poses for screenshots: ?shot=hooked|cast|catch|ledger
// sets up a mid-evening cove so each frame shows a real game state.
import { SPECIES } from './config.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function midEvening(world) {
  world.minutes = 18 * 60 + 52;
  world.coins = 186; world.earned = 214; world.catches = 7;
  world.gearOwned = { rod: true };
  world.journal = {
    minnow: { count: 2, bestCm: 15 }, perch: { count: 2, bestCm: 31 },
    dace: { count: 1, bestCm: 24 }, carp: { count: 1, bestCm: 49 },
    koi: { count: 1, bestCm: 44 },
  };
  world.best = { name: 'Lantern Koi', coins: 61, sizeCm: 44 };
  world.baitIndex = 1;
}

export function applyShot(world, name) {
  if (!name) return false;
  midEvening(world);
  if (name === 'hooked') {
    world.phase = 'fight';
    world.spot = { id: 'channel', name: 'Deep Channel' };
    world.bobber = { x: 812, y: 432, dip: 14 };
    world.hooked = {
      species: byId('pike'), sizeCm: 71, x: 812, y: 552, dir: -1,
      stamina: 58, tension: 56, strain: 0, slack: 0, surgeT: 9, surging: 0, thrash: 1,
    };
    world.message = 'Hold to reel, ease off on the surges — keep tension in the green.';
  } else if (name === 'cast') {
    world.phase = 'wait';
    world.spot = { id: 'logs', name: 'Sunken Logs' };
    world.bobber = { x: 1046, y: 432, dip: 7 };
    world.visitor = { species: byId('koi'), x: 958, y: 520, size: 86, state: 'approach', timer: 99 };
    world.rings = [
      { x: 1046, y: 436, r: 16, a: 0.95 }, { x: 1046, y: 436, r: 34, a: 0.6 },
    ];
    world.message = '…a nibble. Wait for the real bite — it plunges.';
  } else if (name === 'catch') {
    world.catches = 8; world.coins = 224; world.earned = 252;
    world.journal.carp = { count: 2, bestCm: 52 };
    world.phase = 'catch'; world.phaseT = 1;
    world.lastCatch = { species: byId('carp'), sizeCm: 52, weightKg: '1.6', coins: 38, count: 8 };
    world.message = 'Press SPACE to cast again — or L for the journal & shop.';
  } else if (name === 'ledger') {
    world.phase = 'aim'; world.ledgerOpen = true;
    world.journal.pike = { count: 1, bestCm: 71 };
    world.catches = 8; world.earned = 252;
  } else {
    return false;
  }
  return true;
}
