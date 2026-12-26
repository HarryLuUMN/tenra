from pathlib import Path
s=Path('../Starweave-Gallery.html').read_text()
snippet="""window.testFrame=async()=>{
 const gl=plot.querySelector('canvas').getContext('webgl2'),b=new Uint8Array(4);
 const start=performance.now();
 await window.simTick();
 move(1,0,0);
 gl.readPixels(600,400,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);
 const ms=performance.now()-start;
 if(!window.atlasGPU.check())throw Error('GL error');
 for(let j=0;j<xy.length;j++)if(!Number.isFinite(xy[j]))throw Error('nonfinite');
 return +ms.toFixed(2);
};"""
import json
s=s.replace('window.readyForInput=true;',json.dumps(snippet)[1:-1]+'window.readyForInput=true;')
Path('/tmp/swbench/timing.html').write_text(s.replace('</script></html>',Path('timing-check.js').read_text()+'</script></html>'))
