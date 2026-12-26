const fs=require('fs'),path=require('path'),S=process.env.S,B=process.env.B;
const read=f=>fs.readFileSync(f,'utf8');
const dest='/tmp/swbench/public/';
let src=read(B+'/cross/adapters.js').split('window.measure=')[0]+read(B+'/system/extra.js');
src=src.replace('UndirectedGraph','MultiDirectedGraph').replace('new UndirectedGraph','new MultiDirectedGraph')
.replace(/function fit\(xy\)\s*\{[\s\S]*?\n\}/,'function fit(xy){return {x:0,y:0,k:1200/3.38}}')
.replace('#2563eb','#72b9ff').replace('#94a3b8','#566889').replace('184,0.7','184,0.09').replaceAll('4.8','1.25').replaceAll('2.4','0.625')
.replaceAll('opacity:0.7','opacity:0.08').replaceAll('opacity:.7','opacity:.08').replace('linkOpacity:0.7','linkOpacity:0.08')
.replace('backgroundColor:"#ffffff"','backgroundColor:"#030610"').replace('c.fillStyle="white"','c.fillStyle="#030610"')
.replace('const end=Math.min(i+512,screen.length);','c.fillStyle=palette[groups[i/2]];const end=Math.min(i+512,screen.length);')
.replace('color:blue});','color:palette[groups[i/2]]});')
.replace('g.setPointPositions(p,true);','g.setPointPositions(p,true);g.setPointColors(rgba);')
.replace('nodes.push({id:i/2,x:', 'nodes.push({id:i/2,color:palette[groups[i/2]],x:')
.replace('id:String(n.id)},position','id:String(n.id),color:n.color},position').replace('"background-color":blue','"background-color":"data(color)"')
.replace('style:{x:600+', 'style:{fill:palette[groups[i/2]],x:600+')
.replace('view=legacy?', 'view=legacy?')
.replace('root.id,xy,ij);','root.id,xy,ij,{colors:packed,nodeColor:blue,background:"#030610",edgeColor:"#273248",size:.45});');
// The gallery sends camera offsets in 1200 x 800 screen coordinates.
src=src.replaceAll('(k,x)=>','(k,x,y=0)=>').replace('function move(k,x)','function move(k,x,y=0)')
.replace('translate(600+x,400)','translate(600+x,400+y)')
.replace('x:start.x-x/(728*k)','x:start.x-x/(728*k),y:start.y+y/(728*k)')
.replace('y:400-a[1]', 'y:400+y-a[1]')
.replace('pan:{x:600+x,y:400}', 'pan:{x:600+x,y:400+y}')
.replace('offset:{x,y:0}', 'offset:{x,y}')
.replace('view.setCamera(k,x,0)','view.setCamera(k,x,y)')
.replace('y:400*(1-k)', 'y:400*(1-k)+y')
.replace('let prev=0,z=1','let prev=0,py=0,z=1')
.replace('[600+prev,400]', '[600+prev,400+py]')
.replace('if(x!==prev)await g.translateBy([x-prev,0]', 'if(x!==prev||py!==y)await g.translateBy([x-prev,y-py]')
.replace('prev=x;z=k','prev=x;py=y;z=k')
.replace('b=.5-.5/k','b=.5-(.5-y/800)/k')
.replace('await g.ready;', 'await g.ready; window.simToggle=on=>{if(on){g.setConfigPartial({enableSimulation:true});g.start(.25)}else g.pause()};window.simTick=()=>g.renderOneFrame();')
.replace('const g=new Network(root,objects(xy,ij),','const g=new Network(root,objects(xy,ij),')
.replace('g.moveTo({position:', 'window.simToggle=on=>g.setOptions({physics:{enabled:on,stabilization:false}});g.moveTo({position:');
// Keep original renderer instances alive while streaming updated coordinates.
function hook(anchor, code){
 if(!src.includes(anchor))throw Error('Missing renderer hook: '+anchor);
 src=src.replace(anchor,()=>code);
}
hook('const camera=s.getCamera()', `window.streamPositions=()=>{
 g.updateEachNodeAttributes((key,a)=>{const i=2*Number(key);a.x=xy[i];a.y=xy[i+1];return a},{attributes:['x','y']});
 s.refresh();
};const camera=s.getCamera()`);
hook('const painted=()', `window.streamPositions=()=>{g.nodes().positions(node=>{
 const i=2*Number(node.id());return {x:xy[i]*355,y:-xy[i+1]*355}
})};const painted=()`);
hook('nv.data({nodes,links});nv.draw();',`nv.data({nodes,links});nv.draw();
const vertices=nv.nodes();
window.streamPositions=()=>{for(const node of vertices){
 const i=2*Number(node.id());node.position({x:600+xy[i]*f.k,y:400-xy[i+1]*f.k});
}nv.draw()};`);
hook('await g.render();await frame();',`await g.render();await frame();
window.streamPositions=async()=>{
 g.updateNodeData(nodes.map((a,i)=>({id:a.id,style:{x:600+xy[2*i]*f.k,y:400-xy[2*i+1]*f.k}})));
 await g.draw();
};`);
hook('r.setNodeEdgeData(nodes,ij,ij,ij);',`r.setNodeEdgeData(nodes,ij,ij,ij);
window.streamPositions=async()=>{
 for(let i=0;i<xy.length;i+=2){
   nodes[2*i+1]=.5+xy[i]*f.k/1200;nodes[2*i+2]=.5+xy[i+1]*f.k/800;
 }
 device.queue.writeBuffer(r.nodeDataBuffer,0,nodes);
 await r.frame();await device.queue.onSubmittedWorkDone();
};`);
hook('edgeColor:"#273248",size:.45','edgeColor:"#273248",size:.45,simulation:window.enableGalaxyMotion?{autostart:false,distance:12}:null');
hook('if(view.setCamera)', 'if(view.motion)window.simTick=()=>view.motion.tick();if(view.setCamera)');
hook('g.setPointColors(rgba);',`g.setPointColors(rgba);
window.streamPositions=()=>{
 for(let i=0;i<xy.length;i+=2){p[i]=400+xy[i]*f.k;p[i+1]=400+xy[i+1]*f.k}
 g.setPointPositions(p,true);g.render(0,0);g.renderOneFrame();
};`);
hook('import {Network}', 'import {Network,DataSet}');
hook('const g=new Network(root,objects(xy,ij),',`const dataset=objects(xy,ij);
const updates=dataset.nodes.map(({id,x,y})=>({id,x,y}));
dataset.nodes=new DataSet(dataset.nodes);
const g=new Network(root,dataset,`);
hook('window.simToggle=on=>g.setOptions',`window.streamPositions=()=>{
 for(let i=0;i<updates.length;i++){updates[i].x=xy[2*i]*355;updates[i].y=-xy[2*i+1]*355}
 dataset.nodes.update(updates);
 g.redraw();
};window.simToggle=on=>g.setOptions`);
hook('if(view.motion)window.simTick=()=>view.motion.tick();',`if(view.motion){
 window.simTick=()=>view.motion.tick();
 window.streamPositions=()=>{
 const p=view.motion.positions;
 for(let i=0;i<xy.length;i+=2){p[i]=600+355*xy[i];p[i+1]=400-355*xy[i+1]}
 view.redraw();
 };
}`);
const marker='// Run from';
let build=read(B+'/system/build.cjs');
const tail=build.slice(build.indexOf("const graphwagu=")).replace('base+source(\'extra.js\')','src').replaceAll('process.cwd()','S').replace("outfile:'public/adapters.js'","outfile:dest+'adapters.js'").replace('const graphwagu=\'GraphWaGu-main','const graphwagu=S+\'/GraphWaGu-main').replace('> 2.4','> 0.625');
// Allow dynamic updates to GraphWaGu's storage buffer.
const dynamic=tail.replace("const adapt=fs.readFileSync(graphwagu,'utf8')","const adapt=fs.readFileSync(graphwagu,'utf8').replaceAll('GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,','GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,')");
const esbuild=require("esbuild");eval(dynamic.replace('.catch(()=>process.exitCode=1)',".then(()=>fs.appendFileSync(dest+'adapters.js',';\\n'+read('../../../assets/force-viewer.js'))).catch(e=>{console.error(e);process.exitCode=1})"));
fs.copyFileSync('../../../assets/atlas.js',dest+'atlas.js');
fs.copyFileSync(S+'/public/lg.js',dest+'lg.js');
