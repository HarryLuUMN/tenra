const liveMethods=['Tenra','D3','Sigma3','Sigma4','VisNetwork','LargeGraphs','Cosmos','G6','Cytoscape','GraphWaGu','NetVsimple','Lightgraph','networkD3'];
const payload=__NATIVE__;
const live=document.createElement('dialog');
live.id='explore';
live.innerHTML=`<style>
#explore{width:min(97vw,1460px);padding:16px;background:#0a1222}
#port{width:min(100%,calc(105vh - 24px));aspect-ratio:1.5;margin:14px auto;position:relative;overflow:hidden;background:#030610;touch-action:none;cursor:grab;outline:1px solid #293952}
#port:active{cursor:grabbing}#port>*{position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none}
#explore select{max-width:60vw}#explore button{padding:6px 12px}#explore button:disabled{opacity:.46}
#explore .tools{display:flex;flex-wrap:wrap;gap:7px;align-items:center}#readout,#ratio{font:12px monospace;color:#95ead6}
#mode{color:#ffce91;font-size:13px}#sim{background:#93efd9;color:#071523}#explore small{font-size:13px}
</style>
<div class="row"><div class="tools"><button id="lastGraph">‹</button><select id="graphs" aria-label="切换渲染库"></select><button id="nextGraph">›</button><button id="tier">统一 1 万</button><span id="mode"></span></div>
<div class="tools"><button id="sim" hidden>▶ 力模拟</button><button id="pair">双图对照</button><button id="quit">关闭 ×</button></div></div>
<div id="port"><img id="still" alt=""><iframe title="实时网络图" scrolling="no"></iframe></div>
<div class="row"><div class="tools"><button id="minusLive">−</button><span id="ratio"></span><button id="plusLive">＋</button><button id="homeLive">复位</button><button id="altEngine">同图模拟</button><span id="iteration"></span><button id="step">单步</button><select id="solverSwitch" aria-label="对比模式"><option value="auto">端到端 · 自动</option><option value="uniform">统一布局 · WASM</option><option value="grid">Tenra · Grid32</option><option value="wasm">Tenra · WASM</option></select><button id="reloadGraph">重载</button><button id="source">看原图</button></div><span id="readout"></span></div>
<div class="row"><small id="instructions"></small><small id="counts"></small></div>`;
document.body.append(live);
const iframe=live.querySelector('iframe'),port=$('port'),still=$('still');
let current,K=1,X=0,Y=0,running=false,native=false,hold=null;
const compact=liveMethods.map(lib=>({...rows.find(r=>r.lib===lib),n:10000,m:lib==='NetVsimple'?19979:20000,full:false,size:'1 万节点',src:null}));
const normal=rows.concat([{...compact.find(r=>r.lib==='D3'),n:100000,m:200000,size:'10 万节点'}]);
let choices;
function useList(list){
 choices=list;$('graphs').replaceChildren();
 choices.forEach((r,i)=>$('graphs').add(new Option(r.name+' · '+r.size,i)));
 $('tier').textContent=list===normal?'统一 1 万':'返回原规模';
}
useList(normal);
$('tier').onclick=()=>{
 const lib=current.lib;useList(choices===normal?compact:normal);
 launch(choices.find(r=>r.lib===lib)||choices[0]);
};
const equivalents={PyVis:'VisNetwork',ipysigma:'Sigma3',Cosmograph:'Cosmos'};
$('altEngine').onclick=()=>launch(normal.find(r=>r.lib===(equivalents[current.lib]||'Tenra')&&r.n===current.n),false,false);
function updateCamera(){
 $('ratio').textContent=K.toFixed(2)+'×';
 if(native&&iframe.contentWindow?.readyForInput)iframe.contentWindow.camera(K,X,Y);
 still.style.transform='translate('+X/12+'%,'+Y/8+'%) scale('+K+')';
}
function focusAt(f,x=0,y=0){
 const next=Math.max(.25,Math.min(32,K*f));
 X=x-(x-X)*next/K;Y=y-(y-Y)*next/K;K=next;updateCamera();
}
function coords(e){const a=port.getBoundingClientRect();return [1200*((e.clientX-a.left)/a.width-.5),800*((e.clientY-a.top)/a.height-.5)]}
function home(){K=1;X=Y=0;updateCamera()}
port.onwheel=e=>{e.preventDefault();focusAt(Math.exp(-Math.sign(e.deltaY)*Math.min(.45,Math.abs(e.deltaY)*(e.deltaMode?.09:.0025))),...coords(e))};
port.ondblclick=home;
port.onpointerdown=e=>{
 if(e.button!==0||hold)return;
 port.setPointerCapture(e.pointerId);
 const [x,y]=coords(e),grab=native&&iframe.contentWindow.pinLayout&&e.shiftKey&&iframe.contentWindow.readyForInput;
 hold={x,y,grab,id:e.pointerId};
 if(grab){if(!running)toggle();iframe.contentWindow.grab('start',(x-X)/(355*K),(Y-y)/(355*K))}
};
port.onpointermove=e=>{
 if(!hold||hold.id!==e.pointerId)return;
 const [x,y]=coords(e);
 if(hold.grab)iframe.contentWindow.grab('move',(x-X)/(355*K),(Y-y)/(355*K));
 else{X+=x-hold.x;Y+=y-hold.y;updateCamera()}
 hold.x=x;hold.y=y;
};
port.onlostpointercapture=()=>{if(hold?.grab)iframe.contentWindow?.grab?.('end');hold=null};
$('plusLive').onclick=()=>focusAt(1.4);$('minusLive').onclick=()=>focusAt(1/1.4);$('homeLive').onclick=home;
let shared=true,comparison='auto';
const hasAlternative=r=>['Tenra','Cosmos','Lightgraph','networkD3','LargeGraphs','VisNetwork'].includes(r.lib)||(r.lib==='D3'&&r.n<=100000);
$('step').onclick=()=>{if(!running)iframe.contentWindow?.advance?.()};
$('solverSwitch').onchange=()=>launch(current,false,false,$('solverSwitch').value);
function toggle(){
 if($('sim').hidden||$('sim').disabled)return;
 running=!running;$('step').disabled=running;try{iframe.contentWindow.simulate(running)}catch(e){graphFailed(iframe.contentWindow,e.message);return}$('sim').textContent=running?'Ⅱ 暂停':'▶ 力模拟'
}
$('sim').onclick=toggle;
window.graphReady=(win,sim)=>{
 if(win!==iframe.contentWindow||!native)return;
 $('sim').hidden=!sim;$('sim').disabled=false;$('sim').textContent='▶ 力模拟';
 if(sim)$('mode').textContent=win.solver;
 $('step').disabled=false;
 if(win.pinLayout)$('instructions').textContent+=' · Shift 拖动最近节点';
 updateCamera();
};
window.graphFailed=(win,msg)=>{if(win===iframe.contentWindow){running=false;$('sim').hidden=true;$('readout').textContent='运行失败 · '+msg}};
function launch(r,photo=false,reset=true,choice=comparison){
 const tenra=r.lib==='Tenra';
 if(!tenra&&(choice==='grid'||choice==='wasm'))choice='auto';
 comparison=choice;
 const uniform=choice==='uniform';
 const grid=tenra&&(choice==='grid'||choice==='auto');
 shared=uniform||tenra||!hasAlternative(r);
 $('solverSwitch').value=choice;
 for(const o of $('solverSwitch').options)if(['grid','wasm'].includes(o.value))o.hidden=!tenra;
 if(!choices.includes(r))useList(normal);
 current=r;hold=null;running=false;
 $('tier').hidden=!liveMethods.includes(r.lib);
 $('altEngine').hidden=liveMethods.includes(r.lib);
 if(!$('altEngine').hidden)$('altEngine').textContent='同图切到 '+normal.find(x=>x.lib===(equivalents[r.lib]||'Tenra')).name+' 模拟';
 if(!live.open)live.showModal();
 iframe.srcdoc='';$('graphs').value=choices.indexOf(r);
 native=!photo&&liveMethods.includes(r.lib);
 $('step').disabled=true;$('step').hidden=!native||!shared;
 $('iteration').textContent=native&&shared?'第 0 步':'';
 $('solverSwitch').hidden=!native;

 $('sim').hidden=!native;$('sim').disabled=true;$('sim').textContent='载入模拟…';
 $('mode').textContent=native?(['Lightgraph','networkD3'].includes(r.lib)?'实时绘图 · 视图变换':'实时绘图 · 原库相机'):'渲染原图 · 图像缩放';
 $('counts').textContent=r.n.toLocaleString()+' 节点  /  '+r.m.toLocaleString()+' 边';
 $('instructions').textContent='拖动平移 · 滚轮缩放 · 双击复位 · ← → 切库';
 $('source').hidden=!r.src||!liveMethods.includes(r.lib);$('source').textContent=native?'看原图':'实时绘图';
 $('pair').disabled=!r.src;$('reloadGraph').hidden=!native;
 $('readout').textContent=native?'正在加载 '+r.name+' …':'1200 × 800 PNG';
 still.hidden=native;iframe.hidden=!native;
 if(!native)still.src=r.src;
 if(reset)home();else updateCamera();
 if(!native)return;
 const inline=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</scr'+'ipt>';
 let html=payload.html;
 for(const file of ['adapters','lg','atlas','extras'])html=html.replace('<script src='+file+'.js></scr'+'ipt>',()=>inline(payload[file]));
 iframe.srcdoc=html+inline('const settings='+JSON.stringify({name:r.lib,n:r.n,shared,uniform,grid})+';'+payload.run);
}
live.onclose=()=>{native=false;iframe.srcdoc='';hold=null};
$('quit').onclick=()=>live.close();
$('pair').onclick=()=>{live.close();if(!$('dialog').open)openPair(rows.indexOf(current))};
$('source').onclick=()=>launch(current,native,false);
$('reloadGraph').onclick=()=>launch(current,false,true);
$('graphs').onchange=()=>launch(choices[+$('graphs').value],false,false);
function switchLib(d){
 let i=choices.indexOf(current);
 do{i=(i+choices.length+d)%choices.length}while(native&&!liveMethods.includes(choices[i].lib));
 launch(choices[i],false,false)
}
$('lastGraph').onclick=()=>switchLib(-1);$('nextGraph').onclick=()=>switchLib(1);
live.onkeydown=e=>{
 if(e.target.tagName==='SELECT')return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();switchLib(e.key==='ArrowRight'?1:-1)}
 if(e.key==='0')home();
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
};
