const fs=require('fs'),dir=process.argv[2]+'/public/inputs/';
const script=fs.readFileSync('../../../assets/templates/starweave.html','utf8').split('<script>').pop().split('function resize')[0];
const build=new Function('document','Option','upload',script+'gpu={load:upload};return build')({getElementById:()=>({add(){}})},class{},(n,x,t)=>{
 const xy=new Float32Array(n*2),ij=new Uint32Array(4*n),colors=new Uint8Array(n);
 for(let i=0;i<n;i++){
 xy[i*2]=x[4*i];xy[i*2+1]=x[4*i+1];colors[i]=x[4*i+2];
 ij[i*4]=ij[i*4+2]=i;ij[i*4+1]=t[2*i];ij[i*4+3]=t[2*i+1];
 }
 for(const [ext,v] of Object.entries({xy,ij,colors,rest:x,targets:t}))fs.writeFileSync(dir+n+'.'+ext,v);
});
[10000,100000,1750000].forEach(build);
