(function(Tenra){
  'use strict';
  function networkFixture(n,kind='community',seed=42){
    if(!Number.isInteger(n)||n<1024||n>100000000)throw RangeError('Expected 1024 to 100M nodes');
    let state=seed;
    const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296};
    const m=kind==='random'?n:n+Math.floor(n/4);
    const edges=new Uint32Array(m*2);
    if(kind==='random'){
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
  Tenra.networkFixture=networkFixture;
})(window.Tenra);
