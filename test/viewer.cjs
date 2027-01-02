const assert = require('node:assert/strict');
const {createCanvas} = require('@napi-rs/canvas');
global.window = {};
window.Tenra=require('../tenra.js');
const T = window.Tenra;
const div = () => ({
  clientWidth: 500, clientHeight: 380, style: {}, children: [],
  appendChild(c) { this.children.push(c); c.parent = this; },
  prepend(c) { this.children.unshift(c); c.parent = this; },
  remove() { const a=this.parent.children; a.splice(a.indexOf(this),1); },
  querySelector() { return this.children[0]; }
});
const root = div();
global.document = {
  querySelector: s => s === '#g' ? root : null,
  createElement(tag) {
    if (tag === 'div') return {...div(), clientWidth:root.clientWidth};
    const c = createCanvas(1,1);
    c.style = {};
    c.events = {};
    c.addEventListener = (name,fn) => { c.events[name]=fn; };
    c.setPointerCapture = () => {};
    c.getBoundingClientRect = () => ({left:0,top:0,width:c.width,height:c.height});
    c.toBlob = cb => cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));
    return c;
  }
};
let raf = 0, scheduled;
global.requestAnimationFrame = cb => { scheduled = cb; return ++raf; };
global.cancelAnimationFrame = () => --raf;

(async()=>{
  const events = [];
  const graph = new T.Tenra('#g',{
    nodes:[{id:'a', x:-1, y:0}, {id:'b', x:1, y:0}],
    edges:[{source:'a',target:'b'}], style:{labels:true, arrows:true, edgeWidth:2}
  });
  for (const key of ['nodeClick','nodeDrag','nodeHover','edgeClick','ready','destroy','zoom','tick','error'])
    graph.on(key,e=>events.push([e.type,e.id ?? e.index]));
  await graph.ready;
  assert.equal(graph.backend,'software');
  assert.deepEqual(await graph.getPositions(),new Float32Array([96,190,404,190]));
  const input = (type,x) => {
    const c = root.children[0].children[0].children[0];
    c.events['pointer'+type]({pointerId:1,button:0,type:'pointer'+type,clientX:x,clientY:190});
  };
  input('move',96);
  input('down',96);
  input('up',96);
  input('down',250);
  input('up',250);
  assert.deepEqual(events,[['ready',undefined],['nodeHover','a'],['nodeClick','a'],['edgeClick',0]]);
  assert.equal((await graph.exportPNG()).type,'image/png');
  await graph.setOptions({layout:{type:'force'}});
  input('down',96);
  input('move',105);
  input('up',105);
  assert.equal(graph.running,true);
  graph.stop().pan(1,2).zoom(2).fit().reset().selectNode('a').focusNode('b');
  await graph.step(3);
  assert.equal(events.at(-1)[0],'tick');
  assert(events.some(([type])=>type==='nodeDrag'));
  const before = await graph.getPositions();
  await assert.rejects(graph.setData({nodes:[{id:'x'},{id:'x'}]}),/unique/);
  await assert.rejects(graph.setData({nodeCount:2,edges:new Uint32Array([0,2])}),/endpoint/);
  assert.deepEqual(before,await graph.getPositions());
  assert.equal(root.children.length,1);
  root.clientWidth += 100;
  await graph.resize();
  const after = await graph.getPositions();
  assert(Math.abs(after[0]-before[0]-50)<0.01);
  await graph.setData({nodeCount:3,edges:new Uint32Array([0,2])});
  assert.equal((await graph.getPositions()).length,6);
  let cleanups = 0;
  graph.use(()=>() => cleanups++).start().restart();
  const replacement = T.createGraph(root,{nodeCount:2});
  await replacement.ready;
  graph.destroy();
  assert.equal(cleanups,1);
  assert.equal(raf,0);
  assert.equal(events.at(-1)[0],'destroy');
  assert.equal(root.children.length,1);
  replacement.destroy();
  assert.equal(root.children.length,0);
  // Density rendering keeps a fixed-size GPU buffer and scales its canvas with the host.
  const original = T.networkGPU;
  let steps = 0, disposed = 0, release;
  const fakeGPU = {
    camera:new Float32Array([0,0,100]), redraw(){}, async done(){},
    async step(){steps++}, async positionsAt(){return new Float32Array([-.5,.5])},
    destroy(){disposed++}
  };
  try {
    T.networkGPU = async () => fakeGPU;
    const gpu = T.createGraph(root,{nodeCount:1000000,layout:{type:'force'}});
    await gpu.ready;
    assert.equal(gpu.backend,'webgpu');
    await gpu.step(2);
    assert.equal(steps,2);
    assert.deepEqual(await gpu.getPositions(1),new Float32Array([250,240]));
    assert.throws(()=>gpu.selectNode(0),/node renderer/);
    await gpu.setOptions({interaction:{zoom:false},layout:{continuous:true}});
    assert(gpu.running);
    gpu.destroy();
    assert.equal(disposed,1);
    const draws = [];
    fakeGPU.redraw = () => draws.push('draw');
    fakeGPU.redrawFrame = async () => draws.push('navigate');
    fakeGPU.frame = async () => draws.push('layout');
    const large = T.createGraph(root,{nodeCount:200000000,layout:{type:'force',continuous:true}});
    await large.ready;
    draws.length = 0;
    large.pan(3,4).zoom(2);
    assert.deepEqual(draws,[]);
    await scheduled();
    large._run.navigateUntil = 0;
    await scheduled();
    assert.deepEqual(draws,['navigate','layout']);
    large.pan(1,2).stop();
    assert.equal(draws.at(-1),'draw');
    large.destroy();
    T.networkGPU = () => new Promise(resolve => { release = resolve; });
    const pending = T.createGraph(root,{nodeCount:5,renderer:'webgpu'});
    await Promise.resolve();
    pending.destroy();
    assert.equal(root.children.length,0);
    release(fakeGPU);
    await assert.rejects(pending.ready,/destroyed/);
    assert.equal(disposed,3);
  } finally {
    T.networkGPU = original;
  }
  console.log('Graph lifecycle, input, motion, selection, PNG, recovery and GPU handoff passed');
})().catch(error=>{console.error(error);process.exitCode=1});
