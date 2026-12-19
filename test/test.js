const assert = require('assert');
const { splitTip } = require('../lib');
const team = [
  { name: 'Ariana', share: 60, address: 'GCREATOR' },
  { name: 'Editor', share: 25, address: 'GEDITOR' },
  { name: 'Musisi', share: 15, address: 'GMUSIC' },
];
// default split
let p = splitTip(10, team, 'great video');
assert.deepStrictEqual(p.map(x => x.amount), ['6.0000000', '2.5000000', '1.5000000']);
// mention boost: Editor +20 -> weights 60/45/15 of 12
p = splitTip(12, team, 'Editor-nya keren!');
assert.strictEqual(p[1].amount, '4.5000000');
// sum always equals amount
p = splitTip(0.3, team, '');
assert.strictEqual(+p.reduce((s, x) => s + +x.amount, 0).toFixed(7), 0.3);
assert.throws(() => splitTip(0, team));
console.log('ALL PASS');
