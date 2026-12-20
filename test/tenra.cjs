const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};
require('../tenra.js');
const T=window.Tenra;
const xy=new Float32Array([0,0,1,1,0,1]),edges=new Uint32Array([0,1,1,2]);
const stages=[];
const root={clientWidth:600,clientHeight:400,prepend(s){stages.unshift(s)},querySelector(){return stages[0]}};
global.document={getElementById:id=>id==='graph'?root:null,createElement(tag){
  if(tag==='div')return {...root,style:{},appendChild(c){this.canvas=c},remove(){stages.splice(stages.indexOf(this),1)}};
  const c=createCanvas(1,1);c.style={};c.addEventListener=()=>{};return c;
}};
const a=T.render('graph',xy,edges);
a.setCamera(2,0,0);
assert.throws(()=>T.render('graph',xy,new Uint32Array([0,8])),RangeError);
assert.equal(stages.length,1);
const b=T.render('graph',xy,edges,{simulation:{autostart:false}});
assert.equal(stages.length,1);
b.motion.tick(3);
assert.ok(b.motion.positions.every(Number.isFinite));
assert.ok(T.force(xy,edges).step(2).every(Number.isFinite));
b.destroy();assert.equal(stages.length,0);
(async()=>{
  await assert.rejects(T.layoutGPU(3,edges,{steps:0}),RangeError);
  await assert.rejects(T.layoutGPU(2,edges),RangeError);
  console.log('Tenra API, remount, simulation and invalid GPU input passed');
})().catch(e=>{console.error(e);process.exitCode=1});
