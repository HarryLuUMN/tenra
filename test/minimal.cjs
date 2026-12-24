const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../minimal.html'), 'utf8');
const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
async function check(n) {
  const root = {};
  let allocations = 0;
  const Uint32Array = function () { allocations++; throw Error('unexpected allocation'); };
  await vm.runInNewContext('(async()=>{' + source.replace('10_000', String(n)) + '})()', {
    document: {getElementById: () => root}, Uint32Array
  });
  assert.equal(allocations, 0);
  assert.match(root.textContent, /8,388,480/);
}
Promise.all([check(8_388_481), check(100_000_000)]).then(() => console.log('Oversized graphs rejected before allocation'));
