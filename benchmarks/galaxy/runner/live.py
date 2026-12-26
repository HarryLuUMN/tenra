from pathlib import Path
import json
def interactive():
 if not Path('/tmp/swbench/public/adapters.js').exists():
  saved=Path('../Starweave-Gallery.html').read_text()
  data,_=json.JSONDecoder().raw_decode(saved.split('const payload=',1)[1])
  return Path('interactive.js').read_text().replace('__NATIVE__',json.dumps(data,ensure_ascii=False).replace('</','<\\/'))
 html=Path("trial.html").read_text()
 template=html[:html.rindex('<script>')].replace('<title>', '<style>#plot{transform-origin:top left}body #log{top:auto;bottom:0;right:4px;font:12px monospace;padding:4px 8px;pointer-events:none}</style><title>')
 native={key:Path('/tmp/swbench/public/'+key+'.js').read_text() for key in ['lg','adapters','atlas','extras']}
 native['atlas']='\n'.join(Path(f).read_text() for f in ['../../../assets/grid.js','../../../assets/tenra.js','../../../assets/atlas.js','grid-live.js'])
 native['html']=template
 gen=Path('../../../assets/templates/starweave.html').read_text().split('<script>')[-1].split('function resize')[0]
 gen=gen.replace("const $=id=>document.getElementById(id),canvas=$('map');","const $=()=>({add(){}});")
 native['run']="""
const {name,n}=settings;window.enableGalaxyMotion=true;
const plot=document.getElementById("plot"),log=document.getElementById("log");
function resize(){plot.style.transform='scale('+Math.min(innerWidth/1200, innerHeight/800)+')'}
window.onresize=resize;resize();
function generate(){
"""+gen+"""
let data;gpu={load(count,x,t){data=[x,t]}};build(settings.n);return data;
}
async function run(){
 log.textContent='生成星图…';
 const [rest,targets]=generate(),xy=new Float32Array(2*n),ij=new Uint32Array(4*n);
 groups=new Uint8Array(n);
 for(let i=0;i<n;i++){
 xy[i*2]=rest[4*i];xy[i*2+1]=rest[4*i+1];groups[i]=rest[i*4+2];
 ij[i*4]=ij[i*4+2]=i;ij[i*4+1]=targets[2*i];ij[i*4+3]=targets[2*i+1];
 }
 const layoutEdges=name==='NetVsimple'?ij.slice():ij;
 """+html[html.index('packed=new Uint32Array'):html.index(' const rest=name')]+html[html.index(" if(name==='LargeGraphs')"):html.index(" else{\n const f=document")]+"""
 """+Path("camera.js").read_text()
 native['run']=native['run'].replace('move=(k,x,dt=0)=>g.frame([-x/(355*k),0,','window.atlasGPU=g;window.streamPositions=()=>g.setPositions(xy,rest);move=(k,x,y=0)=>g.frame([-x/(355*k),y/(355*k),').replace('[1,dt,-1],[0,0,.1,0],[0,0,1,1],true,k)','[0,0,-1],[0,0,.1,0],[0,0,10,0],true,k)').replace(' let move,root=plot,force;', ' let move,root=plot,force,clock=0,playing=false;')
 extras=Path('extras.js').read_text()
 extras=extras.replace("view.settle(0);window.stepForce", """view.settle(0);
 const visible=view.getVisibleNodes();
 window.streamPositions=()=>{
   for(const v of visible){v.x=600+355*xy[2*v.id];v.y=400-355*xy[2*v.id+1]}
   view.settle(0);
 };
 window.stepForce""")
 extras=extras[:extras.index(" const blob=")]+""" window.streamPositions=()=>{
   for(let i=0;i<n;i++){nodes[i].x=600+355*xy[2*i];nodes[i].y=400-355*xy[2*i+1]}
   sim.on('tick')();
 };
 window.simTick=()=>{sim.tick();sim.on('tick')()};window.simToggle=on=>{if(on)sim.alpha(.3)};
 }
}
window.extra={Lightgraph:motion,networkD3:motion};
"""
 sources={f+'.js':(Path('/tmp/swbench/public')/(f+'.js')).read_text() for f in ['lightgraph','network','d3','d3v4']}
 native['extras']='function loadScript(src){const s=document.createElement("script");s.textContent=('+json.dumps(sources)+')[src];document.head.append(s)}\n'+extras[extras.index('async function motion'):]
 return Path('interactive.js').read_text().replace('__NATIVE__',json.dumps(native,ensure_ascii=False).replace('</','<\\/'))
