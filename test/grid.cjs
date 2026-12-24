// Exercise production and audit preparation through the public API. This fake
// device records inputs and command order. It does not execute WGSL or time GPU work.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
function load(root){
  const window={LargeGraphsForce:{}};
  const navigator={gpu:{requestAdapter:async()=>({requestDevice:async()=>device})}};
  for(const file of ['grid','tenra']){
    const src=fs.readFileSync(path.join(root,'assets',file+'.js'),'utf8');
    const init=new Function('window','navigator','GPUBufferUsage','GPUShaderStage','GPUMapMode',src);
    init(window,navigator,{UNIFORM:1,COPY_DST:2,COPY_SRC:4,STORAGE:8,MAP_READ:16},{COMPUTE:1},{READ:1});
  }
  return window;
}
let trace,device;
function reset(){
  trace={groups:[],dispatch:[],uniforms:[],bytes:0};
  let group,pipe,out;
  const noop=()=>{};
  device={
    limits:{maxStorageBufferBindingSize:134217728},
    pushErrorScope:noop,popErrorScope:noop,destroy:noop,
    queue:{
      writeBuffer(b,o,a){
        if(a instanceof Uint32Array)trace.csr=a;
        else if(b.usage&1)trace.uniforms.push(a[0]);
        else trace.init=a;
      },submit:noop
    },
    createBuffer({size,usage}){
      trace.bytes+=size;
      return {usage,size,destroy:noop,mapAsync:noop,unmap:noop,getMappedRange:()=>out};
    },
    createShaderModule({code}){
      trace.shader=code;
      return {getCompilationInfo:async()=>({messages:[]})};
    },
    createBindGroupLayout({entries}){return entries.map(e=>e.binding)},
    createPipelineLayout:noop,
    createBindGroup({layout,entries}){
      assert.deepEqual(layout,entries.map(e=>e.binding));
      assert.ok(entries.every(e=>e.resource.buffer));
      trace.bindings=layout;
      return entries[0].resource.buffer;
    },
    createComputePipelineAsync:async({compute})=>compute.entryPoint,
    createCommandEncoder(){
      return {
        beginComputePass:()=>({
          setBindGroup(_,b){group=b;trace.groups.push(group)},
          setPipeline(p){pipe=p},dispatchWorkgroups(s){trace.dispatch.push([pipe,s])},end:noop
        }),
        copyBufferToBuffer(b){trace.final=b;out=trace.init.buffer},finish:noop
      };
    }
  };
}
function referenceCSR(n,edges){
  const rows=Array.from({length:n},()=>[]);
  for(let i=0;i<edges.length;i+=2){
    const a=edges[i],b=edges[i+1];
    rows[a].push(b);rows[b].push(a);
  }
  let count=0;
  return Uint32Array.from([0,...rows.map(r=>count+=r.length),...rows.flat()]);
}
const current=load(path.join(__dirname,'..'));
async function test(){
  for(const [n,pairs] of [[1,[]],[8,[3,6,3,6,0,0,3,4,7,7,2,6]],[257,Array.from({length:1024},(_,i)=>i*i%257)]]){
    const edges=Uint32Array.from(pairs),seed=-123;
    reset();
    const xy=await current.Tenra.layoutGPU(n,edges,{steps:23,seed});
    assert.deepEqual(trace.csr,referenceCSR(n,pairs));
    let st=seed;
    const expected=Float32Array.from({length:n*2},()=>((st=(Math.imul(1664525,st)+1013904223)>>>0)/4294967296));
    assert.deepEqual(xy,expected);
    assert.equal(trace.dispatch.length,23*11);
    assert.equal(trace.groups.length,23);
    assert.equal(trace.groups[0],trace.groups[20]);
    assert.equal(trace.final,trace.groups[1]);
    assert.notEqual(trace.groups[0],trace.groups[1]);
    assert.deepEqual(trace.uniforms,[Math.fround(.02),Math.fround(.02*Math.pow(.005,20/23))]);
    assert.ok(!trace.shader.includes('check[')&&!trace.bindings.includes(7));
    const bytes=trace.bytes;
    reset();
    const {check}=await current.TenraGrid.prepare(device,n,referenceCSR(n,pairs),256,32,seed,0,[]);
    assert.equal(check.size,16*n);
    assert.ok(trace.shader.includes('check[N+i]')&&trace.bindings.includes(7));
    assert.equal(trace.bytes-bytes,n*40);
  }
  await assert.rejects(current.Tenra.layoutGPU(1,new Uint32Array([1,0])),RangeError);
  // Eight vertices per bounds invocation, 128 invocations per workgroup.
  // A partial final workgroup must cover the last vertex as well.
  for(const [n,cutoff,theta] of [[1024,32,0],[1025,256,0],[1025,0,2],[1025,0,0]]){
    reset();
    const {batch}=await current.TenraGrid.prepare(device,n,new Uint32Array(n+1),256,cutoff,42,theta,[]);
    batch(1,.02);
    assert.deepEqual(trace.dispatch.slice(0,4),[
      ['reset',512],['bounds',Math.ceil(n/1024)],['scatter',Math.ceil(n/128)],['sum',512]
    ]);
    const levels=['up256','up128','up64','up32','up16','up8'];
    // Only the narrowest cutoff and Barnes–Hut need the 2×2 root cells.
    if(theta||cutoff<2)levels.push('up4');
    assert.deepEqual(trace.dispatch.slice(4).map(([name])=>name),[...levels,'stepFR']);
  }
  console.log('WebGPU CSR, seed replay, command order and audit buffers passed');
}
async function compare(base){
  const previous=load(base);
  for(const [n,m] of [[50000,100000],[250000,500000],[1000000,2000000]]){
    const edges=new Uint32Array(2*m);
    let s=42;
    for(let j=0;j<m;j++){
      edges[2*j]=j%n;
      edges[2*j+1]=((s=(Math.imul(s,1664525)+1013904223)>>>0)%n);
    }
    const times=[[],[]],versions=[previous,current];
    let csr;
    for(let run=-3;run<10;run++)for(const i of [run&1,1-(run&1)]){
      reset();
      const start=performance.now();
      await versions[i].Tenra.layoutGPU(n,edges,{steps:1});
      const duration=performance.now()-start;
      if(run>=0)times[i].push(duration);
      if(run===-3){
        if(csr)assert.deepEqual(trace.csr,csr);
        csr=trace.csr;
      }
    }
    const median=times.map(row=>{const s=row.slice().sort((a,b)=>a-b);return (s[4]+s[5])/2});
    console.log(JSON.stringify({n,m,median,speedup:median[0]/median[1],times}));
  }
}
test().then(()=>process.argv[2]&&compare(process.argv[2])).catch(err=>{console.error(err);process.exitCode=1});
