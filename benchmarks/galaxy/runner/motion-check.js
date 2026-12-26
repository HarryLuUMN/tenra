const delay=t=>new Promise(r=>setTimeout(r,t));
const output=document.createElement('pre');live.prepend(output);
function snapshot(win){
 if(current.lib==='GraphWaGu')win.testMove(1,0,0);
 const {document:doc}=win;
 const svg=doc.querySelector('svg g.node');
 if(svg)return svg.getAttribute('transform');
 const c=document.createElement('canvas');c.width=480;c.height=320;
 const ctx=c.getContext('2d');
 for(const e of doc.querySelectorAll('canvas'))if(e.width&&e.height)ctx.drawImage(e,0,0,480,320);
 let h=0;for(let i of ctx.getImageData(0,0,480,320).data)h=(Math.imul(h,31)+i)|0;
 return h
}
async function audit(){
 const reference=new Map();useList(compact);
 for(const r of location.hash==='#rest'?[normal[0],normal.find(r=>r.lib==='D3'&&r.full),compact[0]]:[...(location.hash==='#big'?normal.filter(a=>['D3','LargeGraphs','GraphWaGu','NetVsimple','Cytoscape','Sigma4','G6'].includes(a.lib)):compact)]){
  output.textContent+=' '+r.lib+'…';
  try{
   launch(r,false,true,'uniform');await delay(300);
   for(let t=0;t<120&&!iframe.contentWindow.readyForInput;t++)await delay(100);
   let win=iframe.contentWindow;
   if(!win.readyForInput||$('sim').hidden)throw Error($('readout').textContent);
   const before=snapshot(win);
   const testXY=win.testXY;
   function hash(a){
     let h=0;
     for(const v of new Uint32Array(a.buffer,a.byteOffset,a.length))h=Math.imul(h^v,16777619);
     return h;
   }
   const first=hash(testXY);
   const arrays=[testXY.slice(),win.testEdges.slice()];
   for(let i=1;i<=3;i++){
     win.advance();
     for(let t=0;t<150&&win.steps<i&&!win.problem;t++)await delay(30);
     arrays.push(testXY.slice());
     if(win.steps!==i||win.problem)throw Error(win.problem||'step mismatch');
   }
   await delay(180);
   const after=hash(testXY),img=snapshot(win);
   if(after===first||img===before)throw Error('unchanged');
   if(!reference.has(r.n))reference.set(r.n,arrays);
   const baseline=reference.get(r.n);
   for(let i=0;i<arrays.length;i++){
     const a=arrays[i],b=baseline[i];
     if(a.length!==b.length||a.some((x,j)=>x!==b[j]||!Number.isFinite(x)))throw Error('mismatch in array '+i);
   }
   if(r.lib==='Tenra'){
     toggle();await delay(450);if(running)toggle();await delay(250);
     const pause=hash(testXY);await delay(180);
     if(pause===after||hash(testXY)!==pause)throw Error('play/pause failed');
     toggle();await delay(400);if(running)toggle();await delay(140);
     if(hash(testXY)===pause||!win.atlasGPU.check())throw Error('resume failed');
   }
   output.textContent+='OK';
  }catch(e){output.textContent+='error '+e.message}
 }
 output.textContent+=' DONE';
}
audit()
