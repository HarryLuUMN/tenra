function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
async function motion(root,xy,ij){
 const light=name==='Lightgraph';
 delete window.d3;
 window.HTMLWidgets={widget:w=>window.widget=w,dataframeToD3:f=>f};
 await loadScript(light?'d3.js':'d3v4.js');await loadScript(light?'lightgraph.js':'network.js');
 const nodes=Array.from({length:n},(_,i)=>({id:i,x:600+xy[2*i]*355,y:400-xy[2*i+1]*355,name:'',group:groups[i],color:palette[groups[i]]}));
 const links=Array.from({length:2*n},(_,i)=>({source:ij[2*i],target:ij[2*i+1],colour:'rgba(148,163,184,.15)'}));
 if(light){
  const view=new lightGraph.LightGraph(root,{nodes,edges:links,d3,config:{
  simulation:{chargeStrength:4000,linkDistance:100,warmupTicks:0,groupAttraction:0},
  nodes:{defaultSize:1.2,defaultColor:'#72b9ff',borderColor:'#72b9ff',borderWidth:.001},
  labels:{visible:false},groups:{showEllipses:false},ui:{showLegend:false},
  edges:{defaultColor:'#94a3b8',defaultOpacity:.08,defaultWidth:1},canvas:{autoFit:false,pixelRatio:1}}});
  view.settle(0);window.stepForce=()=>view.settle(1);
 }else{
 const sim=widget.initialize(root,1200,800);
 widget.renderValue(root,{nodes,links,options:{charge:-4000/n,linkDistance:100,
 colourScale:'d3.scaleOrdinal().range('+JSON.stringify(palette)+')',linkWidth:'function(){return .5}',
 nodesize:true,radiusCalculation:'1',opacity:1,opacityNoHover:0,fontSize:0,fontFamily:'sans-serif'}},sim);
 sim.stop();sim.on('tick')();
 const svg=root.querySelector('svg');svg.setAttribute('width',1200);svg.setAttribute('height',800);
 const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'});
 const img=new Image();img.src=URL.createObjectURL(blob);await img.decode();
 const c=document.createElement('canvas');c.width=1200;c.height=800;c.getContext('2d').drawImage(img,0,0);root.replaceChildren(c);
 }
}
window.extra={Lightgraph:motion,networkD3:motion};
