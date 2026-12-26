const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const html=fs.readFileSync('assets/templates/starweave.html','utf8');
const source=html.split('<script>').pop().split('</script>')[0];
new vm.Script(source);
const mock={add(){},textContent:''};
let first;
const context={document:{getElementById:()=>mock},Option:class{},upload(count,data,links,starts){
  assert.deepEqual(Array.from(starts),[0,.35,.5,.62,.78,.88,.94,1].map(t=>Math.round(t*count)));
  if(count===50000){
    // Frozen link order from 0428fa3, independent of the new skip-ahead generator.
    const hash=createHash('sha256').update(links).digest('hex');
    assert.equal(hash,'85f67b20c3dc432c92baa44180667c2efed10089712039dada6b7e04effb1f6a');
  }
  assert.equal(data.length,Math.ceil(count/2048)*8192);
  assert.equal(links.length,data.length/2);
  assert.ok(data.every(Number.isFinite));
  for(let i=0;i<count;i++){
    const a=links[i*2],b=links[i*2+1];
    assert.ok(a<count&&b<count&&a!==b&&a!==i&&b!==i);
    assert.ok(data[i*4+2]>=0&&data[i*4+2]<7);
  }
  if(!first)first=links;
  else if(count===50000)assert.deepEqual(links,first);
}};
vm.runInNewContext(source.split('function resize')[0]+'gpu={load:upload};build(50000);build(50000);build(500000);',context);
console.log('Starweave graph dimensions, two distinct outgoing links and seed replay passed');

// A paused camera must settle, then repaint once per visible change.
let draws=0;
const paused={document:{getElementById:()=>mock},Option:class{},innerWidth:1200,innerHeight:800,
  record(){draws++}};
const setup=source.split('function resize')[0];
const draw=source.slice(source.indexOf('function draw(dt)'),source.indexOf('function world(e)'));
vm.runInNewContext(setup+draw+`
  const tags=[];
  gpu={frame:record};
  active=false;x=.3;y=-.4;z=2;unit=400;
  for(let i=0;i<160;i++)draw(1/60);
`,paused);
assert(draws>1&&draws<160);
const before=draws;
vm.runInNewContext('draw(1/60); lines=false; draw(1/60); draw(1/60);',paused);
assert.equal(draws,before+1);
vm.runInNewContext('active=true; draw(1/60); draw(1/60);',paused);
assert.equal(draws,before+3);
console.log('Paused camera settles and wakes for link and motion changes');
