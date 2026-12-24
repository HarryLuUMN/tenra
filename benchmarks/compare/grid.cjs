// Generate a local-only A/B page. Use a separate checkout of the previous
// version so the bundle under test cannot silently become its own control.
const fs = require('node:fs');
const path = require('node:path');
const read=p=>fs.readFileSync(p,'utf8');
const old = read(path.join(process.argv[2],'assets/grid.js'));
const input = process.argv[3] || 'benchmarks/gpu-grid/inputs.js';
const original = read('benchmarks/gpu-grid/grid.js');
const trial = original.slice(original.indexOf('function verify'),original.indexOf('async function main'));
const html=`<!doctype html><meta charset="utf-8"><title>Tenra paired layout</title>
<pre id="log"></pre><button id="save" disabled>Save results</button>
<script src="${input}"></script>
<script>${old}
const baseline=TenraGrid;</script>
<script src="assets/grid.js"></script>
<script>
const optimized=TenraGrid;
const output=document.getElementById('log');
const log=s=>{output.textContent+=s+'\\n'};
const report={ua:navigator.userAgent,trials:[]};
${trial}
async function compare(){
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
  const {vendor,architecture,isFallbackAdapter}=adapter.info;
  report.adapter={vendor,architecture,isFallbackAdapter};
  if(isFallbackAdapter||!vendor)throw Error('No hardware GPU');
  const device=await adapter.requestDevice();
  const g=inputs[0];
  log(g.name+' '+vendor+' '+architecture);
  for(let i=0;i<8;i++){
    for(const cutoff of (i%2?[256,32]:[32,256])){
      for(const variant of ((i+(cutoff===32))%2?['baseline','optimized']:['optimized','baseline'])){
        window.TenraGrid=variant==='baseline'?baseline:optimized;
        device.pushErrorScope('validation');
        const row=await trial(device,g,256,cutoff,201+i,1000,0);
        const error=await device.popErrorScope();if(error)throw Error(error.message);
        report.trials.push({...row,variant});
        log([row.seed,cutoff,variant,row.ms.toFixed(4),(100*row.relativeL2).toFixed(3)].join(' '));
      }
    }
  }
  device.destroy();
  const button=document.querySelector('#save');
  button.disabled=false;
  button.onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)]));
    a.download='tenra-grid-paired.json';a.click();
  };
  log('complete');
}
compare().catch(e=>log(e.stack||String(e)));
</script>`;
fs.writeFileSync('pair-grid.html',html);
