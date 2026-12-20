'use strict';
const log=s=>{document.title='LG '+s.slice(0,90);document.querySelector('#log').textContent+=s+'\n';};
const report={ua:navigator.userAgent,trials:[]};
document.querySelector('#save').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)]));
  a.download='lg-grid-final.json';a.click();
};
function verify(pos,approx,final,csr,temp){
  if(![pos,approx,final].every(a=>a.every(Number.isFinite)))throw Error('nonfinite result');
  let replay=0,err=0,norm=0,dist=0,spread=0,move=0;
  const n=pos.length/2;
  for(let t=0;t<128;t++){
    const i=2*Math.floor((t+.5)*n/128);
    let x=0,y=0;
    for(let j=0;j<2*n;j+=2){
      const dx=pos[i]-pos[j],dy=pos[i+1]-pos[j+1],r=Math.max(dx*dx+dy*dy,1e-12);
      x+=dx/r;y+=dy/r;
    }
    let ax=0,ay=0;
    for(let j=csr[i/2];j<csr[i/2+1];j++){
      const b=2*csr[n+1+j],dx=pos[b]-pos[i],dy=pos[b+1]-pos[i+1],l=Math.hypot(dx,dy);
      ax+=dx*l;ay+=dy*l;
    }
    const fx=ax*Math.sqrt(n)+approx[i]/n,fy=ay*Math.sqrt(n)+approx[i+1]/n;
    const step=Math.min(1,temp/Math.max(Math.hypot(fx,fy),1e-12));
    replay=Math.max(replay,Math.hypot(final[i]-pos[i]-step*fx,final[i+1]-pos[i+1]-step*fy));
    err+=(x-approx[i])**2+(y-approx[i+1])**2;norm+=x*x+y*y;
  }
  for(let i=0;i<n;i++){
    const dx=final[2*i],dy=final[2*i+1];
    move+=Math.hypot(dx-pos[2*i],dy-pos[2*i+1]);
    spread+=Math.hypot(dx-final[0],dy-final[1]);
    for(let j=csr[i];j<csr[i+1];j++){
      const b=2*csr[n+1+j];
      dist+=Math.hypot(dx-final[b],dy-final[b+1]);
    }
  }
  if(!(spread>0&&norm>0&&move>0))throw Error('degenerate layout');
  if(!(replay<1e-5))throw Error("integration mismatch "+replay);
  return {replay,relativeL2:Math.sqrt(err/norm),meanEdge:dist/csr[n],meanMove:move/n};
}
async function trial(device,{n,data,...info},G,wide,seed,steps,theta){
  const csr=new Uint32Array(Uint8Array.fromBase64(data).buffer);
  if(csr[n]!==info.arcs||csr.length!==n+1+info.arcs)throw Error('CSR length');
  const q=device.queue,allocated=[];
  const {batch,xy,init,check,read}=await window.TenraGrid.prepare(device,n,csr,G,wide,seed,theta,allocated);
  q.writeBuffer(xy[0],0,init);batch(20,.02);await q.onSubmittedWorkDone();
  q.writeBuffer(xy[0],0,init);
  batch(1,.02);
  const probe=device.createCommandEncoder();
  probe.copyBufferToBuffer(check,0,read,0,n*8);
  probe.copyBufferToBuffer(xy[1],0,read,n*8,n*8);
  q.submit([probe.finish()]);await read.mapAsync(GPUMapMode.READ);
  const initial=verify(init,new Float32Array(read.getMappedRange(0,n*8)),new Float32Array(read.getMappedRange(n*8,n*8)),csr,.02);
  read.unmap();
  q.writeBuffer(check,0,new Float32Array(4*n));q.writeBuffer(xy[0],0,init);await q.onSubmittedWorkDone();
  const start=performance.now();
  for(let i=0;i<steps;i+=20)batch(20,.02*Math.pow(.005,i/steps));
  await q.onSubmittedWorkDone();
  const ms=(performance.now()-start)/steps;
  const enc=device.createCommandEncoder();
  [xy[1],check,xy[0]].forEach((b,i)=>enc.copyBufferToBuffer(b,0,read,i*n*8,n*8));
  enc.copyBufferToBuffer(check,n*8,read,n*24,n*8);
  q.submit([enc.finish()]);await read.mapAsync(GPUMapMode.READ);
  const result=verify(...[0,1,2].map(i=>new Float32Array(read.getMappedRange(i*n*8,n*8))),csr,.02*Math.pow(.005,(steps-20)/steps));
  const counts=new Float32Array(read.getMappedRange(n*24,n*8));
  let visits=0;
  for(let i=0;i<n;i++){
    if(counts[2*i]!==steps||counts[2*i+1]!==steps*(csr[i+1]-csr[i]))throw Error("work mismatch "+i);
    visits+=counts[2*i+1];
  }
  read.unmap();allocated.forEach(b=>b.destroy());
  return {...info,n,G,cutoff:theta?null:wide,theta,visits,steps,seed,ms,initial,...result};
}
async function main(){
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
  const device=await adapter.requestDevice();
  const {vendor,architecture,description,isFallbackAdapter}=adapter.info;
  report.adapter={vendor,architecture,description,isFallbackAdapter};
  log(JSON.stringify(report.adapter));
  if(isFallbackAdapter||!vendor)throw Error('No hardware GPU identified');
  device.onuncapturederror=e=>log(e.error.message);
  const methods=[[32,0],[256,0],[0,2],[0,1]];
  const order=[[0,1,3,2],[1,2,0,3],[2,3,1,0],[3,0,2,1]];
  for(const g of inputs)for(let i=0;i<8;i++)for(const j of order[i%4]){
    const [cutoff,theta]=methods[j],seed=101+i;
    const result=await trial(device,g,256,cutoff,seed,1000,theta);
    report.trials.push(result);
    log(g.name+' '+seed+' method '+j+' '+result.ms.toFixed(4)+' ms   error '+(100*result.relativeL2).toFixed(3)+'%');
  }
  log('Complete '+report.trials.map(r=>r.ms.toFixed(4)).join(' '));
  if(location.hash!=='#manual')document.querySelector('#save').click();
}
main().catch(e=>log(String(e)+' '+e.stack));

