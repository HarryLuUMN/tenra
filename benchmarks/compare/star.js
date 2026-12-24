const log=s=>$('log').textContent+=s+'\n';
const report={ua:navigator.userAgent,measurements:[]};
function median(l){
  const s=l.slice().sort((a,b)=>a-b);
  return (s[s.length>>1]+s[(s.length-1)>>1])/2;
}
function cpuPick(scene,base,x,y,r){
  let best=r*r,id=-1;
  const offsets=scene.positions();
  for(let j=0;j<n;j++){
    const dx=base[4*j]+offsets[4*j]-x,dy=base[4*j+1]+offsets[4*j+1]-y;
    const d=dx*dx+dy*dy;
    if(d<best){best=d;id=j}
  }
  return id;
}
async function run(){
  const count=Number(location.hash.slice(1))||1750000;
  let graph;
  gpu={load(...args){graph=args}};
  build(count);
  const width=1788,height=1101;
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const scenes=list.map(factory=>factory(canvas,palette));
  const gl=canvas.getContext('webgl2'),pixel=new Uint8Array(4);
  const finish=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  const frame=(s,t,scale,links)=>{
    s.frame([.17*Math.sin(t),.13*Math.cos(t),scale*.59,scale*.96],[t,1,-1],[.2,.1,.2,1],[0,0,t%3,1],links,scale);
  };
  log('Testing '+count+' nodes, '+2*count+' links');
  Object.assign(report,{count,width,height});
  const vaos=scenes.map(s=>{
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);s.load(...graph);
    return vao;
  });
  const variants=scenes.map((s,i)=>i);
  const cmp=list.length===2;
  const tests=cmp?[[1,true],[2.5,true],[8,true],[1,false]]:[[1,true],[2.5,true],[1,false]];
  for(const [scale,links] of tests){
    const times=scenes.map(()=>[]);
    const batches=cmp?9:4,frames=cmp?12:7;
    for(let k=-1;k<batches;k++){
      for(const i of k%2?variants.slice().reverse():variants){
        const s=scenes[i];gl.bindVertexArray(vaos[i]);
        const t=performance.now();
        for(let j=0;j<frames;j++)frame(s,(j+(k+1)*frames)/60,scale,links);
        finish();
        if(k>=0)times[i].push((performance.now()-t)/frames);
        if(!s.check())throw Error('GL error '+i);
      }
      await new Promise(r=>setTimeout(r,0));
    }
    log([scale,links,...times.map(l=>median(l).toFixed(3))].join(' '));
    report.measurements.push({scale,links,frames,times});
  }
  report.checks=[];
  const compare=(scale,cx,cy,pinned=-1,dt=1)=> {
    let original,oldImage;
    for(const s of scenes){
      gl.bindVertexArray(vaos[scenes.indexOf(s)]);
      s.frame([cx,cy,scale*.59,scale*.96],[2,dt,pinned],[.2,.1,.2,1],[0,0,2,1],true,scale);
      const image=new Uint8Array(width*height*4);
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,image);
      const state=s.positions();
      if(!s.check()||!state.every(Number.isFinite)||!state.some(x=>x!==0))throw Error('invalid GPU state');
      if(!original){original=state;oldImage=image;continue}
      let error=0,mismatch=0,max=0;
      for(let j=0;j<state.length;j++)error=Math.max(error,Math.abs(state[j]-original[j]));
      for(let j=0;j<image.length;j++){
        const delta=Math.abs(image[j]-oldImage[j]);
        if(delta)mismatch++;
        max=Math.max(max,delta);
      }
      log(scale+'x state '+error+' RGBA differences '+mismatch+' max '+max);
      report.checks.push({scale,cx,cy,pinned,dt,error,mismatch,max});
      if(cmp&&(error||mismatch))throw Error('frame mismatch');
    }
  };
  compare(1,0,0);
  compare(2.5,.73,.33);
  compare(8,-1.33,.16);
  // Move a star from the far right into the center, then freeze and release it.
  compare(20,.2,.1,count-1);
  compare(8,.2,.1,-1,0);
  compare(8,.2,.1);
  const pick=[[],[]];
  let wrong=0;
  const queries=[[3,3],[0,0],[-.7,.4],[.3,-.18],[-1.3,.18],[.72,.36],[.8,-.28],[1.2,0],[-.88,-.24],[.02,.01],[.45,.08],[.1,-.09]];
  for(const [x,y] of queries){
    const ids=[];
    for(const i of pick[0].length%2?[1,0]:[0,1]){
      gl.bindVertexArray(vaos[i]);
      const start=performance.now();
      ids[i]=i?scenes[1].pick(x,y,.018):cpuPick(scenes[0],graph[1],x,y,.018);
      pick[i].push(performance.now()-start);
    }
    if(ids[0]!==ids[1])wrong++;
  }
  if(!scenes[1].check()||wrong)throw Error('picking mismatch '+wrong);
  log('pick '+pick.map(l=>median(l).toFixed(3)).join(' ')+' complete');
  Object.assign(report,{queries,wrong,pick});
  $('save').disabled=false;
  $('save').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)]));
    a.download='tenra-star-paired.json';a.click();
  };
}
run().catch(e=>log(e.stack||String(e)));
