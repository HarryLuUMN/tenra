(function(){
'use strict';
function shader(n,G,cutoff,theta,audit) {
  const wide=Number(G<=cutoff);
  let levels='', walk='', offset=0;
  for(let g=G;g>=2;g/=2) {
    const parent=offset+g*g;
    if(g>2) levels+=`
@compute @workgroup_size(128)
fn up${g}(@builtin(global_invocation_id) id:vec3u) {
  let i=id.x;
  if(i>=${g*g/4}u){return;}
  let a=${offset}u+2*(i%${g/2}u)+(i/${g/2}u)*${2*g}u;
  cells[${parent}u+i]=cells[a]+cells[a+1]+cells[a+${g}u]+cells[a+${g+1}u];
}`;
    const parentRadius=Number(g/2<=cutoff);
    // The parent neighborhood spans either 2 or 6 columns. Expand the
    // horizontal taps, keeping the original row-major accumulation order.
    if(g!==2 || g>cutoff){
      const lo=-2*parentRadius, hi=1+2*parentRadius;
      let row='';
      for(let dx=lo;dx<=hi;dx++){
        const tests=[];
        if(dx<0)tests.push('x>=0');
        if(dx>1)tests.push('x<'+g);
        if(g<=cutoff){
          if(dx===0||dx===1)tests.push('abs(y-c.y)>1');
          else if(dx===-1||dx===2)tests.push('(abs(y-c.y)>1||abs(x-c.x)>1)');
        }else if(dx===0||dx===1)tests.push('(y!=c.y||x!=c.x)');
        row+=`
        {
          let x=start.x+(${dx});
          if(${tests.join('&&')||'true'}){
            let s=cells[${offset}+y*${g}+x];
            let delta=p-s.xy/max(1.0,s.z);
            rep+=delta*(s.z/max(dot(delta,delta),1e-12));
          }
        }`;
      }
      walk+=`
  {
    let c=home/${G/g};
    let start=(c/2)*2;
    for(var y=max(0,start.y+(${lo}));y<=min(${g-1},start.y+${hi});y++){
      ${row}
    }
  }`;
    }
    offset=parent;
  }
  const bh=`
  let span=vec2f(f32(atomicLoad(&box.xmax)-atomicLoad(&box.xmin)),f32(atomicLoad(&box.ymax)-atomicLoad(&box.ymin)))/65536.;
  let side=max(span.x,span.y);
  var g=2;
  var cell=vec2i(0);
  loop {
    let index=cell.y*g+cell.x;
    let s=cells[(G*G-g*g)*4/3+index];
    let delta=p-s.xy/max(1.,s.z);
    let width=side/f32(g);
    if(s.z>0.){
      if(any(cell!=home/(G/g)) && width*width<${theta*theta}*dot(delta,delta)){
        rep+=delta*(s.z/max(dot(delta,delta),1e-12));
      }else if(g<G){
        g*=2;cell*=2;continue;
      }else{
        var h=atomicLoad(&heads[index]);
        while(h>0u){
          let d=p-pos[h-1];
          rep+=d/max(dot(d,d),1e-12);
          h=links[h-1];
        }
      }
    }
    while(all((cell & vec2i(1))==vec2i(1))){
      cell/=2;g/=2;
    }
    if(g==1){break;}
    cell+=select(vec2i(1,0),vec2i(-1,1),(cell.x & 1)==1);
  }`;
  return `
const N=${n}u;
const G=${G};
struct Box { xmin:atomic<i32>, ymin:atomic<i32>, xmax:atomic<i32>, ymax:atomic<i32> }
@group(0) @binding(0) var<storage,read> pos:array<vec2f>;
@group(0) @binding(1) var<storage,read_write> outpos:array<vec2f>;
@group(0) @binding(2) var<storage,read> csr:array<u32>;
@group(0) @binding(3) var<storage,read_write> heads:array<atomic<u32>>;
@group(0) @binding(4) var<storage,read_write> links:array<u32>;
@group(0) @binding(5) var<storage,read_write> cells:array<vec4f>;
@group(0) @binding(6) var<storage,read_write> box:Box;
${audit?'@group(0) @binding(7) var<storage,read_write> check:array<vec2f>;':''}
@group(0) @binding(8) var<uniform> temp:vec4f;
fn coord(p:vec2f)->vec2i{
  let lo=vec2f(f32(atomicLoad(&box.xmin)),f32(atomicLoad(&box.ymin)));
  let hi=vec2f(f32(atomicLoad(&box.xmax)),f32(atomicLoad(&box.ymax)));
  return clamp(vec2i((p*65536.-lo)*f32(G)/max(hi-lo,vec2f(1.))),vec2i(0),vec2i(G-1));
}
@compute @workgroup_size(128)
fn reset(@builtin(global_invocation_id) id:vec3u){
  atomicStore(&heads[id.x],0u);
  if(id.x==0u){
    atomicStore(&box.xmin,2147483647);atomicStore(&box.ymin,2147483647);
    atomicStore(&box.xmax,-2147483647);atomicStore(&box.ymax,-2147483647);
  }
}
@compute @workgroup_size(128)
fn bounds(@builtin(global_invocation_id) id:vec3u){
  // Each invocation performs a local reduction before touching the global box.
  let start=id.x*8;
  if(start>=N){return;}
  var lo=pos[start];
  var hi=lo;
  for(var j=1u;j<8u;j++){
    let p=pos[min(N-1,start+j)];
    lo=min(lo,p);hi=max(hi,p);
  }
  let q=vec2i(lo*65536.);
  let m=vec2i(hi*65536.);
  atomicMin(&box.xmin,q.x);atomicMin(&box.ymin,q.y);
  atomicMax(&box.xmax,m.x);atomicMax(&box.ymax,m.y);
}
@compute @workgroup_size(128)
fn scatter(@builtin(global_invocation_id) id:vec3u){
  let i=id.x;if(i>=N){return;}
  let c=coord(pos[i]);
  links[i]=atomicExchange(&heads[c.y*G+c.x],i+1);
}
@compute @workgroup_size(128)
fn sum(@builtin(global_invocation_id) id:vec3u){
  var h=atomicLoad(&heads[id.x]);
  var s=vec4f(0.);
  while(h>0u){s+=vec4f(pos[h-1],1.,0.);h=links[h-1];}
  cells[id.x]=s;
}
${levels}
@compute @workgroup_size(128)
fn stepFR(@builtin(global_invocation_id) id:vec3u){
  let i=id.x;if(i>=N){return;}
  let p=pos[i];let home=coord(p);
  var rep=vec2f(0.);
  ${theta ? bh : `for(var y=max(0,home.y-${wide});y<=min(G-1,home.y+${wide});y++){
    for(var x=max(0,home.x-${wide});x<=min(G-1,home.x+${wide});x++){
      var h=atomicLoad(&heads[y*G+x]);
      while(h>0u){
        let d=p-pos[h-1];
        rep+=d/max(dot(d,d),1e-12);
        h=links[h-1];
      }
    }
  }
  ${walk}`}
  ${audit?'check[i]=rep;':''}
  var attr=vec2f(0.);
  ${audit?'var count=0u;':''}
  var j=csr[i];
  let end=csr[i+1];
  // Issue independent gathers together. Sum in CSR order, then handle the tail.
  for(;j+4u<=end;j+=4u){
    ${audit?'count+=4u;':''}
    ${Array.from({length:4},(_,i)=>`let d${i}=pos[csr[N+1+j+${i}u]]-p;`).join('\n    ')}
    ${Array.from({length:4},(_,i)=>`attr+=d${i}*length(d${i});`).join('\n    ')}
  }
  for(;j<end;j++){
    ${audit?'count++;':''}
    let d=pos[csr[N+1+j]]-p;
    attr+=d*length(d);
  }
  ${audit?'check[N+i]+=vec2f(1.,f32(count));':''}
  let k=inverseSqrt(f32(N));
  let force=rep*k*k+attr/k;
  outpos[i]=p+force*min(1.,temp.x/max(length(force),1e-12));
}`;
}

async function prepare(device,n,csr,G,wide,seed,theta,allocated,audit=true){
  const B=GPUBufferUsage,q=device.queue;
  function buf(size,usage=B.STORAGE|B.COPY_DST|B.COPY_SRC){
    const b=device.createBuffer({size,usage});allocated.push(b);return b;
  }
  const xy=[buf(n*8),buf(n*8)],graph=buf(csr.byteLength),heads=buf(G*G*4),links=buf(n*4);
  const cells=buf(G*G*24),box=buf(16),check=audit?buf(n*16):null,temp=buf(16,B.UNIFORM|B.COPY_DST);
  const read=buf(n*(audit?32:8),B.MAP_READ|B.COPY_DST);
  let state=seed;
  const init=new Float32Array(n*2);
  for(let i=0;i<init.length;i++){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    init[i]=state/4294967296;
  }
  q.writeBuffer(graph,0,csr);
  const module=device.createShaderModule({code:shader(n,G,wide,theta||0,audit)});
  const errors=(await module.getCompilationInfo()).messages.filter(e=>e.type==='error');
  if(errors.length)throw Error(errors.map(e=>e.lineNum+' '+e.message).join('\n'));
  const layout=device.createBindGroupLayout({entries:Array.from({length:9},(_,binding)=>({
    binding,visibility:GPUShaderStage.COMPUTE,buffer:{type:binding===8?'uniform':[0,2].includes(binding)?'read-only-storage':'storage'}
  })).filter(e=>audit||e.binding!==7)});
  const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[layout]});
  const groups=xy.map((p,i)=>device.createBindGroup({layout,entries:[p,xy[1-i],graph,heads,links,cells,box,check,temp].map((buffer,binding)=>({binding,resource:{buffer}})).filter(e=>e.resource.buffer)}));
  const jobs=[['reset',G*G],['bounds',Math.ceil(n/8)],['scatter',n],['sum',G*G]];
  // With a one-cell radius, every cell at 2×2 is already covered.
  for(let g=G;g>(theta||wide<2?2:4);g/=2)jobs.push(['up'+g,g*g/4]);
  jobs.push(['stepFR',n]);
  const pipes=await Promise.all(jobs.map(async([entryPoint,size])=>[await device.createComputePipelineAsync({
    layout:pipelineLayout,compute:{module,entryPoint}}),Math.ceil(size/128)]));
  const uniform=new Float32Array(4);
  function batch(count,temperature,source=0){
    uniform[0]=temperature;
    q.writeBuffer(temp,0,uniform);
    const enc=device.createCommandEncoder(),pass=enc.beginComputePass();
    for(let i=0;i<count;i++){
      pass.setBindGroup(0,groups[(source+i)%2]);
      for(let j=0;j<pipes.length;j++){pass.setPipeline(pipes[j][0]);pass.dispatchWorkgroups(pipes[j][1]);}
    }
    pass.end();q.submit([enc.finish()]);
  }

  return {batch,xy,init,check,read};
}
window.TenraGrid={prepare};
})();
