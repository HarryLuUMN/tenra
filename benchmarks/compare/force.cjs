// Run as node benchmarks/compare/force.cjs /path/to/previous/tenra
// The previous checkout only needs assets/force-viewer.js.
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const os=require('node:os');
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
global.window={};
function load(root){
  require(path.resolve(root,'assets/force-viewer.js'));
  return window.LargeGraphsForce.create;
}
if(!process.argv[2])throw Error('Pass the path to the baseline checkout');
const baseline=load(process.argv[2]),current=load(path.join(__dirname,'../..'));
assert.notEqual(baseline,current,'Choose a separate baseline checkout');
const median=x=>[...x].sort((a,b)=>a-b)[x.length>>1];
const currentSource=path.join(__dirname,'../../assets/force-viewer.js');
const simdModule=readFileSync(currentSource,'utf8').match(/const forceSIMD64 = "([^"]+)"/)[1];
const metadata={
  benchmark:'Tenra.force.step',started:new Date().toISOString(),
  node:process.version,v8:process.versions.v8,os:os.platform(),release:os.release(),
  arch:os.arch(),cpu:os.cpus()[0]?.model,simd:WebAssembly.validate(Buffer.from(simdModule,'base64')),
  sourceSHA256:{baseline:digest(path.resolve(process.argv[2],'assets/force-viewer.js')),
    optimized:digest(currentSource),benchmark:digest(__filename)},
  seed:536,distance:30,warmupBatches:3,measuredBatches:11,
  order:'alternating, baseline first in measured batch 0',
  unit:'ms/step',timer:'performance.now',trajectory:'continuous'
};
const rows=[];
function graph(n,kind){
  let seed=536;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const points=new Float32Array(2*n),links=new Uint32Array(4*n);
  for(let i=0;i<n;i++){
    points[i*2]=kind==='cluster'?(i%7)*45+rnd()*16:rnd()*600;
    points[i*2+1]=kind==='cluster'?(i%7)*48+rnd()*20:rnd()*600;
    links[i*4]=links[i*4+2]=i;
    links[i*4+1]=Math.floor(rnd()*n);links[i*4+3]=(i+1)%n;
  }
  return [points,links,{distance:30}];
}
function compare(a,b){
  assert.deepEqual(Buffer.from(a.positions.buffer,a.positions.byteOffset,a.positions.byteLength),
                   Buffer.from(b.positions.buffer,b.positions.byteOffset,b.positions.byteLength));
}
for(const [n,kind] of [[500,'uniform'],[5000,'uniform'],[50000,'uniform'],[50000,'cluster']]){
  const args=graph(n,kind), sims=[baseline(...args),current(...args)], batch=Math.ceil(4000/n);
  const samples=[[],[]];
  for(let i=-metadata.warmupBatches;i<metadata.measuredBatches;i++){
    for(const j of i%2?[1,0]:[0,1]){
      const start=performance.now();
      sims[j].step(batch);
      const dt=(performance.now()-start)/batch;
      if(i>=0)samples[j].push(dt);
    }
    compare(...sims);
  }
  const [x,y]=samples.map(median);
  rows.push({...metadata,nodes:n,edges:2*n,initial:kind,stepsPerBatch:batch,
    baseline:samples[0],optimized:samples[1],baselineMedian:x,optimizedMedian:y,
    speedup:x/y,positionsByteIdentical:true});
  console.error(n,kind,x.toFixed(3),y.toFixed(3),'ms/step',(x/y).toFixed(2)+'x');
}
// Check clipping, grid transitions, softening, coincident nodes and pin/release.
for(const n of [1,2,4,5,15,16,17,63,64,65,128,129,257,1023,1024,1025,4097]){
  for(const scale of [0,.0003,1]){
    const [xy,links]=graph(n,'uniform');
    const points=xy.map(x=>x*scale);
    const sims=[baseline,current].map(create=>create(points,links));
    for(const sim of sims){sim.step();sim.pin(n-1,1,0);sim.step(3)}
    compare(...sims);
    for(const sim of sims){sim.release();sim.step(5)}
    compare(...sims);
  }
}
console.error('Matching position bytes in all force cases');
for(const row of rows)console.log(JSON.stringify(row));
