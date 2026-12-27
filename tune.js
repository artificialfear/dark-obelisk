// Every number that decides how Dark Obelisk feels. Change these, nothing else.
const TUNE = {
  layer: { hp: 30, hpGrow: 1.18, guardEvery: 25, guardHp: 8, ash: 5, ashGrow: 1.15, guardAsh: 5, gap: 0.55 },
  swing: { perSec: 3, crit: 0.03, critX: 4 },
  // cost = base * grow^level. Thrall offerings only show once that thrall is free.
  offer: {
    edge: { name: 'The edge', base: 5, grow: 1.13, max: 9999, text: 'Your pick bites deeper. Doubles every 25 levels.' },
    digger: { name: 'The Hollow Digger', base: 12, grow: 1.135, max: 9999, thrall: 'digger', text: 'He swings harder. Doubles every 25 levels.' },
    knight: { name: 'The Chained Knight', base: 2500, grow: 1.135, max: 9999, thrall: 'knight', text: 'Her maul falls heavier. Doubles every 25 levels.' },
    grip: { name: 'The grip', base: 40, grow: 2.6, max: 10, text: 'You swing 6% faster.' },
    omen: { name: 'The omen', base: 75, grow: 2.3, max: 12, text: 'A swing is 2% likelier to land true, for four times the damage.' },
  },
  thrall: {
    digger: { name: 'The Hollow Digger', at: 10, every: 1, hit: 3, guard: 1, line: 'I forgot the sun. I did not forget the swing.', job: 'Swings a pick once a second, awake or asleep.' },
    knight: { name: 'The Chained Knight', at: 50, every: 3, hit: 700, guard: 3, line: 'I knelt to it once. Never again.', job: 'One slow, crushing blow every three seconds. Triple damage to guardians.' },
  },
  relic: {
    chance: 0.08, glow: 10, glowX: 1.5, wake: 50,
    share: { common: 72, blessed: 21, cursed: 3 },
    all: {
      nail: { name: 'Gravedigger’s Nail', rarity: 'common', from: 1, each: 0.02, gives: 'pick damage', wake: 'Every 10th swing hits twice.', lore: 'Pulled from a lid that was nailed shut from the inside.' },
      coin: { name: 'Soot-Stained Coin', rarity: 'common', from: 1, each: 0.02, gives: 'ash', wake: 'Guardians give double ash.', lore: 'Fare for a crossing nobody made.' },
      shackle: { name: 'Rusted Shackle', rarity: 'common', from: 10, each: 0.02, gives: 'thrall damage', wake: 'Thralls begin each life at level 10.', lore: 'Still warm. Still locked.' },
      candle: { name: 'Widow’s Candle', rarity: 'blessed', from: 15, each: 0.03, gives: 'ash and digging while away', wake: 'Thralls dig 4 hours longer while you are away.', lore: 'She lit it so he could find the way back up.' },
      tooth: { name: 'Tooth of the Warden', rarity: 'blessed', from: 25, each: 0.05, gives: 'damage to guardians', wake: 'The first guardian of each life starts half broken.', lore: 'It has more. It always has more.' },
      idol: { name: 'Bleeding Idol', rarity: 'cursed', from: 25, each: 0.25, gives: 'all damage', wake: '', lore: 'It weeps for whoever carries it. Half of these burn when you die.' },
    },
  },
  death: { from: 25, pow: 2, each: 0.1 },
  away: { rate: 0.5, hours: 12, min: 60 },
  regions: [{ to: 50, name: 'The Ash Halls' }, { to: Infinity, name: 'The Unlit Deep' }],
  guardians: ['The Cinder Gaoler', 'The Bell Warden'],
};
if (typeof module !== 'undefined') module.exports = TUNE;
