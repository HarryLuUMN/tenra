(function(Tenra) {
  'use strict';

  function source(n,w,h) {
    return `
const N = ${n}u;
const W = ${w}u;
const H = ${h}u;
struct Camera { view:vec4f, brush:vec4f }
@group(0) @binding(0) var<storage,read> src: array<vec2f>;
@group(0) @binding(1) var<storage,read_write> dst: array<vec2f>;
@group(0) @binding(2) var<storage,read_write> bins: array<atomic<u32>>;
@group(0) @binding(3) var<uniform> camera: Camera;
@group(0) @binding(4) var<uniform> level: vec4u;

fn random(id: u32) -> f32 {
  var v = id * 747796405u + 2891336453u;
  v = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u;
  return f32((v >> 22u) ^ v) * 2.32830644e-10;
}

@compute @workgroup_size(256)
fn seed(@builtin(global_invocation_id) g:vec3u) {
  let j = g.x + g.y * 1048576u;
  if (j >= level.y) { return; }
  let i = j + level.x;
  if (i == 0u) { dst[0] = vec2f(0.0); return; }
  let parent = (i-1u) >> 1u;
  let p = dst[parent];
  var dir = vec2f(0.0,1.0);
  if (parent > 0u) { dir = normalize(p - dst[(parent-1u)>>1u]); }
  let signSide = select(-1.,1.,(i&1u)==0u);
  let a = select(0.61 + 0.68 * random(i),1.5707963,parent==0u) * signSide;
  let len = 0.49 * exp2(-0.55 * f32(level.z)) * (0.85 + 0.3 * random(i+N));
  let delta = dir*cos(a) + vec2f(-dir.y,dir.x)*sin(a);
  dst[i] = p + len * delta;
}

fn spring(d:vec2f, rest:f32) -> vec2f {
  return d * (1.0 - rest * inverseSqrt(max(dot(d,d),1e-18)));
}
fn screen(p:vec2f) -> vec2f {
  return (p-camera.view.xy)*camera.view.z + vec2f(f32(W),f32(H))*0.5;
}
fn integrate(i:u32,p:vec2f,r:f32,f0:vec2f) -> vec2f {
  var f = f0;
  let child = 2u*i+1u;
  if (child < N) { f += spring(src[child] - p,r*0.6830201); }
  if (child+1u < N) { f += spring(src[child+1u] - p,r*0.6830201); }
  if (camera.brush.w != 0.) {
    let d = p-camera.brush.xy;
    f += d * max(0., 1.-dot(d,d)*camera.brush.z) * camera.brush.w;
  }
  return p + (p-dst[i])*0.87 + f*0.16;
}
fn pixel(xy:vec2i) -> u32 {
  let hit = u32(xy.y)<H && u32(xy.x)<W;
  return select(W*H,u32(xy.y)*W+u32(xy.x),hit);
}
@compute @workgroup_size(256)
fn update(@builtin(global_invocation_id) g:vec3u) {
  let parent = g.x + g.y * 1048576u;
  let i = parent*2u+1u;
  if (i>=N) { return; }
  let center = src[parent];
  let origin = vec2i(floor(screen(center)));
  if (parent==0u) {
    let root = integrate(0u,center,0.45,vec2f(0.));
    dst[0]=root;
    let at=pixel(origin);
    if(at<W*H){atomicAdd(&bins[at],1u);}
  }
  let r = 0.45 * exp2(-0.55 * f32(firstLeadingBit(i+1u)));
  let a = src[i];
  let b = src[min(i+1u,N-1u)];
  let d = a-b;
  let repel = d * max(0., 1.65*r*inverseSqrt(max(dot(d,d),1e-18))-1.) * 0.4;
  let q = integrate(i,a,r,spring(center-a,r)+repel);
  dst[i] = q;
  let pa = vec2i(floor(screen(a)));
  let x = pixel(pa);
  if (camera.view.w>0.) { stroke(origin,pa); }
  var y = W*H;
  if (i+1u<N) {
    let z = integrate(i+1u,b,r,spring(center-b,r)-repel);
    dst[i+1u] = z;
    let pb = vec2i(floor(screen(b)));
    y = pixel(pb);
    if (camera.view.w>0.) { stroke(origin,pb); }
  }
  if(x<W*H){atomicAdd(&bins[x],select(1u,2u,x==y));}
  if(y<W*H && x!=y){atomicAdd(&bins[y],1u);}
}
@group(0) @binding(6) var<storage,read_write> spans: array<atomic<u32>>;
fn stroke(a:vec2i,b:vec2i) {
  let d=b-a;
  let count=max(abs(d.x),abs(d.y));
  if(count<=1 || any(max(a,b)<vec2i(0)) || any(min(a,b)>=vec2i(i32(W),i32(H)))) {return;}
  let stride=vec2f(d)/f32(count);
  let majorX=abs(d.x)>=abs(d.y);
  let u=select(a.y,a.x,majorX);
  let v=select(b.y,b.x,majorX);
  let bound=select(i32(H),i32(W),majorX);
  let start=max(1i,select(u-bound+1,-u,v>=u));
  let end=min(count,select(u+1,bound-u,v>=u));
  for(var k=start;k<end;k++){
    let xy=vec2i(round(vec2f(a)+stride*f32(k)));
    if(u32(xy.y)<H && u32(xy.x)<W){
      atomicAdd(&spans[u32(xy.y)*W+u32(xy.x)],1u);
    }
  }
}
@group(0) @binding(7) var<storage,read> strokes:array<u32>;

@vertex fn full(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u),select(-1.,3.,i==2u),0.,1.);
}
@group(0) @binding(5) var<storage,read> image:array<u32>;
@fragment fn color(@builtin(position) xy:vec4f) -> @location(0) vec4f {
  let mass = f32(image[u32(xy.y)*W+u32(xy.x)]);
  let t = log2(1.+mass);
  let cold = vec3f(0.013,0.026,0.071);
  let blue = vec3f(0.096,0.31,0.76);
  let mint = vec3f(0.13,0.85,0.88);
  let snow = vec3f(1.,0.96,0.81);
  let a = mix(cold,blue,select(0.,0.44+0.56*smoothstep(0.,5.,t),mass>0.));
  let b = mix(a,mint,smoothstep(4.,10.,t));
  let ink = f32(strokes[u32(xy.y)*W+u32(xy.x)]);
  let lineColor = mix(vec3f(0.16,0.45,0.78),mint,min(1.,ink*0.12));
  let stars = mix(b,snow,smoothstep(9.,14.,t));
  return vec4f(select(stars,lineColor,ink>0. && mass==0.),1.);
}
@vertex fn branch(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let child = (i>>1u)+1u;
  let j = select(child,(child-1u)>>1u,(i&1u)==1u);
  let p = screen(src[j])/vec2f(f32(W),f32(H));
  return vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.);
}
@fragment fn line() -> @location(0) vec4f {return vec4f(0.21,0.54,0.86,0.55);}
`;
  }

  async function treeGPU(canvas,n,{fullEdges=true}={}) {
    if (!Number.isSafeInteger(n) || n < 2 || n > 100000000) throw RangeError('Expected 2 to 100,000,000 vertices');
    const w=canvas.width,h=canvas.height;
    const adapter=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
    if (!adapter) throw Error('WebGPU unavailable');
    const limit=Math.max(8*n,4*w*h);
    const keys=['maxBufferSize','maxStorageBufferBindingSize'];
    if(keys.some(k=>adapter.limits[k]<limit)) throw Error('WebGPU needs '+limit+' bytes per position buffer');
    const device=await adapter.requestDevice({requiredLimits:Object.fromEntries(keys.map(k=>[k,limit]))});
    const queue=device.queue;
    let failure;
    device.onuncapturederror=e=>{failure=e.error};
    device.lost.then(e=>{failure=Error(e.message||'GPU device lost')});
    try {
      device.pushErrorScope('out-of-memory');
      device.pushErrorScope('validation');
      const ctx=canvas.getContext('webgpu');
      const format=navigator.gpu.getPreferredCanvasFormat();
      ctx.configure({device,format,alphaMode:'opaque'});
      const B=GPUBufferUsage;
      const alloc=(size,usage=B.STORAGE|B.COPY_SRC|B.COPY_DST)=>device.createBuffer({size,usage});
      const uniform=size=>alloc(size,B.UNIFORM|B.COPY_DST);
      const state=[alloc(n*8),alloc(n*8)],bins=alloc(w*h*4),spans=alloc(w*h*4),params=uniform(32);
      const module=device.createShaderModule({code:source(n,w,h)});
      const errors=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error');
      if(errors.length) throw Error(errors.map(m=>m.lineNum+' '+m.message).join('\n'));
      const compute=entryPoint=>device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint}});
      const render=(vert,frag,topology,blend)=>device.createRenderPipelineAsync({
        layout:'auto',vertex:{module,entryPoint:vert},primitive:{topology},
        fragment:{module,entryPoint:frag,targets:[{format,blend}]}
      });
      const [seed,step,fill,lines]=await Promise.all([compute('seed'),compute('update'),
        render('full','color','triangle-list'),render('branch','line','line-list',{
          color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{}
        })]);
      const group=(pipe,map)=>device.createBindGroup({layout:pipe.getBindGroupLayout(0),
        entries:Object.entries(map).map(([k,buffer])=>({binding:Number(k),resource:{buffer}}))});
      const groups=state.map((s,i)=>group(step,{0:s,1:state[1-i],2:bins,3:params,6:spans}));
      const branches=state.map(s=>group(lines,{0:s,3:params}));
      const pixels=group(fill,{5:bins,7:spans});
      function dispatch(pass,count){
        pass.dispatchWorkgroups(Math.min(4096,Math.ceil(count/256)),Math.ceil(count/1048576));
      }
      const enc=device.createCommandEncoder();
      const pass=enc.beginComputePass();
      pass.setPipeline(seed);
      for(let l=0,first=0;first<n;l++,first=2**l-1){
        const count=Math.min(n-first,2**l),level=uniform(16);
        queue.writeBuffer(level,0,new Uint32Array([first,count,l,0]));
        pass.setBindGroup(0,group(seed,{1:state[0],4:level}));
        dispatch(pass,count);
      }
      pass.end();
      enc.copyBufferToBuffer(state[0],0,state[1],0,n*8);
      queue.submit([enc.finish()]);
      const bad=await device.popErrorScope(),oom=await device.popErrorScope();
      if(bad||oom)throw bad||oom;
      await queue.onSubmittedWorkDone();
      let frame=0,edges=0;
      const camera=new Float32Array([0,0,Math.min(w*0.4375,h*0.65625),0,0,0,0,0]);
      function tick(){
        if(failure)throw failure;
        const enc=device.createCommandEncoder();
        camera[3]=Number(fullEdges);
        queue.writeBuffer(params,0,camera);
        enc.clearBuffer(bins);
        enc.clearBuffer(spans);
        const pass=enc.beginComputePass();
        pass.setPipeline(step);
        pass.setBindGroup(0,groups[frame%2]);
        dispatch(pass,Math.floor(n/2));
        pass.end();
        frame++;
        const paint=enc.beginRenderPass({colorAttachments:[{
          view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]
        }]});
        paint.setPipeline(fill);
        paint.setBindGroup(0,pixels);
        paint.draw(3);
        if(fullEdges)edges=n-1;
        else{
          edges=Math.min(n-1,Math.floor(32768*Math.max(1,camera[2]/h)**1.5),2000000);
          paint.setPipeline(lines);
          paint.setBindGroup(0,branches[1-frame%2]);
          paint.draw(edges*2);
        }
        paint.end();
        queue.submit([enc.finish()]);
      }
      async function read(buffer,offset,size){
        const staging=alloc(size,B.COPY_DST|B.MAP_READ);
        const enc=device.createCommandEncoder();
        enc.copyBufferToBuffer(buffer,offset,staging,0,size);
        queue.submit([enc.finish()]);
        await staging.mapAsync(GPUMapMode.READ);
        const out=staging.getMappedRange().slice(0);
        staging.unmap();staging.destroy();
        return out;
      }
      async function audit(){
        const pixels=new Uint32Array(await read(bins,0,4*w*h));
        let mass=0,occupied=0,peak=0;
        for(const p of pixels){mass+=p;if(p)occupied++;peak=Math.max(peak,p)}
        const ink=new Uint32Array(await read(spans,0,4*w*h));
        const interior=ink.reduce((a,b)=>a+b,0);
        const samples=[];
        for(const start of [0,Math.floor(n/2)-1,n-1]){
          const count=Math.min(2048,n-start);
          const points=await Promise.all(state.map(async s=>new Float32Array(await read(s,start*8,count*8))));
          const a=points[frame%2],b=points[1-frame%2];
          let changed=0;
          for(let i=0;i<count;i++)if(a[i*2]!==b[i*2]||a[2*i+1]!==b[2*i+1])changed++;
          samples.push({start,count,changed,finite:points.every(p=>p.every(Number.isFinite)),xy:[a[0],a[1]]});
        }
        if(failure)throw failure;
        return {frame,displayedStep:frame-1,mass,occupied,peak,edges,interior,samples};
      }
      async function verify(){
        const blocks=Math.ceil(n/64);
        const counts=alloc(blocks*8);
        const audit=device.createShaderModule({code:`
          @group(0) @binding(0) var<storage, read> a:array<vec2f>;
          @group(0) @binding(1) var<storage, read> b:array<vec2f>;
          @group(0) @binding(2) var<storage, read_write> totals:array<vec2u>;
          @compute @workgroup_size(256)
          fn compare(@builtin(global_invocation_id) gid:vec3u) {
            if(gid.x>=${blocks}u){return;}
            var valid=0u;
            var moved=0u;
            for(var j=0u;j<64u;j++){
              let i=gid.x+j*${blocks}u;
              if(i<${n}u){
                let p=a[i];let q=b[i];
                if(all(abs(p)<vec2f(1e6)) && all(abs(q)<vec2f(1e6))){valid++;}
                if(any(p!=q)){moved++;}
              }
            }
            totals[gid.x]=vec2u(valid,moved);
          }`});
        const pipe=await device.createComputePipelineAsync({layout:'auto',compute:{module:audit,entryPoint:'compare'}});
        const enc=device.createCommandEncoder();
        const pass=enc.beginComputePass();
        pass.setPipeline(pipe);
        pass.setBindGroup(0,group(pipe,{0:state[0],1:state[1],2:counts}));
        pass.dispatchWorkgroups(Math.ceil(blocks/256));
        pass.end();
        queue.submit([enc.finish()]);
        const values=new Uint32Array(await read(counts,0,blocks*8));
        counts.destroy();
        let valid=0,moved=0;
        for(let i=0;i<values.length;i+=2){valid+=values[i];moved+=values[i+1]}
        return {valid,moved};
      }
      let pending;
      async function paced(onComplete){
        await pending;
        tick();
        pending=queue.onSubmittedWorkDone();
        if(onComplete)pending.then(onComplete);
      }
      return {camera,tick,audit,verify,frame:paced,done:()=>queue.onSubmittedWorkDone(),destroy:()=>device.destroy(),
        info:{vendor:adapter.info.vendor,arch:adapter.info.architecture,n,w,h,fullEdges}};
    } catch(e){device.destroy();throw e}
  }

  async function mountTree(root,n,options={}) {
    const canvas=document.createElement('canvas');
    canvas.width=1200;
    canvas.height=800;
    canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:crosshair';
    root.style.background='#030712';
    root.replaceChildren(canvas);
    const fail=e=>{
      root.style.color='white';
      root.textContent=e.message||String(e);
    };
    let tree;
    try {tree=await treeGPU(canvas,n,options)}
    catch(e){fail(e);throw e}
    const cam=tree.camera,initial=cam.slice();
    let drag,paused=false,closed=false,scheduled=0;
    const input=new AbortController(),signal=input.signal;
    function point(e){
      const r=canvas.getBoundingClientRect(),s=Math.min(r.width/1200,r.height/800);
      return [(e.clientX-r.left-r.width/2)/s,(e.clientY-r.top-r.height/2)/s];
    }
    function schedule(){
      if(!closed&&!scheduled)scheduled=requestAnimationFrame(draw);
    }
    function close(){
      if(closed)return;
      closed=true;
      cancelAnimationFrame(scheduled);
      input.abort();
      tree.destroy();
    }
    async function draw(){
      try{
        if(closed)return;
        await tree.frame();
        scheduled=0;
        if(!paused)schedule();
      }catch(e){close();fail(e)}
    }
    function move(e){
      if(!drag||e.pointerId!==drag.id)return;
      const [x,y]=point(e);
      if(drag.pan){
        cam[0]=drag.u-(x-drag.x)/cam[2];
        cam[1]=drag.v-(y-drag.y)/cam[2];
      }else{
        cam[4]=cam[0]+x/cam[2];cam[5]=cam[1]+y/cam[2];
        cam[6]=(cam[2]/90)**2;cam[7]=0.18;
      }
      schedule();
    }
    function release(){drag=null;cam[7]=0}
    canvas.onpointerdown=e=>{
      const [x,y]=point(e);
      canvas.setPointerCapture(e.pointerId);
      drag={x,y,id:e.pointerId,u:cam[0],v:cam[1],pan:e.shiftKey||e.button!==0};
      move(e);
    };
    canvas.onpointermove=move;
    canvas.onlostpointercapture=release;
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.ondblclick=()=>{cam.set(initial);schedule()};
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      const [x,y]=point(e);
      const scale=Math.max(150,Math.min(160000,cam[2]*Math.exp(-e.deltaY*(e.deltaMode?0.045:0.002))));
      cam[0]+=x*(1/cam[2]-1/scale);
      cam[1]+=y*(1/cam[2]-1/scale);
      cam[2]=scale;
      schedule();
    },{passive:false,signal});
    globalThis.addEventListener('keydown',e=>{
      if(e.code==='Space'&&!e.repeat){e.preventDefault();paused=!paused;if(!paused)schedule()}
    },{signal});
    globalThis.addEventListener('pagehide',close,{once:true,signal});
    schedule();
    return {close,camera:cam};
  }
  Tenra.mountTree=mountTree;
  Tenra.treeGPU=treeGPU;
})(window.Tenra);
