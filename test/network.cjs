const assert=require('node:assert/strict');
global.window={Tenra:{}};
window.Tenra=require('../tenra.js');
assert.equal(typeof window.Tenra.networkGPU,'function');
require('../benchmarks/network/fixture.js');
const {indexGraph,networkFixture}=window.Tenra;
assert.throws(()=>indexGraph(200000001,new Uint32Array()),RangeError);
assert.throws(()=>indexGraph(200000000,new Uint32Array(1)),TypeError);
assert.throws(()=>networkFixture(200000001,"hubs"),RangeError);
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
assert.deepEqual(networkDemoOptions,{consume:true,monochrome:true,opacity:0.16,neighborhoods:8});
for(const reorder of [false,true]){
  for(const [n,edges] of [[9871,networkFixture(9871,'hubs')],[10,new Uint32Array([1,2,2,1,2,2,2,3,8,9])],[5,new Uint32Array(0)]]){
    const {samples,order}=indexGraph(n,edges,32768,reorder,8);
    assert.equal(samples.length,8);
    for(const {root,nodes,links} of samples){
      const orig=v=>order?order[v]:v;
      const ids=new Set(nodes.map(orig));
      assert.equal(ids.size,nodes.length);
      assert.ok(ids.size<=64&&ids.size>0&&ids.has(root));
      const key=(a,b)=>Math.min(a,b)+','+Math.max(a,b);
      const real=new Set(),shown=new Set();
      for(let k=0;k<edges.length;k+=2){
        const a=edges[k],b=edges[k+1];
        if(a!==b&&ids.has(a)&&ids.has(b))real.add(key(a,b));
      }
      for(let k=0;k<links.length;k+=2)shown.add(key(orig(links[k]),orig(links[k+1])));
      assert.equal(shown.size,links.length/2);
      assert.deepEqual(shown,real);
    }
  }
}
console.log('Every neighborhood shows exactly the unique internal non-loop pairs');
(async()=>{
  const canvas={width:320,height:200,getContext(){}};
  const pairs=new Uint32Array([0,1]);
  await assert.rejects(window.Tenra.networkGPU(canvas,0,pairs),RangeError);
  await assert.rejects(window.Tenra.networkGPU(canvas,2,[0,1]),TypeError);
  await assert.rejects(window.Tenra.networkGPU(canvas,2,pairs,{
    consume:true,positions:new Float32Array(pairs.buffer)
  }),/shared/);
  await assert.rejects(window.Tenra.networkGPU(null,2,pairs),/canvas/);
})().catch(e=>{console.error(e);process.exitCode=1});
