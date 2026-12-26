// Time the same seeded Starweave graph builder with the GPU upload stubbed out.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
if(!process.argv[2])throw Error('Pass the path to the previous checkout');
const results={node:process.version,nodes:1750000,edges:3500000,warmup:2,times:[[],[]]};
const graphs=[];
const build=[process.argv[2],'.'].map((p,i)=>{
  const fixture=path.join(p,'benchmarks/compare/star-input.js');
  const template=path.join(p,'assets/templates/starweave.html');
  const source=fs.existsSync(fixture)
    ? fs.readFileSync(fixture,'utf8')
    : fs.readFileSync(fs.existsSync(template)?template:path.join(p,'atlas.html'),'utf8')
        .split('<script>').pop().split('function resize')[0];
  const make=new Function('document','Option','upload',source+'gpu={load:upload};return build');
  return make({getElementById:()=>({add(){}})},class{},(n,data,edges)=>{graphs[i]=[data,edges]});
});
for(let j=-results.warmup;j<10;j++){
  for(const i of j%2?[1,0]:[0,1]){
    const t=performance.now();
    build[i](results.nodes);
    if(j>=0)results.times[i].push(performance.now()-t);
  }
  for(let k=0;k<2;k++)assert(Buffer.from(graphs[0][k].buffer).equals(Buffer.from(graphs[1][k].buffer)));
}
console.log(JSON.stringify({...results,byteIdentical:true},null,2));
