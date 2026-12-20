const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('atlas.html','utf8');
const source=html.split('<script>').pop().split('</script>')[0];
new vm.Script(source);
const mock={add(){},textContent:''};
let first;
const context={document:{getElementById:()=>mock},Option:class{},upload(count,data,links){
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
