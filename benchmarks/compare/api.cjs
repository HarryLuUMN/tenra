// Bundle each version in a separate scope: layoutGPU reads window.TenraGrid.
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(p,'utf8');
const input=process.argv[3]||'benchmarks/gpu-grid/inputs.js';
const load=p=>`(function(window){
${read(path.join(p,'assets/grid.js'))}
${read(path.join(p,'assets/tenra.js'))}
return window.Tenra.layoutGPU;
})({LargeGraphsForce:{}})`;
fs.writeFileSync('pair-api.html',`<!doctype html><meta charset="utf-8"><title>Tenra paired API</title>
<pre id="log"></pre><span id="status"></span><button disabled id="save">Save results</button>
<script src="${input}"></script><script>
const versions=[${load(process.argv[2])},${load('.')}];
const log=t=>document.querySelector('#log').textContent+=t+'\\n';
async function run(){
  const {name,n,arcs,data,loops,sha256}=inputs[0];
  const csr=new Uint32Array(Uint8Array.fromBase64(data).buffer);
  const edges=new Uint32Array(arcs-loops);
  let size=0;
  for(let i=0;i<n;i++)for(let j=csr[i];j<csr[i+1];j++){
    const v=csr[n+1+j];
    if(v>i){edges[size++]=i;edges[size++]=v}
  }
  if(size!==edges.length)throw Error('Bad input');
  const report={name,n,sha256,m:edges.length/2,ua:navigator.userAgent,steps:300,trials:[]};
  log(name+' '+n+' nodes, '+report.m+' edges');
  for(let i=-1;i<6;i++){
    for(const cutoff of i%2?[256,32]:[32,256]){
      const times=[],meanEdge=[],seed=301+i;
      for(const v of ((i+(cutoff===32))%2?[0,1]:[1,0])){
        document.getElementById('status').textContent='Running '+[seed,cutoff,v].join(' ');
        await new Promise(resolve=>setTimeout(resolve,100));
        const t=performance.now();
        const xy=await versions[v](n,edges,{seed,cutoff,steps:report.steps});
        times[v]=performance.now()-t;
        if(xy.length!==2*n||!xy.every(Number.isFinite))throw Error('Invalid positions');
        let total=0;
        for(let j=0;j<edges.length;j+=2){
          const a=2*edges[j],b=2*edges[j+1];
          total+=Math.hypot(xy[a]-xy[b],xy[a+1]-xy[b+1]);
        }
        if(!(total>0))throw Error('Degenerate layout');
        meanEdge[v]=total/report.m;
      }
      log([seed,cutoff,...times.map(t=>t.toFixed(2))].join(' '));
      report.trials.push({warmup:i<0,seed,cutoff,times,meanEdge});
    }
  }
  document.getElementById('status').textContent='';
  const button=document.getElementById('save');
  button.disabled=false;
  button.onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)]));
    a.download='tenra-api-paired.json';a.click();
  };
  log('complete');
}
run().catch(e=>log(e.stack||String(e)));
</script>`);
