(function(Tenra) {
  'use strict';
  const threshold=32;

  function indexGraph(n,edges,budget=32768,reorder=false,neighborhoods=0) {
    const threshold=32;
    if(!Number.isSafeInteger(n)||n<1||n>200000000)throw RangeError('Expected 1 to 200,000,000 nodes');
    if(!(edges instanceof Uint32Array)||edges.length%2)throw TypeError('Expected Uint32Array endpoint pairs');
    if(!Number.isSafeInteger(budget)||budget<0)throw RangeError('Invalid edge display budget');
    if(!Number.isInteger(neighborhoods)||neighborhoods<0||neighborhoods>16)throw RangeError('Expected 0 to 16 neighborhoods');
    const m=edges.length/2,k=Math.min(m,budget);
    let offsets=new Uint32Array(n+1),ids=new Uint32Array(Math.max(1,edges.length));
    for(let i=0;i<edges.length;i++){
      const a=edges[i];
      if(a>=n)throw RangeError('Invalid endpoint at '+i);
      offsets[a+1]++;
    }
    let cursor=0,heavy=0,maxDegree=0,isolates=0;
    for(let i=1;i<=n;i++){
      const degree=offsets[i];
      if(degree>threshold)heavy++;
      if(!degree)isolates++;
      maxDegree=Math.max(degree,maxDegree);
      offsets[i]=cursor;
      cursor+=degree;
    }
    for(let i=0;i<edges.length;i+=2){
      const a=edges[i],b=edges[i+1];
      ids[offsets[a+1]++]=b;
      ids[offsets[b+1]++]=a;
    }
    const hubs=new Uint32Array(Math.max(1,heavy));
    if(heavy)for(let i=0,j=0;i<n;i++)if(offsets[i+1]-offsets[i]>threshold)hubs[j++]=i;
    const lines=new Uint32Array(Math.max(2,k*2));
    for(let i=0;i<k;i++){
      const base=2*Math.floor((i+.5)*m/k);
      lines[2*i]=edges[base];lines[2*i+1]=edges[base+1];
    }
    let order=null;
    if(reorder){
      const rank=new Uint32Array(n);
      order=new Uint32Array(n);
      let tail=0,head=0;
      for(let root=0;root<n;root++){
        if(rank[root])continue;
        order[tail]=root;rank[root]=++tail;
        while(head<tail){
          const v=order[head++],end=offsets[v+1];
          for(let k=offsets[v];k<end;k++){
            const u=ids[k];
            if(!rank[u]){order[tail]=u;rank[u]=++tail}
          }
        }
      }
      const cols=new Uint32Array(ids.length),rows=new Uint32Array(n+1);
      let j=0;
      for(let i=0;i<n;i++){
        const v=order[i],end=offsets[v+1];
        for(let k=offsets[v];k<end;k++)cols[j++]=rank[ids[k]]-1;
        rows[i+1]=j;
      }
      for(let i=0;i<k*2;i++)lines[i]=rank[lines[i]]-1;
      for(let i=0;i<heavy;i++)hubs[i]=rank[hubs[i]]-1;
      offsets=rows;ids=cols;
    }
    const samples=[];
    for(let t=0;t<neighborhoods;t++){
      const root=k?lines[2*Math.floor((t+.5)*k/neighborhoods)]:m?ids[Math.floor((t+.5)*ids.length/neighborhoods)]:Math.floor((t+.5)*n/neighborhoods);
      const nodes=[root],seen=new Set(nodes),links=[];
      // A bounded fan-out keeps a single large hub from filling the sample.
      for(let i=0;i<nodes.length&&nodes.length<64;i++){
        const u=nodes[i];
        let added=0;
        for(let j=offsets[u];j<offsets[u+1]&&added<3&&nodes.length<64;j++){
          const v=ids[j];
          if(!seen.has(v)){seen.add(v);nodes.push(v);added++}
        }
      }
      for(const u of nodes){
        const linked=new Set();
        for(let j=offsets[u];j<offsets[u+1];j++){
          const v=ids[j];
          if(u<v&&seen.has(v)&&!linked.has(v)){links.push(u,v);linked.add(v)}
        }
      }
      samples.push({nodes,links,root:order?order[root]:root});
    }
    return {offsets,ids,hubs,lines,order,samples,stats:{n,m,heavy,isolates,maxDegree,displayEdges:k,reorder}};
  }

  async function prepare(n,edges,budget,reorder,consume,neighborhoods){
    if(n<1000000||edges.buffer.byteLength>0x7fffffff||typeof Worker==='undefined')return indexGraph(n,edges,budget,reorder,neighborhoods);
    const body='const indexGraph='+indexGraph.toString()+';'+`
      onmessage=({data})=>{
        try{
          const graph=indexGraph(...data);
          postMessage(graph,Object.values(graph).filter(ArrayBuffer.isView).map(x=>x.buffer));
        }catch(e){postMessage({error:e.message})}
      };`;
    const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}));
    const worker=new Worker(url);
    try{
      return await new Promise((resolve,reject)=>{
        worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
        worker.onerror=e=>reject(Error(e.message));
        worker.postMessage([n,edges,budget,reorder,neighborhoods],consume?[edges.buffer]:[]);
      });
    }finally{worker.terminate();URL.revokeObjectURL(url)}
  }

  function kernel(n,w,h,heavy,charge,seedBlock,monochrome) {
    return `
const N=${n}u;
const W=${w}u;
const H=${h}u;
struct Camera { view:vec4f, brush:vec4f, force:vec4f }
@group(0) @binding(0) var<storage,read> src:array<u32>;
@group(0) @binding(1) var<storage,read_write> dst:array<u32>;
@group(0) @binding(2) var<storage,read> rows:array<u32>;
@group(0) @binding(3) var<storage,read> cols:array<u32>;
@group(0) @binding(4) var<storage,read_write> bins:array<atomic<u32>>;
@group(0) @binding(5) var<uniform> cam:Camera;
@group(0) @binding(6) var<storage,read> hubs:array<u32>;
@group(0) @binding(7) var<storage,read_write> visits:array<atomic<u32>>;
@group(0) @binding(8) var<storage,read> image:array<u32>;
@group(0) @binding(9) var<storage,read> lines:array<u32>;

@group(0) @binding(10) var forceImage:texture_storage_2d<rgba16float,write>;
@group(0) @binding(11) var field:texture_2d<f32>;
@group(0) @binding(12) var filterField:sampler;
@compute @workgroup_size(8,8)
fn chargeGrid(@builtin(global_invocation_id) g:vec3u){
  let x=(vec2f(g.xy)+0.5)/24.-1.;
  var f=vec2f(0.);
  const K=min(N,4096u);
  for(var j=0u;j<K;j++){
    let id=j*(N/K)+(j*(N%K))/K;
    let delta=x-unpack2x16snorm(src[id]);
    f+=delta/(dot(delta,delta)+0.0025);
  }
  textureStore(forceImage,vec2i(g.xy),vec4f(f/f32(K)-2.8*x,0.,0.));
}

fn rand(id:u32)->f32 {
  var x=id*747796405u+2891336453u;
  x=((x>>((x>>28u)+4u))^x)*277803737u;
  return f32((x>>22u)^x)*2.32830644e-10;
}
@compute @workgroup_size(256)
fn seed(@builtin(global_invocation_id) g:vec3u){
  let i=g.x+1048576u*g.y;
  if(i>=N){return;}
  let a=rand(2u*i)*6.2831853;
  var p=0.92*sqrt(rand(2u*i+1u))*vec2f(cos(a),sin(a));
  if(${seedBlock}u>0u){
    let g=i/max(1u,${seedBlock}u);
    let angle=rand(g+N)*6.2831853;
    let center=0.74*sqrt(rand(g+2u*N))*vec2f(cos(angle),sin(angle));
    p=p*0.055+center;
  }
  dst[i]=pack2x16snorm(p);
}
fn screen(p:vec2f)->vec2f {
  return (p-cam.view.xy)*cam.view.z+vec2f(f32(W),f32(H))*0.5;
}
fn spring(p:vec2f,j:u32)->vec2f {
  let q=unpack2x16snorm(src[cols[j]]);
  let d=q-p;
  return d*(1.-cam.force.x*inverseSqrt(max(dot(d,d),1e-12)));
}
fn deposit(p:vec2f){
  let pixel=vec2i(floor(screen(p)));
  if(u32(pixel.x)<W && u32(pixel.y)<H){
    atomicAdd(&bins[u32(pixel.y)*W+u32(pixel.x)],1u);
  }
}
@compute @workgroup_size(256)
fn recount(@builtin(global_invocation_id) g:vec3u){
  let i=g.x+1048576u*g.y;
  if(i<N){deposit(unpack2x16snorm(src[i]));}
}
fn integrate(i:u32,p:vec2f,f:vec2f,degree:u32){
  var a=f/f32(max(1u,degree));
  ${charge?'a+=f32('+charge+')*textureSampleLevel(field,filterField,0.5*p+0.5,0.).xy;':''}
  if(cam.brush.w!=0.){
    let d=p-cam.brush.xy;
    a+=d*max(0.,1.-dot(d,d)*cam.brush.z)*cam.brush.w;
  }
  let prev=unpack2x16snorm(dst[i]);
  let q=p+(p-prev)*cam.force.z+a*cam.force.y;
  dst[i]=pack2x16snorm(q);
  deposit(p);
  if(cam.view.w>0.){atomicAdd(&visits[i%65536u],degree);}
}
@compute @workgroup_size(256)
fn update(@builtin(global_invocation_id) g:vec3u){
  let i=g.x+1048576u*g.y;
  if(i>=N){return;}
  let lo=rows[i];let hi=rows[i+1u];
  if(hi-lo>${threshold}u){return;}
  let p=unpack2x16snorm(src[i]);
  var f=vec2f(0.);
  if(lo<hi){f+=spring(p,lo);}
  if(lo+1u<hi){f+=spring(p,lo+1u);}
  if(lo+2u<hi){f+=spring(p,lo+2u);}
  if(lo+3u<hi){f+=spring(p,lo+3u);}
  for(var j=lo+4u;j<hi;j++){f+=spring(p,j);}
  integrate(i,p,f,hi-lo);
}
var<workgroup> partial:array<vec2f,64>;
@compute @workgroup_size(64)
fn hub(@builtin(workgroup_id) g:vec3u,@builtin(local_invocation_index) t:u32){
  let k=g.x+4096u*g.y;
  if(k>=${heavy}u){return;}
  let i=hubs[k];
  let p=unpack2x16snorm(src[i]);
  let lo=rows[i];let hi=rows[i+1u];
  var f=vec2f(0.);
  for(var j=lo+t;j<hi;j+=64u){f+=spring(p,j);}
  partial[t]=f;
  workgroupBarrier();
  for(var stride=32u;stride>0u;stride>>=1u){
    if(t<stride){partial[t]+=partial[t+stride];}
    workgroupBarrier();
  }
  if(t==0u){integrate(i,p,partial[0],hi-lo);}
}
@vertex fn full(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u),select(-1.,3.,i==2u),0.,1.);
}
@fragment fn color(@builtin(position) xy:vec4f)->@location(0) vec4f{
  ${monochrome?`
  let count=image[u32(xy.y)*W+u32(xy.x)];
  if(count==0u){discard;}
  let full=max(1.,2.*f32(N)/(cam.view.z*cam.view.z));
  let gray=0.82*(1.-min(1.,f32(count)/full));
  return vec4f(vec3f(gray),1.);`:`
  let t=log2(1.+f32(image[u32(xy.y)*W+u32(xy.x)]));
  let cold=vec3f(0.013,0.026,0.071);
  let blue=vec3f(0.08,0.28,0.72);
  let mint=vec3f(0.14,0.88,0.9);
  let k=clamp(log2(f32(N)/(f32(W)*f32(H))+1.),0.,7.);
  let local=clamp((t-k+0.5)/4.8,0.,1.);
  let low=mix(cold,vec3f(0.17,0.28,0.77),smoothstep(0.,k+1.,t));
  let high=mix(blue,mint,smoothstep(0.,0.62,local));
  let ink=mix(low,high,smoothstep(0.,0.36,local));
  let tint=mix(ink,vec3f(1.,0.86,0.59),smoothstep(0.45,1.,local));
  return vec4f(select(cold,max(vec3f(0.06,0.17,0.38),tint),t>0.),1.);`}
}
struct Dot { @builtin(position) pos:vec4f, @location(0) uv:vec2f }
@vertex fn point(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->Dot{
  let uv=vec2f(f32(i%2u),f32(i/2u))*2.-1.;
  let p=(screen(unpack2x16snorm(src[lines[j]]))+uv*5.)/vec2f(f32(W),f32(H));
  return Dot(vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.),uv);
}
@fragment fn dotInk(in:Dot)->@location(0) vec4f {
  if(dot(in.uv,in.uv)>1.){discard;}
  return vec4f(vec3f(0.08),1.);
}
@fragment fn linkInk()->@location(0) vec4f {return vec4f(vec3f(0.43),1.);}
@vertex fn branch(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  let p=screen(unpack2x16snorm(src[lines[i]]))/vec2f(f32(W),f32(H));
  return vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.);
}
@fragment fn line()->@location(0) vec4f {return ${monochrome?'vec4f(vec3f(1.-cam.force.w),1.)':'vec4f(0.45,0.8,1.,cam.force.w)'};}
`;
  }
  async function networkGPU(canvas,n,edges,opt={}) {
    if(!canvas?.getContext || !Number.isInteger(canvas.width) || !Number.isInteger(canvas.height) ||
       canvas.width<1 || canvas.height<1)throw TypeError('Expected a sized canvas');
    if(!Number.isSafeInteger(n)||n<1||n>200000000)throw RangeError('Expected 1 to 200,000,000 nodes');
    if(!(edges instanceof Uint32Array)||edges.length%2)throw TypeError('Expected Uint32Array endpoint pairs');
    if(opt.consume && opt.positions?.buffer===edges.buffer)throw TypeError('Cannot transfer a buffer shared with positions');
    const w=canvas.width,h=canvas.height;
    const {positions,monochrome=false,edgeBudget=32768,rest=0.03,rate=0.14,damping=0.82,opacity=0.035,charge=0.018,seedBlock=0}=opt;
    if(!Number.isInteger(seedBlock)||seedBlock<0||seedBlock>200000000)throw RangeError('Invalid seed block');
    if(![rest,rate,damping,opacity,charge].every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw RangeError('Invalid force or opacity');
    if(positions&&(!(positions instanceof Float32Array)||positions.length!==n*2))throw TypeError('Expected Float32Array of xy pairs');
    const adapter=await globalThis.navigator?.gpu?.requestAdapter({powerPreference:'high-performance'});
    if(!adapter)throw Error('WebGPU unavailable');
    const limit=Math.max(4*(n+1),edges.byteLength,4*w*h,262144);
    const keys=['maxBufferSize','maxStorageBufferBindingSize'];
    if(keys.some(k=>adapter.limits[k]<limit))throw Error('WebGPU needs '+limit+' bytes per storage binding');
    const begin=performance.now();
    let long=0,examined=0;
    for(let j=0;j<edges.length;j+=2*Math.max(1,Math.floor(edges.length/8192))){
      if(Math.abs(edges[j]-edges[j+1])>65536)long++;
      examined++;
    }
    const reorder=opt.reorder??(n>=1000000 && long>.25*examined);
    let graph=await prepare(n,edges,edgeBudget,reorder,opt.consume===true,opt.neighborhoods??0);
    const {order,samples}=graph;
    const stats={...graph.stats,indexMs:performance.now()-begin};
    const device=await adapter.requestDevice({requiredLimits:Object.fromEntries(keys.map(k=>[k,limit]))});
    let failure,closed=false;
    function assertOpen(){
      if(closed)throw Error('Network destroyed');
      if(failure)throw failure;
    }
    device.onuncapturederror=e=>{failure=e.error};
    device.lost.then(e=>{failure=Error(e.message||'GPU lost')});
    const queue=device.queue;
    try{
      device.pushErrorScope('out-of-memory');
      device.pushErrorScope('validation');
      const ctx=canvas.getContext('webgpu');
      if(!ctx)throw Error('Canvas cannot provide a WebGPU context');
      const format=navigator.gpu.getPreferredCanvasFormat();
      ctx.configure({device,format,alphaMode:'opaque'});
      const B=GPUBufferUsage;
      const alloc=(size,usage=B.STORAGE|B.COPY_SRC|B.COPY_DST)=>device.createBuffer({size,usage});
      async function uploadLarge(data){
        if(data.byteLength>0x7fffffff){
          const b=alloc(data.byteLength,B.STORAGE|B.COPY_DST);
          const chunk=16*1024*1024;
          for(let i=0;i<data.length;i+=chunk){
            queue.writeBuffer(b,i*4,data.subarray(i,i+chunk));
            await queue.onSubmittedWorkDone();
          }
          return b;
        }
        return upload(data);
      }
      function upload(data){
        const b=device.createBuffer({size:data.byteLength,usage:B.STORAGE,mappedAtCreation:true});
        new Uint32Array(b.getMappedRange()).set(data);
        b.unmap();return b;
      }
      const rows=upload(graph.offsets),cols=await uploadLarge(graph.ids),hubs=upload(graph.hubs),lines=await uploadLarge(graph.lines);
      graph=null;
      const state=[alloc(n*4),alloc(n*4)],bins=alloc(w*h*4),visits=alloc(262144),params=alloc(48,B.UNIFORM|B.COPY_DST);
      const module=device.createShaderModule({code:kernel(n,w,h,stats.heavy,charge,seedBlock,monochrome)});
      const errors=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error');
      if(errors.length)throw Error(errors.map(m=>m.lineNum+' '+m.message).join('\n'));
      const compute=entryPoint=>device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint}});
      const render=(vert,frag,topology,blend)=>device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:vert},primitive:{topology},
        fragment:{module,entryPoint:frag,targets:[{format,blend}]}});
      const [recount,points,links,seed,step,hub,fill,draw]=await Promise.all([
        compute('recount'),samples.length&&render('point','dotInk','triangle-strip'),samples.length&&render('branch','linkInk','line-list'),compute('seed'),compute('update'),stats.heavy?compute('hub'):null,
        render('full','color','triangle-list'),render('branch','line','line-list',{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{}})]);
      const group=(pipe,map)=>device.createBindGroup({layout:pipe.getBindGroupLayout(0),
        entries:Object.entries(map).map(([k,buffer])=>({binding:Number(k),resource:Number(k)>=10?buffer:{buffer}}))});
      const storage=state.map((s,i)=>({0:s,1:state[1-i],2:rows,3:cols,4:bins,5:params,7:visits}));
      let fieldPass,fieldGroups;
      if(charge){
        const field=device.createTexture({size:[48,48],format:'rgba16float',
          usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING}).createView();
        const sampler=device.createSampler({magFilter:'linear',minFilter:'linear'});
        fieldPass=await compute('chargeGrid');
        fieldGroups=state.map(s=>group(fieldPass,{0:s,10:field}));
        for(const config of storage)Object.assign(config,{11:field,12:sampler});
      }
      const groups=storage.map(map=>group(step,map));
      const big=hub&&storage.map(map=>group(hub,{...map,6:hubs}));
      const countGroups=state.map(s=>group(recount,{0:s,4:bins,5:params}));
      const detail=samples.map(({nodes,links:edges,root})=>{
        const vertices=upload(new Uint32Array(nodes)),pairs=edges.length&&upload(new Uint32Array(edges));
        const bind=(pipe,buf)=>state.map(s=>group(pipe,{0:s,5:params,9:buf}));
        return {root,nodes,edgeCount:edges.length/2,dots:bind(points,vertices),lines:pairs&&bind(links,pairs)};
      });
      const branches=state.map(s=>group(draw,{0:s,5:params,9:lines}));
      const pixels=group(fill,monochrome?{5:params,8:bins}:{8:bins});
      const dispatch=pass=>pass.dispatchWorkgroups(Math.min(4096,Math.ceil(n/256)),Math.ceil(n/1048576));
      const enc=device.createCommandEncoder();
      if(positions){
        const tmp=new Int16Array(Math.min(n,1048576)*2);
        for(let i=0;i<positions.length;i+=tmp.length){
          const count=Math.min(tmp.length,positions.length-i);
          for(let j=0;j<count;j++){
            const v=positions[order?2*order[(i+j)>>1]+(j&1):i+j];
            if(!(Math.abs(v)<=1))throw RangeError('Initial coordinates must be in [-1,1]');
            tmp[j]=Math.round(v*32767);
          }
          queue.writeBuffer(state[0],2*i,tmp,0,count);
        }
      }else{
        const pass=enc.beginComputePass();
        pass.setPipeline(seed);pass.setBindGroup(0,group(seed,{1:state[0]}));
        dispatch(pass);pass.end();
      }
      enc.copyBufferToBuffer(state[0],0,state[1],0,n*4);
      queue.submit([enc.finish()]);
      const bad=await device.popErrorScope(),oom=await device.popErrorScope();
      if(bad||oom)throw bad||oom;
      await queue.onSubmittedWorkDone();
      let frame=0,pending,tail;
      const camera=new Float32Array([0,0,Math.min(w,h)*.48,0,0,0,0,0,rest,rate,damping,opacity]);
      let selected=null;
      function select(index){
        assertOpen();
        if(index!==null&&!detail[index])throw RangeError('Unknown neighborhood');
        selected=index===null?null:detail[index];
      }
      async function fit(){
        assertOpen();
        if(!selected){camera.set([0,0,Math.min(w,h)*.48]);return}
        const part=selected,bytes=part.nodes.length*4;
        const staging=alloc(bytes,B.COPY_DST|B.MAP_READ);
        try{
          const enc=device.createCommandEncoder(),src=state[frame%2];
          part.nodes.forEach((v,i)=>enc.copyBufferToBuffer(src,4*v,staging,4*i,4));
          queue.submit([enc.finish()]);
          await staging.mapAsync(GPUMapMode.READ);
          const xy=new Int16Array(staging.getMappedRange());
          let xmin=1,ymin=1,xmax=-1,ymax=-1;
          for(let i=0;i<xy.length;i+=2){
            const x=xy[i]/32767,y=xy[i+1]/32767;
            xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);
            ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
          }
          if(part===selected)camera.set([(xmin+xmax)/2,(ymin+ymax)/2,Math.min(160000,.82*w/(xmax-xmin),.82*h/(ymax-ymin))]);
        }finally{staging.destroy()}
      }
      function tick(audit=false,advance=true,paintFrame=true){
        assertOpen();
        const enc=device.createCommandEncoder(),side=frame%2;
        camera[3]=Number(audit);
        queue.writeBuffer(params,0,camera);
        enc.clearBuffer(bins);
        if(audit)enc.clearBuffer(visits);
        const pass=enc.beginComputePass();
        if(!advance){
          if(!selected){
            pass.setPipeline(recount);pass.setBindGroup(0,countGroups[side]);dispatch(pass);
          }
        }else{
          if(fieldPass){
            pass.setPipeline(fieldPass);pass.setBindGroup(0,fieldGroups[side]);pass.dispatchWorkgroups(6,6);
          }
          pass.setPipeline(step);pass.setBindGroup(0,groups[side]);dispatch(pass);
          if(hub){
            pass.setPipeline(hub);pass.setBindGroup(0,big[side]);
            pass.dispatchWorkgroups(Math.min(4096,stats.heavy),Math.ceil(stats.heavy/4096));
          }
        }
        pass.end();
        if(!paintFrame){queue.submit([enc.finish()]);if(advance)frame++;return}
        const paint=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[1,1,1,1]}]});
        if(selected){
          if(selected.edgeCount){
            paint.setPipeline(links);paint.setBindGroup(0,selected.lines[side]);paint.draw(selected.edgeCount*2);
          }
          paint.setPipeline(points);paint.setBindGroup(0,selected.dots[side]);paint.draw(4,selected.nodes.length);
        }else{
          const nodes=()=>{paint.setPipeline(fill);paint.setBindGroup(0,pixels);paint.draw(3)};
          if(!monochrome)nodes();
          if(stats.displayEdges){
            paint.setPipeline(draw);paint.setBindGroup(0,branches[side]);paint.draw(stats.displayEdges*2);
          }
          if(monochrome)nodes();
        }
        paint.end();queue.submit([enc.finish()]);if(advance)frame++;
      }
      async function read(buffer,size){
        const staging=alloc(size,B.COPY_DST|B.MAP_READ);
        try{
          const enc=device.createCommandEncoder();
          enc.copyBufferToBuffer(buffer,0,staging,0,size);
          queue.submit([enc.finish()]);
          await staging.mapAsync(GPUMapMode.READ);
          return staging.getMappedRange().slice(0);
        }finally{staging.destroy()}
      }
      async function audit(){
        tick(true);
        const mass=new Uint32Array(await read(bins,w*h*4));
        const counts=new Uint32Array(await read(visits,262144));
        const blocks=Math.ceil(n/64);
        const totals=alloc(blocks*8);
        const mod=device.createShaderModule({code:`
          @group(0) @binding(0) var<storage,read> a:array<u32>;
          @group(0) @binding(1) var<storage,read> b:array<u32>;
          @group(0) @binding(2) var<storage,read_write> out:array<vec2u>;
          @compute @workgroup_size(256) fn compare(@builtin(global_invocation_id) id:vec3u){
            if(id.x>=${blocks}u){return;}
            var moved=0u;var border=0u;
            for(var j=0u;j<64u;j++){
              let i=id.x+j*${blocks}u;
              if(i<${n}u){
                if(a[i]!=b[i]){moved++;}
                if(any(abs(unpack2x16snorm(a[i]))>=vec2f(1.))){border++;}
              }
            }
            out[id.x]=vec2u(moved,border);
          }`});
        const check=await device.createComputePipelineAsync({layout:'auto',compute:{module:mod,entryPoint:'compare'}});
        const enc=device.createCommandEncoder(),pass=enc.beginComputePass();
        pass.setPipeline(check);pass.setBindGroup(0,group(check,{0:state[frame%2],1:state[1-frame%2],2:totals}));
        pass.dispatchWorkgroups(Math.ceil(blocks/256));pass.end();queue.submit([enc.finish()]);
        const values=new Uint32Array(await read(totals,blocks*8));
        totals.destroy();
        let moved=0,border=0,occupied=0,peak=0;
        for(let i=0;i<values.length;i+=2){moved+=values[i];border+=values[i+1]}
        for(const v of mass){if(v)occupied++;peak=Math.max(peak,v)}
        if(failure)throw failure;
        return {frame,mass:mass.reduce((x,y)=>x+y,0),incidences:counts.reduce((x,y)=>x+y,0),occupied,peak,moved,border};
      }
      async function paced(cb,paintFrame=true,advance=true){
        await pending;
        tick(false,advance,paintFrame);
        pending=tail;
        tail=queue.onSubmittedWorkDone();
        if(cb)tail.then(cb);
      }
      async function positionsAt(count){
        assertOpen();
        if(!Number.isInteger(count)||count<1||count>n)throw RangeError('Invalid sample size');
        const xy=new Int16Array(await read(state[frame%2],4*(order?n:count)));
        if(!order)return Float32Array.from(xy,x=>x/32767);
        const out=new Float32Array(count*2);
        for(let i=0;i<n;i++){
          const id=order[i];
          if(id<count){out[id*2]=xy[i*2]/32767;out[id*2+1]=xy[i*2+1]/32767}
        }
        return out;
      }
      return {camera,tick,audit,frame:paced,redrawFrame:cb=>paced(cb,true,false),step:()=>paced(undefined,false),positionsAt,select,fit,redraw:()=>tick(false,false),
        neighborhoods:detail.map(p=>({root:p.root,nodes:p.nodes.length,edges:p.edgeCount})),
        done:async()=>{assertOpen();await queue.onSubmittedWorkDone();assertOpen()},
        destroy(){if(!closed){closed=true;device.onuncapturederror=null;ctx.unconfigure?.();device.destroy()}},
        info:{...stats,w,h,monochrome,queueDepth:2,vendor:adapter.info.vendor,arch:adapter.info.architecture,rest,rate,damping,opacity,charge,seedBlock}};
    }catch(e){device.destroy();throw e}
  }
  Tenra.indexGraph=indexGraph;
  Tenra.networkGPU=networkGPU;
})(window.Tenra);
