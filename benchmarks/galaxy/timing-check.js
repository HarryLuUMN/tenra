const output=document.createElement('pre');live.prepend(output);
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function auditSpeed(){
 for(const n of [10000,100000,1750000]){
   const r=normal.find(x=>x.lib==='Tenra'&&x.n===n);
   for(const grid of (location.hash==='#reverse'?[false,true]:[true,false])){

     output.textContent+=' '+n+(grid?' GPU ':' CPU ');
     const open=performance.now();
     const previous=iframe.contentDocument;
     launch(r,false,true,grid?'grid':'wasm');
     try{
       for(let j=0;j<500&&(iframe.contentDocument===previous||!iframe.contentWindow.readyForInput);j++)await delay(50);
       const win=iframe.contentWindow;
       if(!win.readyForInput||grid!==win.solver.includes('Grid32'))throw Error(win.solver||$('readout').textContent);
       const frame=win.testFrame;
       const setup=Math.round(performance.now()-open);
       const times=[];
       for(let i=-1;i<(n>100000?5:15);i++){
         const value=await frame();
         if(i>=0)times.push(value);
         await delay(10)
       }
       output.textContent+='median '+times.slice().sort((a,b)=>a-b)[times.length>>1]+' ms '+JSON.stringify(times)+'\n';
     }catch(e){output.textContent+='ERROR '+e.message+'\n'}
   }
 }
 output.textContent+='DONE';
}
auditSpeed()
