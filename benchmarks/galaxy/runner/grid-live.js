// One persistent Grid32 session per live view. Preserve input positions and
// alternate the two storage buffers instead of rebuilding the CSR each frame.
async function liveGrid(n,edges,positions){
 const adapter=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
 if(!adapter)throw Error('WebGPU unavailable');
 const device=await adapter.requestDevice(),allocated=[];
 let closed=false,iteration=0,pin=-1,loss;
 const point=new Float32Array(2);
 function close(){
   if(closed)return;
   closed=true;
   for(const buffer of allocated)buffer.destroy();
   device.destroy();
 }
 window.addEventListener('pagehide',close,{once:true});
 device.lost.then(info=>{loss=info.message||'WebGPU device lost'});
 device.onuncapturederror=e=>{loss=e.error.message};
 try{
   device.pushErrorScope('validation');
   const csr=Tenra.adjacency(n,edges);
   if(csr.byteLength>device.limits.maxStorageBufferBindingSize)throw Error('CSR too large');
   const {batch,xy,read}=await TenraGrid.prepare(device,n,csr,256,32,8723,0,allocated,false);
   const q=device.queue;
   q.writeBuffer(xy[0],0,positions);
   const error=await device.popErrorScope();
   if(error)throw Error(error.message);
   return {
     close,
     pin(i,u,v){pin=i;point[0]=u;point[1]=v},
     async step(){
       if(loss||closed)throw Error(loss||'closed');
       const src=iteration%2,dst=1-src;
       if(pin>=0)q.writeBuffer(xy[src],pin*8,point);
       batch(1,.02*Math.pow(.005,Math.floor(iteration/20)*20/300),src);
       if(pin>=0)q.writeBuffer(xy[dst],pin*8,point);
       const enc=device.createCommandEncoder();
       enc.copyBufferToBuffer(xy[dst],0,read,0,n*8);
       q.submit([enc.finish()]);
       await read.mapAsync(GPUMapMode.READ);
       try{positions.set(new Float32Array(read.getMappedRange()))}
       finally{read.unmap()}
       if(loss)throw Error(loss);
       iteration++;
     }
   };
 }catch(e){close();throw e}
}
