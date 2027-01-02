(function(Tenra){
  'use strict';
  function networkFixture(n,kind='community',seed=42){
    if(!Number.isInteger(n)||n<1024||n>200000000)throw RangeError('Expected 1024 to 200M nodes');
    let state=seed;
    const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296};
    const m=kind==='hubs'?2*n:kind==='random'?n:n+Math.floor(n/4);
    const edges=new Uint32Array(m*2);
    if(kind==='hubs'){
      for(let i=0;i<n;i++){
        const base=i-i%4096;
        const span=Math.min(4096,n-base);
        const parent=(i===base)?(i+n-1)%n:base+Math.floor(rand()*(i-base));
        const r=rand(),u=rand(),region=i-i%262144;
        const v=r<.003?Math.floor(u*n):r<.07?region+Math.floor(u*Math.min(262144,n-region)):
          base+Math.floor(u*u*u*u*span);
        edges[4*i]=i;edges[4*i+1]=parent;
        edges[4*i+2]=i;edges[4*i+3]=v===i?(i+1)%n:v;
      }
    }else if(kind==='random'){
      for(let i=0;i<edges.length;i++)edges[i]=Math.floor(rand()*n);
    }else{
      for(let i=0;i<n;i++){edges[2*i]=i;edges[2*i+1]=(i+1)%n}
      for(let j=n;j<m;j++){
        const i=4*(j-n);
        const start=i-i%4096;
        const endpoint=rand()<.01?Math.floor(rand()*n):
          rand()<.08?start:start+Math.floor(rand()*Math.min(4096,n-start));
        edges[2*j]=i;
        edges[2*j+1]=endpoint===i?(i+3)%n:endpoint;
      }
    }
    return edges;
  }
  Tenra.createFixture=async (n,kind)=>{
    if(n*16>0x7fffffff)return networkFixture(n,kind);
    const code=networkFixture.toString()+`
      self.onmessage=({data})=>{
        try{
          const edges=networkFixture(data.n,data.kind);
          postMessage(edges,[edges.buffer]);
        }catch(e){postMessage({error:e.message})}
      };`;
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    const worker=new Worker(url);
    try{
      return await new Promise((resolve,reject)=>{
        worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
        worker.onerror=e=>reject(Error(e.message));
        worker.postMessage({n,kind});
      });
    }finally{worker.terminate();URL.revokeObjectURL(url)}
  };
  Tenra.networkDemoOptions=Object.freeze({consume:true,monochrome:true,opacity:0.16,neighborhoods:8});
  Tenra.networkFixture=networkFixture;
})(window.Tenra);
