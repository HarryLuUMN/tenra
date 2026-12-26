// node benchmarks/compare/raster.cjs /path/to/previous/tenra [--verify]
// Uses the software path of both checkouts, including pixel upload to a real
// Canvas. Setup, camera positioning and pixel comparisons are outside timing.
const {createCanvas, ImageData} = require('@napi-rs/canvas');
const path = require('node:path');
const assert = require('node:assert/strict');
if (!process.argv[2]) throw Error('Pass the path to the baseline Tenra checkout');
global.ImageData = ImageData;
function load(root) {
  global.window = {};
  require(path.resolve(root, 'assets/offline-viewer.js'));
  return window.LargeGraphsOffline;
}
const engines = [load(process.argv[2]), load(path.resolve(__dirname, '../..'))];
let seed = 31;
const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
function pair(xy, edges, width, height, options = {}) {
  return engines.map(lib => {
    let canvas;
    const stage = {clientWidth:width, clientHeight:height, appendChild(c){ canvas=c; }};
    const root = {querySelector:()=>stage};
    global.document = {
      getElementById:()=>root,
      createElement(){
        const el=createCanvas(1,1);
        el.style={};
        el.addEventListener=()=>{};
        return el;
      }
    };
    const view=lib.renderBuffers('view',xy,edges,{software:true,...options});
    return {...view, pixels:()=>Buffer.from(canvas.getContext('2d').getImageData(0,0,width,height).data.buffer)};
  });
}
function check(views) {
  assert(views[0].pixels().equals(views[1].pixels()),'RGBA mismatch');
}
function bench(n, m, zoom, local=false, mode='redraw') {
  const xy=new Float32Array(n*2);
  for(let i=0;i<n;i++){
    xy[2*i]=local?(i%32)/32+random()*.05:random();
    xy[2*i+1]=local?((i/32|0)%32)/32+random()*.05:random();
  }
  const edges=new Uint32Array(m*2);
  for(let j=0;j<m;j++){
    edges[2*j]=j%n;
    edges[2*j+1]=local?(j%n+1024*(1+(random()*40|0)))%n:random()*n|0;
  }
  const views=pair(xy,edges,800,600);
  views.forEach(v=>v.setCamera(zoom,0,0));
  check(views);
  const results=[[],[]];
  for(let k=0;k<26;k++){
    for(const i of [k%2,1-k%2]){
      const start=performance.now();
      if(mode==='redraw')views[i].redraw();
      else if(mode==='pan')views[i].setCamera(zoom,k,2*k);
      else views[i].setCamera(zoom+.01*k,k,2*k);
      if(k>=5)results[i].push(performance.now()-start);
    }
  }
  check(views);
  const [a,b]=results.map(x=>[...x].sort((x,y)=>x-y)[10]);
  console.log(JSON.stringify({n,m,zoom,local,mode,baseline_ms:a,optimized_ms:b,speedup:a/b,samples_ms:results}));
}
bench(3000,9000,1);
bench(10000,30000,1);
bench(10000,30000,2.5);
bench(10000,30000,8);
bench(51200,102400,1,true);
bench(51200,102400,2,true,'zoom');
bench(10000,0,1);
bench(10000,30000,1,false,'pan');

if(process.argv.includes('--verify')){
  seed=473892;
  for(let k=0;k<30;k++){
    const n=k%3===0?700:2400;
    const width=k===0?4096:120+(random()*380|0),height=95+(random()*360|0);
    const xy=Float32Array.from({length:n*2},random);
    // Include horizontal and vertical strokes, with both slope signs elsewhere.
    for(let i=0;i<n*2-4;i+=8){xy[i+1]=xy[i+3];xy[i]=xy[i+4]}
    const edges=Uint32Array.from({length:4*n},()=>random()*n);
    for(let i=0;i<n;i+=4){edges[i]=i;edges[i+1]=i+1;edges[i+2]=i;edges[i+3]=i+2}
    const colors=k%2===0?Uint32Array.from({length:n},()=>random()*0x1000000):null;
    const views=pair(xy,edges,width,height,{colors,size:k%2?2:random()*2});
    for(let j=0;j<9;j++){
      const camera=j===1?[8,0,0]:[random()*8,(random()-.5)*width*3,(random()-.5)*height*3];
      views.forEach(v=>v.setCamera(...camera));
      check(views);
    }
  }
  console.error('270 camera frames matched exactly');
}
