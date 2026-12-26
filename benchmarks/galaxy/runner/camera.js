 const elapsed=performance.now()-start;
 log.hidden=true;
 let view=[1,0,0],dirty=false,queued=false,frames=0,stamp=performance.now();
 const host=parent.document.getElementById('readout');
 const report=msg=>{if(window.frameElement)host.textContent=msg};
 if(name==='Lightgraph')window.simTick=window.stepForce;
 if(name==='D3'&&n<=100000){
   let sim,pts;
   window.simToggle=on=>{
     if(!on)return;
     if(!sim){
       pts=Array.from({length:n},(_,i)=>({x:xy[i*2]*355,y:xy[i*2+1]*355}));
       const links=Array.from({length:2*n},(_,i)=>({source:ij[2*i],target:ij[2*i+1]}));
       sim=d3.forceSimulation(pts).stop().force('links',d3.forceLink(links).distance(6).strength(.09))
         .force('charge',d3.forceManyBody().strength(-.5).distanceMax(20))
         .force('x',d3.forceX((d,i)=>rest[4*i]*355).strength(.04))
         .force('y',d3.forceY((d,i)=>rest[4*i+1]*355).strength(.04));
     }
     sim.alpha(.7);
   };
   window.simTick=()=>{sim.tick();for(let i=0;i<n;i++){xy[i*2]=pts[i].x/355;xy[i*2+1]=pts[i].y/355}};
 }
 // A shared layout only supplies node coordinates. Draw calls stay in the selected library.
 let grid=null, fallback='';
 if(name==='Tenra'&&settings.grid){
   try{grid=await liveGrid(n,layoutEdges,xy)}
   catch(e){fallback=e.message}
 }
 const shared=settings.shared||!!grid;
 let layoutMs=0;
 if(shared&&name!=='D3'&&!window.streamPositions)throw Error('Missing position adapter: '+name);
 if(grid){
   let held=-1;
   window.simTick=async()=>{
     const t=performance.now();
     await grid.step();
     layoutMs=performance.now()-t;
     await window.streamPositions();
   };
   window.pinLayout=(event,u,v)=>{
     if(event==='end'){held=-1;grid.pin(-1,0,0);return}
     if(event==='start'){
       let best=Infinity;
       for(let i=0;i<xy.length;i+=2){
         const d=(xy[i]-u)**2+(xy[i+1]-v)**2;
         if(d<best){best=d;held=i/2}
       }
     }
     grid.pin(held,u,v);
   };
 }else if(shared){
   let dynamics,held=-1;
   function ensureLayout(){
     if(!dynamics){
       const initial=new Float32Array(xy.length);
       for(let i=0;i<xy.length;i++)initial[i]=xy[i]*355;
       const edges=layoutEdges;
       dynamics=LargeGraphsForce.create(initial,edges,{distance:12});
     }
     return dynamics;
   }
   window.simToggle=on=>{if(on)ensureLayout()};
   window.simTick=async()=>{
     const solver=ensureLayout(),startLayout=performance.now();
     const p=solver.step();
     layoutMs=performance.now()-startLayout;
     for(let i=0;i<p.length;i++)xy[i]=p[i]/355;
     await window.streamPositions?.();
   };
   window.pinLayout=(event,u,v)=>{
     const sim=ensureLayout();
     if(event==='end'){held=-1;sim.release();return}
     if(event==='start'){
       let d=Infinity;
       for(let j=0;j<xy.length;j+=2){
         const r=(xy[j]-u)**2+(xy[j+1]-v)**2;
         if(r<d){held=j/2;d=r}
       }
     }
     if(held>=0)sim.pin(held,355*u,355*v);
   };
 }
 window.steps=0;
 window.solver=grid?'Tenra Grid32 · WebGPU':shared?(fallback?'WASM 回退 · '+fallback:settings.uniform?'统一 WASM':name==='Tenra'?'Tenra WASM':'外接 WASM'):({Cosmos:'Cosmos.gl',LargeGraphs:'LargeGraphs WASM',D3:'d3-force',VisNetwork:'vis-network',Lightgraph:'lightgraph',networkD3:'D3 v4'})[name];
 let once=false;
 window.advance=()=>{if(!playing&&!once&&shared){once=true;schedule()}};
 function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
 async function paint(){
   const started=performance.now();
   const changed=dirty,advance=playing||once;dirty=false;once=false;
   try{
     if(advance){clock+=1/60;await window.simTick?.()}
     if(changed||advance&&(name==='Tenra'||name==='D3')){
       if(move)await move(...view);
       else {const [k,x,y]=view;const el=plot.querySelector('svg,canvas')||plot.firstElementChild;
         el.style.transformOrigin='600px 400px';el.style.transform='translate('+x+'px,'+y+'px) scale('+k+')'}
     }
     if(advance){
       window.steps++;frames++;
       if(shared&&window.frameElement)parent.document.getElementById('iteration').textContent='第 '+window.steps+' 步';
     }
     const now=performance.now();
     if(shared&&advance&&!playing)report('布局 '+layoutMs.toFixed(1)+' ms · 整步提交 '+(now-started).toFixed(1)+' ms');
     if(playing&&now-stamp>750){
       if(shared||name!=='VisNetwork')report((1000*frames/(now-stamp)).toFixed(1)+' 次更新 / 秒'+(shared?' · 最近布局 '+layoutMs.toFixed(1)+' ms':''));
       frames=0;stamp=now;
     }
   }catch(e){playing=false;window.problem=e.message;parent.graphFailed(window,e.message)}
   finally{
     queued=false;
     // Give input and pause events a turn even when a frame exceeds the refresh interval.
     if(playing||dirty||once){
       if(performance.now()-started>40)setTimeout(()=>{if(playing||dirty||once)schedule()},16);
       else schedule();
     }
   }
 }
 window.camera=(...v)=>{view=v;dirty=true;schedule()};
 window.simulate=on=>{
   playing=on;stamp=performance.now();frames=0;
   window.simToggle?.(on);
   report(on?'模拟中':'已暂停');schedule()
 };
 window.grab=(event,u,v)=>window.pinLayout?.(event,u,v);
 report('已加载 · '+Math.round(elapsed)+' ms 提交');
 window.readyForInput=true;
 parent.graphReady(window,!!(window.simToggle||window.simTick||window.atlasGPU));
}
run().catch(e=>{log.textContent='渲染失败 · '+e.message;parent.graphFailed(window,e.message)});
