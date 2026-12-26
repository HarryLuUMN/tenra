const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../examples/minimal.html'), 'utf8');
const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
async function check(n, m, tree) {
  let mounted;
  const Tenra={mountTree:(root,size)=>{mounted=size}};
  const root = {};
  let allocations = 0;
  const Uint32Array = function () { allocations++; throw Error('unexpected allocation'); };
  await vm.runInNewContext('(async()=>{' + source.replace('10_000', String(n)).replace('M = N - 1','M = '+m) + '})()', {
    Tenra, document: {getElementById: () => root}, Uint32Array
  });
  assert.equal(allocations, 0);
  if(tree) return assert.equal(mounted,n);
  assert.match(root.textContent, /8,388,480/);
}
Promise.all([
  check(8_388_481,8_388_480,true),
  check(100_000_000,99_999_999,true),
  check(100_000_001,100_000_000,false),
  check(100_000_000,100_000_000,false)
]).then(() => console.log('Tree routing and pre-allocation guards passed'));
