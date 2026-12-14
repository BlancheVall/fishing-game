// Mothlight Cove — every table the game balances on: the twelve fish,
// the three casting spots, the baits and the dockside shop.
export const VIEW = { width: 1280, height: 800, waterline: 432 };
export const DAY = { startMinutes: 17 * 60 + 40, endMinutes: 21 * 60, goalCoins: 320 };

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', x0: 415, x1: 635, hint: 'small, eager fish', color: '#7fd08a' },
  { id: 'channel', name: 'Deep Channel', x0: 655, x1: 925, hint: 'heavy fighters', color: '#6fc3e7' },
  { id: 'logs', name: 'Sunken Logs', x0: 945, x1: 1195, hint: 'shy rarities hide here', color: '#e8b36a' },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', note: 'perch & carp love it' },
  { id: 'corn', name: 'Sweet Corn', note: 'draws the big mouths' },
  { id: 'grub', name: 'Glow Grub', note: 'night fish rise to it' },
];

// shape: how fish-art.js draws the body. spots/times: where and when it bites.
export const SPECIES = [
  { id: 'minnow', name: 'Moon Minnow', shape: 'slim', body: '#b9d6e8', belly: '#eef6fb', fin: '#7fa8c9', pattern: 'stripe', minCm: 8, maxCm: 16, coins: 6, fight: 0.25, rarity: 'common', spots: ['reeds'], times: ['dusk', 'night'], bait: 'worm', blurb: 'A silver comma that flickers at dusk.' },
  { id: 'perch', name: 'Ember Perch', shape: 'perch', body: '#e8833a', belly: '#ffd9a0', fin: '#b34a1e', pattern: 'bars', minCm: 16, maxCm: 34, coins: 14, fight: 0.45, rarity: 'common', spots: ['reeds', 'channel'], times: ['dusk'], bait: 'worm', blurb: 'Striped like the last light on the water.' },
  { id: 'dace', name: 'Copper Dace', shape: 'slim', body: '#c97b4a', belly: '#f2c99b', fin: '#8a4b26', pattern: 'scales', minCm: 14, maxCm: 28, coins: 12, fight: 0.4, rarity: 'common', spots: ['reeds', 'logs'], times: ['dusk', 'night'], bait: 'corn', blurb: 'Quick, bright, and forever nibbling.' },
  { id: 'carp', name: 'Velvet Carp', shape: 'round', body: '#7a5aa8', belly: '#c9b3e8', fin: '#4e3670', pattern: 'scales', minCm: 30, maxCm: 58, coins: 30, fight: 0.7, rarity: 'uncommon', spots: ['channel', 'logs'], times: ['dusk', 'night'], bait: 'corn', blurb: 'Slow royalty. Lands with a soft, heavy thump.' },
  { id: 'pike', name: 'Glass Pike', shape: 'long', body: '#5fb8a6', belly: '#d8f2e4', fin: '#2e7d6b', pattern: 'spots', minCm: 42, maxCm: 84, coins: 42, fight: 0.95, rarity: 'uncommon', spots: ['channel'], times: ['dusk'], bait: 'worm', blurb: 'All teeth and temper. Mind the surges.' },
  { id: 'catfish', name: 'Mudwhisker', shape: 'cat', body: '#5c6e7a', belly: '#aebfc7', fin: '#3c4a54', pattern: 'plain', minCm: 38, maxCm: 76, coins: 38, fight: 0.85, rarity: 'uncommon', spots: ['channel', 'logs'], times: ['night'], bait: 'worm', blurb: 'Whiskers first, opinions second.' },
  { id: 'koi', name: 'Lantern Koi', shape: 'round', body: '#f2f0e6', belly: '#ffffff', fin: '#e07840', pattern: 'patches', minCm: 28, maxCm: 52, coins: 55, fight: 0.6, rarity: 'rare', spots: ['reeds', 'logs'], times: ['dusk'], bait: 'corn', blurb: 'Carries its own little sunset with it.' },
  { id: 'eel', name: 'Ribbon Eel', shape: 'eel', body: '#3e8e7e', belly: '#bfe3d2', fin: '#256355', pattern: 'stripe', minCm: 45, maxCm: 95, coins: 48, fight: 0.9, rarity: 'rare', spots: ['logs'], times: ['night'], bait: 'grub', blurb: 'A green ribbon that ties itself in knots.' },
  { id: 'trout', name: 'Starfall Trout', shape: 'trout', body: '#7a8fd0', belly: '#e3e9fb', fin: '#e88bb0', pattern: 'stars', minCm: 26, maxCm: 48, coins: 52, fight: 0.8, rarity: 'rare', spots: ['channel', 'reeds'], times: ['night'], bait: 'grub', blurb: 'Speckled with the first stars of the evening.' },
  { id: 'sturgeon', name: 'Old Cobbleback', shape: 'long', body: '#8a7a5c', belly: '#d8c9a8', fin: '#5c4f38', pattern: 'plates', minCm: 70, maxCm: 130, coins: 95, fight: 1.25, rarity: 'rare', spots: ['channel'], times: ['night'], bait: 'corn', blurb: 'Older than the dock. Heavier than it looks.' },
  { id: 'mothfish', name: 'Mothlight Fish', shape: 'round', body: '#f5d76e', belly: '#fff3c4', fin: '#e8a13a', pattern: 'glow', minCm: 20, maxCm: 38, coins: 120, fight: 0.75, rarity: 'legendary', spots: ['logs', 'reeds'], times: ['night'], bait: 'grub', blurb: 'It glows because the cove asked it to.' },
  { id: 'king', name: 'The Dusk King', shape: 'perch', body: '#3a3f6e', belly: '#e8b36a', fin: '#23264a', pattern: 'crown', minCm: 55, maxCm: 90, coins: 180, fight: 1.45, rarity: 'legendary', spots: ['channel', 'logs'], times: ['night'], bait: 'grub', blurb: 'One cast in a hundred. Worth every one.' },
];

export const GEAR = [
  { id: 'rod', name: 'Long Willow Rod', price: 60, note: 'casts reach the far logs' },
  { id: 'line', name: 'Braided Line', price: 80, note: 'wider safe tension zone' },
  { id: 'lure', name: 'Mothlight Lure', price: 90, note: 'rare fish bite far more often' },
  { id: 'creel', name: 'Comfy Creel', price: 70, note: 'every catch sells for +25%' },
];

export function spotAtX(x) {
  return SPOTS.find((s) => x >= s.x0 && x <= s.x1) || null;
}
export function timeOfDay(minutes) {
  return minutes >= 19 * 60 + 20 ? 'night' : 'dusk';
}
export function clockLabel(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}
