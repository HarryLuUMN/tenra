const assert=require('node:assert/strict');
global.window={Tenra:{}};
require('../assets/network.js');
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
