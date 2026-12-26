const assert=require('node:assert/strict');
global.window={Tenra:{}};
require('../tenra.js');
assert.equal(typeof window.Tenra.networkGPU,'function');
require('../assets/net-demo.js');
const {indexGraph,networkFixture}=window.Tenra;
function check(n,edges) {
  const {offsets,ids,hubs,stats}=indexGraph(n,edges);
  const adj=Array.from({length:n},()=>[]);
  for(let i=0;i<edges.length;i+=2){
    const a=edges[i],b=edges[i+1];
    adj[a].push(b);adj[b].push(a);
  }
  for(let i=0;i<n;i++)assert.deepEqual(Array.from(ids.subarray(offsets[i],offsets[i+1])),adj[i]);
  assert.equal(offsets[n],edges.length);
  assert.equal(stats.isolates,adj.filter(a=>!a.length).length);
  assert.deepEqual(Array.from(hubs.subarray(0,stats.heavy)),adj.flatMap((a,i)=>a.length>32?[i]:[]));
}
check(6,new Uint32Array([0,0,1,3,1,3,3,2,2,1,2,4]));
check(3,new Uint32Array(0));
check(8193,networkFixture(8193));
check(9871,networkFixture(9871,'random'));
assert.throws(()=>indexGraph(5,new Uint32Array([1,5])),RangeError);
assert.throws(()=>indexGraph(5,new Uint32Array(1)),TypeError);
console.log('General CSR including loops, duplicates, isolated vertices and hubs passed');
function verifyPermutation(n,edges){
  const ordinary=indexGraph(n,edges),repacked=indexGraph(n,edges,32768,true);
  const {order,offsets,ids,lines}=repacked;
  assert.equal(new Set(order).size,n);
  for(let i=0;i<n;i++){
    const orig=order[i];
    assert.deepEqual(Array.from(ids.subarray(offsets[i],offsets[i+1]),v=>order[v]),
      Array.from(ordinary.ids.subarray(ordinary.offsets[orig],ordinary.offsets[orig+1])));
  }
  assert.deepEqual(Array.from(lines,v=>order[v]),Array.from(ordinary.lines));
  assert.deepEqual(Array.from(repacked.hubs.subarray(0,repacked.stats.heavy),v=>order[v]),
    Array.from(ordinary.hubs.subarray(0,ordinary.stats.heavy)));
}
verifyPermutation(9871,networkFixture(9871,'random'));
verifyPermutation(40001,networkFixture(40001));
console.log('Reordered CSR rows, hubs and sampled links map back to their input IDs');
const {networkDemoOptions}=window.Tenra;
assert.deepEqual(networkDemoOptions,{consume:true,monochrome:true,opacity:0.16});
const fs=require('node:fs');
const page=fs.readFileSync(require.resolve('../network.html'),'utf8');
assert.ok(page.includes('Tenra.networkGPU(canvas,N,edges,Tenra.networkDemoOptions)'));
assert.ok(!page.includes('hubStyle'));
console.log('Network demo uses standard physics and initialization for every input');
