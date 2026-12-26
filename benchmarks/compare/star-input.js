// Frozen Starweave benchmark input from a2637e4.
'use strict';
const clusters=[
  ['HIKARI',0,0,.49,'#72b9ff',.245,.33],
  ['AKANE',-.88,-.25,.29,'#ff9471',-.97,-.53],
  ['SORA',-.65,.36,.26,'#48ebde',-.79,.59],
  ['SUMIRE',.73,.33,.335,'#ba89ff',.95,.57],
  ['KOHAKU',.79,-.31,.23,'#ffcc70',.95,-.50],
  ['YUKI',-1.33,.16,.18,'#8696ff',-1.37,.35],
  ['SAKURA',1.27,-.04,.19,'#ff81bc',1.25,.19]
];
const palette=clusters.map(c=>c[4].slice(1).match(/../g).map(x=>parseInt(x,16)/255));
let gpu,n;
function build(count){
  n=count;
  const padded=Math.ceil(n/2048)*2048;
  const coordinates=new Float32Array(padded*4);
  const targets=new Uint32Array(padded*2);
  let seed=8723;
  // jump(a,b) evaluates a later LCG state from the same seed. Each pair
  // below is one more composition of f(x) = 1664525*x + 1013904223 mod 2^32.
  // Independent multiplies let the CPU overlap the twelve draws per star.
  const jump=(a,b)=>(Math.imul(seed,a)+b)>>>0;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;
  const gauss=()=>rnd()+rnd()+rnd()+rnd()-2;
  const starts=[0,.35,.5,.62,.78,.88,.94,1].map(t=>Math.round(t*n));
  for(let a=0;a<7;a++){
    const cx=clusters[a][1],cy=clusters[a][2],R=clusters[a][3],lo=starts[a],hi=starts[a+1];
    for(let block=lo;block<hi;block+=96){
      const end=Math.min(hi,block+96);
      const r=Math.pow(rnd(),.78),arm=Math.floor(rnd()*(a?4:5));
      const theta=arm*6.283185/(a?4:5)+r*4.3+a*1.53+gauss()*.27;
      const u=R*r*Math.cos(theta),v=R*r*Math.sin(theta);
      const sigma=R*(.021+.064*rnd()**2);
      for(let i=block;i<end;i++){
        const j=i-lo;
        const cloud=jump(1664525,1013904223)<.075*4294967296?R*.19:sigma;
        // Sums of four unsigned states fit exactly in a JS number.
        const gx=jump(389569705,1196435762)+jump(2940799637,3519870697)
                +jump(158984081,2868466484)+jump(2862450781,1649599747);
        const gy=jump(3211393721,2670642822)+jump(1851289957,1476291629)
                +jump(3934847009,2748932008)+jump(2184914861,2180890343);
        const dx=u+(gx/4294967296-2)*cloud,dy=v+(gy/4294967296-2)*cloud;
        coordinates[4*i]=cx+dx+.16*dy;
        coordinates[4*i+1]=cy+dy*.88;
        coordinates[4*i+2]=a;
        const t=jump(246739401,2498801434)/4294967296,t2=t*t;
        coordinates[4*i+3]=i===block?.9:t2*t2*t2*.62;
        const start=block-lo>=2&&i-block<2?block-2:block;
        const span=(i-start)/4294967296;
        const first=jump(1948736821,3421909937),second=jump(2941245873,3167820124);
        let b=start+(first*span|0),c=start+(second*span|0);
        // The first node in each block has fixed brightness, so consumes
        // only eleven states. Its two links are assigned separately.
        seed=(i===block?first:second)|0;
        if(j<2){b=lo+(j+1)%3;c=lo+(j+2)%3}
        else if(i===block){
          b=lo+Math.floor(rnd()*j);
          c=(a&&rnd()<.08)?Math.floor(rnd()*lo):lo+Math.floor(rnd()*j);
        }
        if(b===c)c=lo+(c-lo+1)%j;
        targets[2*i]=b;targets[2*i+1]=c;
      }
    }
  }
  gpu.load(n,coordinates,targets,starts);
}
