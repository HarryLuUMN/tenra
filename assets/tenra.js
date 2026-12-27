(function(){
  'use strict';
  const active=new WeakMap();
  function render(id,positions,edges,options={}){
    const root=typeof id==='string'?document.getElementById(id):id;
    if(!root)throw new Error('Missing graph container: '+id);
    if(root.clientWidth<=72||root.clientHeight<=72)throw new RangeError('Provide a visible container larger than 72px in each dimension');
    const stage=document.createElement('div');
    stage.className='large-graphs-jl-stage';
    stage.style.cssText='position:relative;width:100%;height:100%;overflow:hidden';
    const previous=active.get(root);
    root.prepend(stage);
    let view;
    try{
      view=window.LargeGraphsOffline.renderBuffers(root,positions,edges,options);
      if(!view?.setCamera || (options.simulation&&!view.motion))
        throw new Error('Unsupported canvas configuration. Try a smaller viewport or enable WebGL2.');
    }catch(error){stage.remove();throw error;}
    previous?.destroy();
    const dispose=view.dispose;
    let destroyed=false;
    view.destroy=()=>{
      if(destroyed)return;
      destroyed=true;
      dispose?.();
      view.motion?.stop();
      stage.remove();
      if(active.get(root)===view)active.delete(root);
    };
    active.set(root,view);
    return view;
  }

  function adjacency(n,edges){
    if(!Number.isSafeInteger(n)||n<1||n>8388480)throw new RangeError('Invalid vertex count');
    if(!(edges instanceof Uint32Array)||edges.length%2)throw new TypeError('Expected Uint32Array endpoint pairs');
    const csr=new Uint32Array(n+1+edges.length);
    for(let j=0;j<edges.length;j++){
      const i=edges[j];
      if(i>=n)throw new RangeError('Invalid endpoint');
      csr[i+1]++;
    }
    // Use the shifted row offsets as insertion cursors. After the last edge
    // of each vertex, they are exactly the row ends required by CSR.
    let offset=0;
    for(let i=1;i<=n;i++){
      const count=csr[i];
      csr[i]=offset;
      offset+=count;
    }
    const neighbors=csr.subarray(n+1);
    for(let i=0;i<edges.length;i+=2){
      const a=edges[i],b=edges[i+1];
      neighbors[csr[a+1]++]=b;
      neighbors[csr[b+1]++]=a;
    }
    return csr;
  }

  async function layoutGPU(n,edges,{steps=300,cutoff=32,seed=42}={}){
    if(!Number.isSafeInteger(steps)||steps<1||steps>10000||![32,256].includes(cutoff)||!Number.isInteger(seed))
      throw new RangeError('Invalid layout parameters');
    const csr=adjacency(n,edges);
    if(typeof navigator==='undefined')throw Error('WebGPU unavailable');
    const adapter=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
    if(!adapter)throw new Error('WebGPU unavailable');
    const device=await adapter.requestDevice(),allocated=[];
    try{
      if(Math.max(csr.byteLength,n*8)>device.limits.maxStorageBufferBindingSize)
        throw new RangeError('Graph exceeds the WebGPU device buffer limit');
      device.pushErrorScope('validation');
      const {batch,xy,init,read}=await window.TenraGrid.prepare(device,n,csr,256,cutoff,seed,0,allocated,false);
      device.queue.writeBuffer(xy[0],0,init);
      for(let i=0;i<steps;i+=20)batch(Math.min(20,steps-i),.02*Math.pow(.005,i/steps));
      const enc=device.createCommandEncoder();
      enc.copyBufferToBuffer(xy[steps%2],0,read,0,n*8);
      device.queue.submit([enc.finish()]);
      const error=await device.popErrorScope();
      if(error)throw new Error(error.message);
      await read.mapAsync(GPUMapMode.READ);
      const positions=new Float32Array(read.getMappedRange()).slice();
      read.unmap();
      for(let i=0;i<positions.length;i++)if(!Number.isFinite(positions[i]))throw new Error('Nonfinite positions');
      return positions;
    }finally{
      allocated.forEach(buffer=>buffer.destroy());
      device.destroy();
    }
  }
  window.Tenra={render,layoutGPU,adjacency,force:window.LargeGraphsForce.create};
})();
