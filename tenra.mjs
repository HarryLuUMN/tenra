/*! Tenra 0.2.0 | MIT | Copyright (c) 2026 Yilin Lu */
function createLibrary(window) {
(() => {
  const force64 = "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";
  const forceSIMD64 = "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";
  let module;

  function create(xy, links, settings = {}) {
    if (!(xy instanceof Float32Array) || !(links instanceof Uint32Array) ||
        !xy.length || xy.length%2 || links.length%2) throw new TypeError("Expected coordinate and index pairs");
    const n=xy.length/2, m=links.length/2;
    const {strength=4000/n, distance=100, centerX=0, centerY=0}=settings;
    if(![strength,distance,centerX,centerY].every(x=>Number.isFinite(Math.fround(x))) ||
       strength<0||distance<0)throw new RangeError("Invalid force parameters");
    for(let i=0;i<xy.length;i++)if(!Number.isFinite(xy[i]))throw new RangeError("Nonfinite coordinate");
    for(let i=0;i<links.length;i++)if(links[i]>=n)throw new RangeError("Invalid endpoint");
    if(!module){
      const decode=s=>Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) :
        Uint8Array.from(atob(s),c=>c.charCodeAt(0));
      try {module=new WebAssembly.Module(decode(forceSIMD64))}
      catch(error){
        if(!(error instanceof WebAssembly.CompileError))throw error;
        module=new WebAssembly.Module(decode(force64));
      }
    }
    const {memory,prepare,tick,__heap_base}=new WebAssembly.Instance(module).exports;
    const w=2**Math.min(9,Math.max(1,Math.ceil(Math.log2(n)/2)));
    const p=__heap_base.value,v=p+8*n, edges=v+8*n, next=edges+16*m, cells=next+4*n;
    // The link input shares storage with the grid. Scratch holds four
    // Morton-ordered float columns, original IDs and one offset per leaf.
    const scratch=strength>0 ? 16*Math.ceil(4*w*w/3)+20*n+4*w*w : 0;
    const needed=cells+Math.max(8*m,scratch);
    if(needed>0x7fffffff)throw new RangeError("Simulation exceeds 2 GiB");
    if(needed>memory.buffer.byteLength)memory.grow(Math.ceil((needed-memory.buffer.byteLength)/65536));
    const positions=new Float32Array(memory.buffer,p,n*2);
    positions.set(xy);
    new Uint32Array(memory.buffer,cells,2*m).set(links);
    prepare(cells,m,next,edges);
    let alpha=1,pinned=-1;
    const decay=Math.pow(.001,1/300);
    function step(count=1){
      if(!Number.isSafeInteger(count)||count<0)throw new RangeError("Invalid step count");
      for(let i=0;i<count;i++){
        alpha=pinned<0 ? alpha*decay : Math.max(.25,alpha*decay);
        tick(p,v,n,edges,m,next,cells,w,alpha,strength,distance,centerX,centerY,pinned);
      }
      return positions;
    }
    function pin(index,x,y){
      if(!Number.isInteger(index)||index<0||index>=n||![x,y].every(a=>Number.isFinite(Math.fround(a))))
        throw new RangeError("Invalid pin");
      pinned=index;
      positions[2*index]=x;
      positions[2*index+1]=y;
      alpha=Math.max(.25,alpha);
    }
    return {positions,step,pin,release(){pinned=-1},reheat(){alpha=1},get alpha(){return alpha}};
  }

  function attach(canvas, xy, links, camera, draw, settings) {
    const w=canvas.width, h=canvas.height;
    const sim=create(xy,links,{...settings,centerX:w/2,centerY:h/2});
    let frame=null,drag=-1;
    function animate(){
      frame=null;
      if(canvas.isConnected===false)return;
      sim.step();
      draw();
      if(sim.alpha>.001)start();
    }
    function start(){
      if(frame===null)frame=requestAnimationFrame(animate);
    }
    function stop(){
      if(frame!==null)cancelAnimationFrame(frame);
      frame=null;
    }
    function pointer(e){
      const {left,top,width,height}=canvas.getBoundingClientRect();
      const [k,x,y]=camera();
      return [w/2+((e.clientX-left)*w/width-w/2-x)/k,
              h/2+((e.clientY-top)*h/height-h/2-y)/k];
    }
    function grab(e){
      const [x,y]=pointer(e);
      const positions=sim.positions;
      let d2=(8/camera()[0])**2;
      drag=-1;
      for(let j=0;j<positions.length;j+=2){
        const d=(x-positions[j])**2+(y-positions[j+1])**2;
        if(d<d2){drag=j/2;d2=d}
      }
      if(drag<0)return false;
      sim.pin(drag,x,y);
      start();
      return true;
    }
    function move(e){
      if(drag<0)return false;
      sim.pin(drag,...pointer(e));
      return true;
    }
    function release(){drag=-1;sim.release()}
    if(settings.autostart!==false)start();
    return {positions:sim.positions,grab,move,release,start,stop,
      pin:sim.pin,reheat:sim.reheat,get alpha(){return sim.alpha},
      restart(){sim.reheat();start()},tick(k=1){sim.step(k);draw()}};
  }
  window.LargeGraphsForce={create,attach};
})();

(function () {
  const kernel64 = "AGFzbQEAAAABGAJgA39/fQBgDn9/f39/f39/f39/f39/AAMDAgABBQMBABMGEQJ/AUGAgMAAC38AQZD4ywALBygEBm1lbW9yeQIABWF0bGFzAAAFcGFpbnQAAQtfX2hlYXBfYmFzZQMBCugjArIDAgp/BX1BACEDQQBBADYCgIDAgABBkIDAgAAhBEGAASEFQYABIQZBACEHA0AgBSEIIAYhCUEBIQpBACELA0AgBCALaiIMQQFqIAogCUEIdmo6AAAgDCALIAhBCHZqOgAAIAggA2ohCCAJIANqIQkgCkECaiEKIAtBAmoiC0GAAkcNAAsgBUH/AWohBSAEQYACaiEEIAZB/gFqIQYgA0F+aiEDIAdBAWoiB0G0AUcNAAsgAkMAAAA/kiENIAFBAm2yIQ5BACEDIAFBAUghDANAAkAgDA0AIANBBHazQwAAgD2UIA6SQwAAAL+SIQ8gA0EPcbNDAACAPZQgDpJDAAAAv5IhEEEAIQoDQCAAIQkgCrMgD5MiAiAClCERQQAhCwNAAkACQCANIAuzIBCTIgIgApQgEZKRkyICQwAAAABfRQ0AQQAhCAwBCwJAIAJDAACAP2BFDQBB/wEhCAwBCyACQwAAf0OUQwAAAD+S/AEhCAsgCSALaiAIOgAAIAEgC0EBaiILRw0ACyAJIAtqIQAgCkEBaiIKIAFHDQALIAkgC2ohAAsgA0EBaiIDQYACRw0ACwuxIAcFfwR9CH8CfQF/Bn0JfyOAgICAAEGACGsiDiSAgICAAAJAIAcgBmwiD0UNACAEQQAgD/wLAAsCQCADQQF0IhBBAUgNAEEAIAZrIREgBCAGQX9qIgNqIRIgBrIiE0MAAAA/kiEUIAeyIhVDAAAAP5IhFiAEIAdBf2oiFyAGbGohGCADQRB0IhlB//8DciEaIBlBgIAEaiEbIBdBEHQiHEH//wNyIR0gHEGAgARqIR4gBkF+arIhHyAHQX5qsiEgQQAhFwNAAkACQCAAIAIgF0ECdGoiA0EEaigCAEEDdGoiISoCBCIiIAAgAygCAEEDdGoiAyoCBCIjk4sgISoCACIkIAMqAgAiJZOLXkUNAAJAAkAgIyAiXg0AICQhJiAiIScgJSEkICMhJQwBCyAlISYgIyEnICIhJQsgIiAjWw0BICdDAAAAAF8NASAlIBVgDQECQCAmQwAAAL9dRQ0AICRDAAAAv10NAgsCQCAmIBReRQ0AICQgFF4NAgsgByAnjfwAIgMgByADSBsiKCAl/AAiA0EAIANBAEobIilrIiFBAUgNASAmICSTICcgJZOVIiJDAACAR5RDAAAAP5KO/AAhKiAps0MAAAA/kiAlkyAilCAkkkMAAAC/kkMAAIBHlEMAAAA/ko78ACEDICkgBmwhKQJAAkAgJEMAAABAXQ0AICYgH2ANACAmQwAAAEBdDQAgJCAfYA0AIAYhKyAqISwMAQsCQCADQf////95akH+////A0sNACAEIClqISkDQCADQf//A3FBswFsQRB2IS0CQCADQRB1IiggBk8NACApIChqIixBswEgLWtBCHQgLC0AAHItAJCAwIAAOgAACwJAIChBAWogBk8NACApIChqQQFqIiggLUEIdCAoLQAAci0AkIDAgAA6AAALICkgBmohKSADICpqIQMgIUF/aiIhDQAMBAsLAkACQCAqQX9MDQAgKiEsIAYhKwwBC0EAICprISwgKEF/aiAGbCEpICFBf2ogKmwgA2ohAyARISsLIAMgG04NAgJAIANB//97Sg0AICwgIUF/amwgA2pBgIB8SA0DICEgLCADa0H//3tqICxtIihrISEgKCArbCApaiEpICggLGwgA2ohAwsCQAJAICFBAU4NACAhISgMAQsCQCADQX9MDQAgISEoDAELA0AgBCApaiIoIANB//8DcUGzAWxBCHZBgP4DcSAoLQAAci0AkIDAgAA6AAAgAyAsaiEDICkgK2ohKSAhQX9qISggIUECSQ0BICghISADQQBIDQALCyAoQQFIDQICQCAoQX9qICxsIANqIi0gGU4NACAoISEMAQsgAyAbTg0CAkAgLSAbSA0AIBogA2sgLG0iIUEBaiEoICEgLGwgA2ohLQsCQAJAIChBAU4NACAoISEMAQsCQCAtIBlODQAgKCEhDAELQQAgK2shLkEAICxrIS8gEiApICsgKEF/amxqaiEqA0AgKkGzASAtQf//A3FBswFsQRB2a0EIdCAqLQAAci0AkIDAgAA6AAAgKEF/aiEhIChBAkkNASAvIC1qITAgKiAuaiEqIC0gLGshLSAhISggMCAZTg0ACwsgIUEBSA0CCyAEIClqISkDQCApIANBEHVqIihBswEgA0H//wNxQbMBbEEQdiIta0EIdCAoLQAAci0AkIDAgAA6AAAgKEEBaiIoIC1BCHQgKC0AAHItAJCAwIAAOgAAICkgK2ohKSADICxqIQMgIUF/aiIhDQAMAgsLAkACQCAlICReDQAgIiEmICQhJyAjISIgJSEjDAELICMhJiAlIScgJCEjCyAkICVbDQAgJ0MAAAAAXw0AICMgE2ANAAJAICZDAAAAv11FDQAgIkMAAAC/XQ0BCwJAICYgFl5FDQAgIiAWXg0BCyAGICeN/AAiAyAGIANIGyIoICP8ACIDQQAgA0EAShsiKWsiIUEBSA0AICYgIpMgJyAjk5UiJEMAAIBHlEMAAAA/ko78ACEqICmzQwAAAD+SICOTICSUICKSQwAAAL+SQwAAgEeUQwAAAD+SjvwAIQMCQAJAICJDAAAAQF0NACAmICBgDQAgJkMAAABAXQ0AQQEhKyAiICBgDQAgKiEsDAELAkAgA0H/////eWpB/v///wNLDQAgBCApaiEpA0AgA0H//wNxQbMBbEEQdiEtAkAgA0EQdSIoIAdPDQAgKSAoIAZsaiIsQbMBIC1rQQh0ICwtAAByLQCQgMCAADoAAAsCQCAoQQFqIiggB08NACApICggBmxqIiggLUEIdCAoLQAAci0AkIDAgAA6AAALIClBAWohKSADICpqIQMgIUF/aiIhDQAMAwsLQQEhKwJAAkAgKkF/TA0AICohLAwBC0EAICprISxBfyErIChBf2ohKSAhQX9qICpsIANqIQMLIAMgHk4NAQJAIANB//97Sg0AICwgIUF/amwgA2pBgIB8SA0CICEgLCADa0H//3tqICxtIihrISEgKCArbCApaiEpICggLGwgA2ohAwsCQAJAICFBAU4NACAhISgMAQsCQCADQX9MDQAgISEoDAELA0AgBCApaiIoIANB//8DcUGzAWxBCHZBgP4DcSAoLQAAci0AkIDAgAA6AAAgAyAsaiEDICkgK2ohKSAhQX9qISggIUECSQ0BICghISADQQBIDQALCyAoQQFIDQECQCAoQX9qICxsIANqIi0gHE4NACAoISEMAQsgAyAeTg0BAkAgLSAeSA0AIB0gA2sgLG0iIUEBaiEoICEgLGwgA2ohLQsCQAJAIChBAU4NACAoISEMAQsCQCAtIBxODQAgKCEhDAELQQAgK2shLkEAICxrIS8gGCApICsgKEF/amxqaiEqA0AgKkGzASAtQf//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";
  if (window.LargeGraphsOffline?.renderPacked) {
    return;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizePayload(rawPayload) {
    const payload = rawPayload && typeof rawPayload === "object" ? rawPayload : {};
    const config = payload.config && typeof payload.config === "object" ? payload.config : {};
    return {
      id: payload.id,
      config: {
        background: config.background ?? "#ffffff",
        labelDensity: config.labelDensity ?? 1,
      },
      nodes: Array.isArray(payload.nodes) ? payload.nodes : [],
      edges: Array.isArray(payload.edges) ? payload.edges : [],
    };
  }

  function parsePayload(root) {
    const payloadNode = root && document.getElementById(root.id + "-payload");
    if (!payloadNode) {
      return null;
    }
    try {
      return normalizePayload(JSON.parse(payloadNode.textContent || "{}"));
    } catch (_error) {
      return null;
    }
  }

  function boundsFromNodes(nodes) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const node of nodes) {
      const x = Number(node.x) || 0;
      const y = Number(node.y) || 0;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
      return { minX: -1, maxX: 1, minY: -1, maxY: 1 };
    }
    if (Math.abs(maxX - minX) < 1.0e-9) {
      minX -= 1;
      maxX += 1;
    }
    if (Math.abs(maxY - minY) < 1.0e-9) {
      minY -= 1;
      maxY += 1;
    }
    return { minX, maxX, minY, maxY };
  }

  function rgb(value) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
      ? parseInt(value.slice(1), 16) : null;
  }

  // One-pixel lines use two neighboring samples along the minor axis.
  // Accumulate source-over opacity so crossings retain their density.
  function stroke(mask, width, height, x, y, endX, endY) {
    const steep = Math.abs(endY - y) > Math.abs(endX - x);
    if (steep) {
      [x, y, endX, endY] = [y, x, endY, endX];
    }
    if (x > endX) {
      [x, y, endX, endY] = [endX, endY, x, y];
    }
    const major = steep ? height : width;
    const minor = steep ? width : height;
    if (x === endX || endX < 0 || x >= major ||
        Math.max(y, endY) < -0.5 || Math.min(y, endY) > minor + 0.5) return;
    const slope = (endY - y) / (endX - x);
    const first = Math.max(0, Math.floor(x));
    const last = Math.min(major, Math.ceil(endX));
    const step = Math.round(slope * 65536);
    let v = Math.round((y + (first + 0.5 - x) * slope - 0.5) * 65536);
    const across = steep ? 1 : width;
    const along = steep ? width : 1;
    let base = first * along;
    for (let i = first; i < last; i++, v += step, base += along) {
      const row = v >> 16;
      const idx = base + row * across;
      const a = ((v & 65535) * 179) >>> 16;
      if (row >= 0 && row < minor) {
        mask[idx] += ((255 - mask[idx]) * (179 - a) + 128) >>> 8;
      }
      if (row >= -1 && row < minor - 1) {
        const next = idx + across;
        mask[next] += ((255 - mask[next]) * a + 128) >>> 8;
      }
    }
  }

  // Sample a small atlas of subpixel positions with the platform's circle
  // rasterizer. Reuse only for identical opaque markers without visible labels.
  function markerAtlas(nodes, labels) {
    const color = nodes[0].color || "#2563eb";
    const size = Number(nodes[0].size) || 1;
    if (nodes.length < 2048 || size > 2 ||
        !nodes.every(n => (n.color || "#2563eb") === color &&
          (Number(n.size) || 1) === size && !(labels && n.label))) return null;
    return {...circleTiles(size), color:rgb(color)};
  }

  function circleTiles(size) {
    const radius = clamp(size * 2.4, 2, 14);
    const half = Math.ceil(radius) + 1;
    const tile = half * 2;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = tile * 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.beginPath();
        ctx.arc(x * tile + half + x / 16, y * tile + half + y / 16, radius, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    const src = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    return {src, stride: canvas.width, tile, half};
  }

  function stampMarkers(atlas, mask, width, height, points, dx, dy) {
    const {src, stride, tile, half} = atlas;
    for (const point of points) {
      const x = Math.round((point.x + dx) * 16);
      const y = Math.round((point.y + dy) * 16);
      if (x < -16 * half || y < -16 * half ||
          x >= 16 * (width + half) || y >= 16 * (height + half)) continue;
      const left = (x >> 4) - half;
      const top = (y >> 4) - half;
      const start = ((y & 15) * stride + (x & 15)) * tile;
      const endX = Math.min(tile, width - left);
      const endY = Math.min(tile, height - top);
      for (let j = Math.max(0, -top); j < endY; j++) {
        const pos = (top + j) * width + left;
        const row = start + j * stride;
        for (let i = Math.max(0, -left); i < endX; i++) {
          const a = src[4 * (row + i) + 3];
          const previous = mask[pos + i] >>> 8;
          mask[pos + i] += Math.round((255 - previous) * a / 255) << 8;
        }
      }
    }
  }

  function edgeRaster(context, nodes, edges, background, labels) {
    const {width, height} = context.canvas;
    if (!nodes.length || edges.length < 512 || width * height > 4000000 ||
        Math.max(width, height) > 4096 || typeof context.createImageData !== "function") return null;
    const bg = rgb(background);
    const color = edges[0].color || "#94a3b8";
    const fg = rgb(color);
    // Opaque nodes cover the stroke caps. Delegate other styles to Canvas.
    if (bg === null || fg === null ||
        !edges.every(e => (e.color || "#94a3b8") === color && (Number(e.size) || 1) === 1) ||
        !nodes.every(n => !n.color || rgb(n.color) !== null)) return null;

    // Low byte: edge opacity. High byte: marker opacity.
    const atlas = markerAtlas(nodes, labels);
    const palette = new Uint32Array(atlas ? 65536 : 256);
    const bytes = new Uint8ClampedArray(palette.buffer);
    for (let i = 0; i < palette.length; i++) {
      const a = (i & 255) / 255;
      const b = (i >>> 8) / 255;
      for (let channel = 0; channel < 3; channel++) {
        const shift = 16 - 8 * channel;
        const base = ((bg >> shift) & 255) * (1 - a) + ((fg >> shift) & 255) * a;
        bytes[4 * i + channel] = atlas ? base * (1 - b) + ((atlas.color >> shift) & 255) * b : base;
      }
      bytes[4 * i + 3] = 255;
    }
    let mask, image, pixels;
    return function (points, endpoints, pad, bounds) {
      const left = Math.max(0, Math.floor(bounds.x0 + pad) - 8);
      const top = Math.max(0, Math.floor(bounds.y0 + pad) - 8);
      const w = Math.min(width, Math.ceil(bounds.x1 + pad) + 8) - left;
      const h = Math.min(height, Math.ceil(bounds.y1 + pad) + 8) - top;
      if (w <= 0 || h <= 0) return !!atlas;
      if (!image || w !== image.width || h !== image.height) {
        image = context.createImageData(w, h);
        mask = atlas ? new Uint16Array(w * h) : new Uint8Array(w * h);
        pixels = new Uint32Array(image.data.buffer, image.data.byteOffset, mask.length);
      } else {
        mask.fill(0);
      }
      const dx = pad - left;
      const dy = pad - top;
      for (let i = 0; i < endpoints.length; i += 2) {
        const a = points[endpoints[i]];
        const b = points[endpoints[i + 1]];
        stroke(mask, w, h, a.x + dx, a.y + dy, b.x + dx, b.y + dy);
      }
      if (atlas) stampMarkers(atlas, mask, w, h, points, dx, dy);
      for (let i = 0; i < mask.length; i++) pixels[i] = palette[mask[i]];
      context.save();
      context.resetTransform();
      context.putImageData(image, left, top);
      context.restore();
      return !!atlas;
    };
  }

  // Canvas startup is cheaper on small static graphs. Round caps keep the
  // marker radius in screen pixels and avoid a separate arc per vertex.
  function batchCanvas(canvas, xy, links, style) {
    const ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx)return null;
    const {width:w,height:h}=canvas;
    const {cx,cy,fit,radius,background,nodeColor,edgeColor}=style;
    const points=new Float32Array(xy.length);
    let cache, detail, layer, triedGL=false;
    function prepareDetail(){
      triedGL=true;
      if(typeof WebGL2RenderingContext==="undefined")return;
      const target=document.createElement("canvas");
      target.width=w;target.height=h;
      try{detail=graphGL(target,xy,links,style)}catch(_){detail=null}
      if(!detail)return;
      layer=target;
      target.addEventListener("webglcontextlost",()=>{detail=layer=null});
    }
    function paint(zoom,x,y) {
      // Magnified strokes need subpixel coverage. Allocate the detail
      // renderer only on demand and retain the original pointer surface.
      if(!style.canvasOnly && zoom>=2 && w*h<=4000000 && Math.max(w,h)<=4096){
        if(!triedGL)prepareDetail();
        if(!detail && kernel())detail=wasmCanvas(ctx,kernel(),xy,links,style,null,radius/2.4);
        if(detail){
          detail.paint(zoom,x,y,null,true);
          if(layer)ctx.drawImage(layer,0,0);
          return;
        }
      }
      const scale=zoom*fit;
      for(let i=0;i<xy.length;i+=2){
        points[i]=w/2+x+(xy[i]-cx)*scale;
        points[i+1]=h/2+y+(cy-xy[i+1])*scale;
      }
      ctx.fillStyle=background;
      ctx.fillRect(0,0,w,h);
      ctx.lineCap="butt";ctx.lineWidth=1;ctx.strokeStyle=edgeColor+"b3";
      for(let i=0;i<links.length;){
        const end=Math.min(i+1024,links.length);
        ctx.beginPath();
        while(i<end){
          const a=links[i++]*2,b=links[i++]*2;
          ctx.moveTo(points[a],points[a+1]);ctx.lineTo(points[b],points[b+1]);
        }
        ctx.stroke();
      }
      ctx.lineCap="round";ctx.lineWidth=2*radius;ctx.strokeStyle=nodeColor;
      for(let i=0;i<points.length;){
        const end=Math.min(i+1024,points.length);
        ctx.beginPath();
        while(i<end){
          const a=points[i++],b=points[i++];
          ctx.moveTo(a,b);ctx.lineTo(a+.001,b);
        }
        ctx.stroke();
      }
    }
    function shift(x,y,capture){
      if(!cache){
        cache=document.createElement("canvas");
        cache.width=w;cache.height=h;
      }
      if(capture)cache.getContext("2d",{alpha:false}).drawImage(canvas,0,0);
      ctx.fillStyle=background;ctx.fillRect(0,0,w,h);
      ctx.drawImage(cache,x,y);
      return true;
    }
    return {paint,shift,dispose(){detail?.dispose?.()}};
  }

  // Each edge instance fetches its two positions. The strip covers one pixel
  // on either side of the major axis. Its interpolated offset gives the same
  // linear coverage ramp as the two samples of the CPU rasterizer.
  function graphGL(canvas,xy,links,style) {
    const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,
      preserveDrawingBuffer:true,failIfMajorPerformanceCaveat:true});
    if(!gl)return null;
    const {width:w,height:h}=canvas;
    const {cx,cy,fit,radius,background,nodeColor,edgeColor}=style;
    const rows=Math.ceil(xy.length/2048);
    if(rows>gl.getParameter(gl.MAX_TEXTURE_SIZE) || w>gl.drawingBufferWidth || h>gl.drawingBufferHeight)return null;
    const program=gl.createProgram();
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,"#version 300 es\nprecision highp float;\nprecision highp int;\n"+source);
      gl.compileShader(s);gl.attachShader(program,s);gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      layout(location=1) in uvec2 endpoints;
      uniform highp sampler2D positions;
      uniform vec4 transform;
      uniform vec2 center, pixel;
      uniform float diameter;
      uniform bool marker;
      out float offset;
      vec2 project(uint i) {
        vec2 p=texelFetch(positions,ivec2(i&1023u,i>>10u),0).xy;
        return (p-center)*transform.xy+transform.zw;
      }
      void main(){
        gl_PointSize=diameter;
        if(marker){
          gl_Position=vec4(project(uint(gl_VertexID)),0.,1.);
          offset=0.;
        }else{
          vec2 a=project(endpoints.x), b=project(endpoints.y);
          vec2 d=abs((a-b)/pixel);
          offset=(gl_VertexID&1)==0?-1.:1.;
          vec2 axis=d.x>=d.y?vec2(0.,pixel.y):vec2(pixel.x,0.);
          gl_Position=vec4((gl_VertexID<2?a:b)+axis*offset,0.,1.);
        }
      }`);
    shader(gl.FRAGMENT_SHADER,`
      uniform vec3 color;
      uniform float diameter;
      uniform bool marker;
      in float offset;
      out vec4 result;
      void main(){
        float a=marker?clamp(diameter*.5-.5-length(gl_PointCoord-.5)*diameter,0.,1.)
                      :.7*(1.-abs(offset));
        result=vec4(color,a);
      }`);
    gl.linkProgram(program);
    const edges=gl.createVertexArray();
    gl.bindVertexArray(edges);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,links,gl.STATIC_DRAW);
    gl.vertexAttribIPointer(1,2,gl.UNSIGNED_INT,0,0);
    gl.enableVertexAttribArray(1);gl.vertexAttribDivisor(1,1);
    gl.bindVertexArray(null);
    // The marker pass disables the integer input. Its default must also be integer.
    gl.vertexAttribI4ui(1,0,0,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG32F,1024,rows);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)||gl.getError()!==gl.NO_ERROR)return null;
    gl.useProgram(program);
    const colorOf=s=>{const c=rgb(s);return [(c>>16)/255,((c>>8)&255)/255,(c&255)/255]};
    const loc=name=>gl.getUniformLocation(program,name);
    const camera=loc("transform"),color=loc("color"),marker=loc("marker");
    const dx=2/w,dy=2/h,stroke=colorOf(edgeColor),fill=colorOf(nodeColor);
    gl.uniform2f(loc("center"),style.live?w/2:cx,style.live?h/2:cy);
    gl.uniform2f(loc("pixel"),dx,dy);
    gl.uniform1f(loc("diameter"),2*radius+2);
    gl.clearColor(...colorOf(background),1);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const verts=new Float32Array(rows*2048);
    let cache;
    function paint(zoom,x,y,motion,upload) {
      if(motion||upload){
        verts.set(motion?motion.positions:xy);
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1024,rows,gl.RG,gl.FLOAT,verts);
      }
      const scale=motion?zoom:fit*zoom;
      gl.uniform4f(camera,scale*dx,motion?-scale*dy:scale*dy,x*dx,-y*dy);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1i(marker,0);gl.uniform3fv(color,stroke);
      gl.bindVertexArray(edges);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,links.length/2);
      gl.bindVertexArray(null);
      gl.uniform1i(marker,1);gl.uniform3fv(color,fill);
      gl.drawArrays(gl.POINTS,0,xy.length/2);
    }
    function shift(x,y,capture) {
      if(!cache){
        const storage=gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER,storage);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w,h);
        cache=gl.createFramebuffer();
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,cache);
        gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,storage);
        if(gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);cache=null;return false;
        }
      }
      if(capture){
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,cache);
        gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,cache);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if(Math.abs(x)<w && Math.abs(y)<h)
        gl.blitFramebuffer(0,0,w,h,x,-y,w+x,h-y,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      return true;
    }
    return {paint,shift,dispose(){gl.getExtension('WEBGL_lose_context')?.loseContext()}};
  }

  function wasmCanvas(ctx,module,xy,links,style,colors,size) {
    const {cx,cy,sx,sy,fit,background,nodeColor,edgeColor}=style;
    const {width,height}=ctx.canvas;
    const n=xy.length/2;
    const rgba = c => (0xff000000 | (c&255)<<16 | (c&65280) | (c>>>16)&255) >>> 0;
    const bg=rgba(rgb(background)), fg=rgba(rgb(edgeColor)), ink=rgba(rgb(nodeColor));
    const {memory, paint:rasterize, atlas, __heap_base} = new WebAssembly.Instance(module).exports;
    const radius = clamp(size * 2.4, 2, 14), tile = 2 * (Math.ceil(radius) + 1);
    const points=__heap_base.value, indices=points+xy.byteLength, colorStart=indices+links.byteLength;
    const tiles=colorStart+(colors ? colors.byteLength : 0), mask=tiles+tile*tile*256;
    const margin=128, area=(width+2*margin)*(height+2*margin);
    const out=mask+area+(4-area%4)%4;
    const needed=out+4*area;
    if (needed>0x7fffffff) throw new RangeError("Scene exceeds 2 GiB");
    if (needed>memory.buffer.byteLength) memory.grow(Math.ceil((needed-memory.buffer.byteLength)/65536));
    const buffer=memory.buffer;
    const projected=new Float32Array(buffer,points,xy.length);
    new Uint32Array(buffer,indices,links.length).set(links);
    if(colors){
      const target=new Uint32Array(buffer,colorStart,n);
      for(let i=0;i<n;i++)target[i]=rgba(colors[i]);
    }
    atlas(tiles,tile,radius);
    let originX=0, originY=0, left, top, image;
    function present(panX,panY) {
      ctx.fillStyle=background;
      ctx.fillRect(0,0,width,height);
      if(image)ctx.putImageData(image,left+panX-originX,top+panY-originY);
    }
    function paint(zoom,panX,panY,motion) {
      originX=panX; originY=panY;
      const scale=fit*zoom, x0=width/2+panX, y0=height/2+panY;
      let x1=x0-sx*scale/2, x2=x0+sx*scale/2, y1=y0-sy*scale/2, y2=y0+sy*scale/2;
      if(motion){
        x1=y1=Infinity;x2=y2=-Infinity;
        const p=motion.positions;
        for(let i=0;i<p.length;i+=2){
          const x=(p[i]-width/2)*zoom+x0, y=(p[i+1]-height/2)*zoom+y0;
          x1=Math.min(x,x1);x2=Math.max(x,x2);
          y1=Math.min(y,y1);y2=Math.max(y,y2);
          projected[i]=x;projected[i+1]=y;
        }
      }
      left=Math.max(-margin,Math.floor(x1-8));
      top=Math.max(-margin,Math.floor(y1-8));
      const w=Math.min(width+margin,Math.ceil(x2+8))-left;
      const h=Math.min(height+margin,Math.ceil(y2+8))-top;
      if (w<=0 || h<=0) {image=null;present(panX,panY);return;}
      if(motion){
        for(let i=0;i<projected.length;i+=2){
          projected[i]-=left;
          projected[i+1]-=top;
        }
      }else for(let i=0;i<xy.length;i+=2){
        projected[i]=(xy[i]-cx)*scale+x0-left;
        projected[i+1]=(cy-xy[i+1])*scale+y0-top;
      }
      rasterize(points,n,indices,links.length/2,mask,out,w,h,bg,fg,ink,colors?colorStart:0,tiles,tile);
      const pixels=new Uint8ClampedArray(buffer,out,4*w*h);
      if(typeof ImageData!=="undefined") image=new ImageData(pixels,w,h);
      else {
        if(!image || image.width!==w || image.height!==h)image=ctx.createImageData(w,h);
        image.data.set(pixels);
      }
      present(panX,panY);
    }
    function shift(x,y) {
      if(Math.abs(x)>margin || Math.abs(y)>margin)return false;
      present(originX+x,originY+y);
      return true;
    }
    return {paint,shift,padded:true};
  }

  let compiled;
  function kernel() {
    if (compiled !== undefined) return compiled;
    try {
      const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(kernel64) :
        Uint8Array.from(atob(kernel64), c => c.charCodeAt(0));
      compiled = new WebAssembly.Module(bytes);
    } catch (_) {
      // Some notebook CSPs prohibit Wasm. Keep the JS rasterizer available.
      compiled = null;
    }
    return compiled;
  }

  // Public input uses interleaved Float32 coordinates, zero-based Uint32
  // endpoint pairs and optional per-vertex 0xRRGGBB colors.
  function renderBuffers(rootId, xy, links, options = {}) {
    if (!(xy instanceof Float32Array) || !(links instanceof Uint32Array) ||
        !xy.length || xy.length % 2 || links.length % 2) throw new TypeError("Expected coordinate and index pairs");
    const n = xy.length / 2;
    const {colors, size = 1, background = "#ffffff", nodeColor = "#2563eb",
           edgeColor = "#94a3b8"} = options;
    if (colors && (!(colors instanceof Uint32Array) || colors.length !== n)) throw new RangeError("Invalid colors");
    for (const c of [background, nodeColor, edgeColor]) if (rgb(c) === null) throw new TypeError("Expected #RRGGBB");
    if (!Number.isFinite(size) || size <= 0 || size > 2) throw new RangeError("Expected 0 < size <= 2");
    const root = typeof rootId==="string" ? document.getElementById(rootId) : rootId;
    const stage = root && root.querySelector(".large-graphs-jl-stage");
    if (!stage) return null;
    const width = Math.max(1, Math.round(stage.clientWidth || stage.getBoundingClientRect().width || 1));
    const height = Math.max(1, Math.round(stage.clientHeight || stage.getBoundingClientRect().height || 1));
    let xmin=Infinity, xmax=-Infinity, ymin=Infinity, ymax=-Infinity;
    for (let i=0; i<xy.length; i+=2) {
      xmin=Math.min(xmin,xy[i]); xmax=Math.max(xmax,xy[i]);
      ymin=Math.min(ymin,xy[i+1]); ymax=Math.max(ymax,xy[i+1]);
    }
    if (![xmin,xmax,ymin,ymax].every(Number.isFinite)) throw new RangeError("Nonfinite coordinate");
    for (let i=0; i<links.length; i++) if (links[i]>=n) throw new RangeError("Invalid endpoint");
    const sx=xmax-xmin<1e-9 ? 2 : xmax-xmin, sy=ymax-ymin<1e-9 ? 2 : ymax-ymin;
    const cx=(xmin+xmax)/2, cy=(ymin+ymax)/2, fit=Math.min((width-72)/sx,(height-72)/sy);
    const style={cx,cy,sx,sy,fit,background,edgeColor,nodeColor,radius:clamp(size*2.4,2,14),live:!!options.simulation};
    function surface(){
      const c=document.createElement("canvas");
      c.width=width;c.height=height;
      c.style.cssText="width:100%;height:100%;touch-action:none;display:block";
      return c;
    }
    const drawn=options.hideEdges?new Uint32Array(0):links;
    const renderer=options.renderer??(options.software?'software':'auto');
    if(!['canvas','webgl2','software','auto'].includes(renderer))throw RangeError('Unknown renderer');
    let canvas=surface(),engine,gpu=false,backend='software';
    if(!colors && Math.min(width,height)>72 && typeof Path2D!=="undefined" && renderer!=='software'){
      if(!style.live && (renderer==='canvas'||(renderer==='auto'&&n+drawn.length/2<12000))){
        engine=batchCanvas(canvas,xy,drawn,{...style,canvasOnly:renderer==='canvas'});
        if(engine)backend='canvas';
      }else if(renderer!=='canvas'&&typeof WebGL2RenderingContext!=="undefined"){
        try{engine=graphGL(canvas,xy,drawn,style)}catch(_){engine=null}
        gpu=!!engine;
        if(gpu)backend='webgl2';
      }
      if(!engine)canvas=surface();
    }
    if(!engine){
      if(renderer==='webgl2'||renderer==='canvas')throw Error('Requested renderer unavailable for this graph: '+renderer);
      const module = kernel();
      if (!module || width*height>4000000 || Math.max(width,height)>4096 || Math.min(width,height)<=72) {
        const hex = c => "#" + (c&0xffffff).toString(16).padStart(6,"0");
        const nodes = Array.from({length:n}, (_,i)=>({id:i,x:xy[2*i],y:xy[2*i+1],size,
          color:colors ? hex(colors[i]) : nodeColor}));
        const edges = Array.from({length:links.length/2}, (_,i)=>({source:links[2*i],target:links[2*i+1],color:edgeColor}));
        return render(rootId, {nodes,edges,config:{background}}, true);
      }
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      if(!ctx)return null;
      engine=wasmCanvas(ctx,module,xy,drawn,style,colors,size);
    }
    stage.innerHTML="";
    stage.appendChild(canvas);
    let zoom=1,panX=0,panY=0,originX,originY,fullFrame,cached,drag,motion;
    if(options.simulation){
      if(!window.LargeGraphsForce)throw new Error("Load force-viewer.js before enabling simulation");
      const start=new Float32Array(xy.length);
      if(options.simulation.screenCoordinates)start.set(xy);
      else for(let i=0;i<xy.length;i+=2){
        start[i]=width/2+(xy[i]-cx)*fit;
        start[i+1]=height/2+(cy-xy[i+1])*fit;
      }
      motion=window.LargeGraphsForce.attach(canvas,start,links,()=>[zoom,panX,panY],draw,options.simulation);
    }
    function paint(upload){
      originX=panX;originY=panY;cached=false;
      const pad=style.radius+1;
      fullFrame=engine.padded || (Math.abs(panX)+sx*fit*zoom/2+pad<=width/2 &&
                                  Math.abs(panY)+sy*fit*zoom/2+pad<=height/2);
      engine.paint(zoom,panX,panY,motion,upload);
    }
    function draw(){paint(true)}
    function setCamera(k,x,y){
      if(![k,x,y].every(Number.isFinite))throw new RangeError("Invalid camera");
      const prev=zoom,dx=x-originX,dy=y-originY;
      zoom=clamp(k,.25,8);panX=x;panY=y;
      // A whole, uncut frame can be translated exactly by integer pixels.
      if(!motion && prev===zoom && fullFrame && Number.isInteger(dx) && Number.isInteger(dy) &&
         engine.shift(dx,dy,!cached)){cached=true;return}
      paint(false);
    }
    const listeners=new AbortController();
    const listen=(name,fn,opts)=>canvas.addEventListener(name,fn,{...opts,signal:listeners.signal});
    if(gpu){
      listen("webglcontextlost",e=>e.preventDefault());
      listen("webglcontextrestored",()=>{
        const restored=graphGL(canvas,xy,drawn,style);
        if(restored){engine=restored;draw()}
      });
    }
    if(options.interactive!==false){
      listen("wheel",e=>{
        e.preventDefault();
        setCamera(zoom*(e.deltaY>0?.92:1.08),panX,panY);
      },{passive:false});
      listen("pointerdown",e=>{
        canvas.setPointerCapture(e.pointerId);
        drag=motion?.grab(e) ? null : [e.clientX-panX,e.clientY-panY];
      });
      listen("pointermove",e=>{
        if(!motion?.move(e) && drag)setCamera(zoom,e.clientX-drag[0],e.clientY-drag[1]);
      });
      function release(){drag=null;motion?.release()}
      listen("pointerup",release);
      listen("pointercancel",release);
      listen("lostpointercapture",release);
    }
    draw();
    return {redraw:draw,setCamera,motion,canvas,projection:{cx,cy,fit},backend,
      dispose(){listeners.abort();motion?.stop();engine.dispose?.()}};
  }

  function render(rootId, supplied, fallback = false) {
    const root = typeof rootId==="string" ? document.getElementById(rootId) : rootId;
    if (!root) {
      return null;
    }

    const stage = root.querySelector(".large-graphs-jl-stage");
    if (!stage) {
      return null;
    }

    const payload = supplied || parsePayload(root);
    if (!payload) {
      stage.textContent = "Unable to parse graph payload";
      return null;
    }

    stage.innerHTML = "";
    stage.style.position = "relative";

    const width = Math.max(1, Math.round(stage.clientWidth || stage.getBoundingClientRect().width || 1));
    const height = Math.max(1, Math.round(stage.clientHeight || stage.getBoundingClientRect().height || 1));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    stage.appendChild(canvas);

    const hint = document.createElement("div");
    hint.textContent = "Offline mode";
    hint.style.cssText = "position:absolute;right:12px;bottom:10px;font:600 11px/1.2 ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#334155;background:rgba(255,255,255,0.8);padding:4px 8px;border-radius:999px;border:1px solid rgba(148,163,184,0.35);";
    stage.appendChild(hint);

    const screen = canvas.getContext("2d");
    if (!screen) {
      return null;
    }

    const {nodes, edges} = payload;
    const positions = nodes.map(node => ({x: 0, y: 0, node}));
    const nodeMap = new Map();
    for (let i = 0; i < nodes.length; i++) nodeMap.set(String(nodes[i].id), i);
    const indices = new Uint32Array(2 * edges.length);
    let count = 0;
    for (const edge of edges) {
      const source = nodeMap.get(String(edge.source));
      const target = nodeMap.get(String(edge.target));
      if (source === undefined || target === undefined) continue;
      indices[2 * count] = source;
      indices[2 * count + 1] = target;
      edges[count++] = edge;
    }
    edges.length = count;
    const endpoints = indices.subarray(0, 2 * count);

    if (!fallback && nodes.length && edges.length>=512 && kernel()) {
      const size=Number(nodes[0].size)||1, edgeColor=edges[0].color||"#94a3b8";
      const background=payload.config.background||"#ffffff";
      if (size>0 && size<=2 && rgb(background)!==null && rgb(edgeColor)!==null &&
          nodes.every(n=>(Number(n.size)||1)===size && (!n.label || payload.config.labelDensity===0) &&
            rgb(n.color||"#2563eb")!==null && Number.isFinite(Math.fround(n.x)) && Number.isFinite(Math.fround(n.y))) &&
          edges.every(e=>(Number(e.size)||1)===1 && (e.color||"#94a3b8")===edgeColor)) {
        const xy=new Float32Array(2*nodes.length), colors=new Uint32Array(nodes.length);
        for(let i=0;i<nodes.length;i++){
          xy[2*i]=nodes[i].x; xy[2*i+1]=nodes[i].y;
          colors[i]=rgb(nodes[i].color||"#2563eb");
        }
        return renderBuffers(rootId,xy,endpoints,{colors,size,edgeColor,background});
      }
    }
    const baseBounds = boundsFromNodes(nodes);
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let dragStart = null;
    let originX = 0;
    let originY = 0;

    // Keep a bounded border around the viewport for small camera translations.
    const margin = 128;
    let context = screen;
    if (nodes.length + edges.length >= 1000 &&
        (width + 2 * margin) * (height + 2 * margin) <= 4000000) {
      const buffer = document.createElement("canvas");
      buffer.width = width + 2 * margin;
      buffer.height = height + 2 * margin;
      context = buffer.getContext("2d") || screen;
      if (context !== screen) {
        context.translate(margin, margin);
      }
    }

    const background = payload.config.background || "#ffffff";
    const raster = edgeRaster(context, nodes, edges, background, payload.config.labelDensity !== 0);

    function present() {
      screen.clearRect(0, 0, width, height);
      screen.drawImage(context.canvas, originX - panX + margin, originY - panY + margin,
        width, height, 0, 0, width, height);
    }

    function project() {
      const padding = 36;
      const spanX = baseBounds.maxX - baseBounds.minX;
      const spanY = baseBounds.maxY - baseBounds.minY;
      const sx = (width - 2 * padding) / spanX;
      const sy = (height - 2 * padding) / spanY;
      const scale = Math.min(sx, sy) * zoom;
      const cx = (baseBounds.minX + baseBounds.maxX) / 2;
      const cy = (baseBounds.minY + baseBounds.maxY) / 2;
      for (const p of positions) {
        p.x = (Number(p.node.x) - cx) * scale + width / 2 + panX;
        p.y = (cy - Number(p.node.y)) * scale + height / 2 + panY;
      }
      const halfX = Math.abs(spanX * scale) / 2;
      const halfY = Math.abs(spanY * scale) / 2;
      return {x0: width / 2 + panX - halfX, x1: width / 2 + panX + halfX,
              y0: height / 2 + panY - halfY, y1: height / 2 + panY + halfY};
    }

    function drawEdges() {
      context.lineCap = "round";
      context.globalAlpha = 0.7;
      let lastColor, lastWidth;
      for (let i = 0; i < edges.length; i++) {
        const edge = edges[i];
        const a = positions[endpoints[2 * i]];
        const b = positions[endpoints[2 * i + 1]];
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        const color = edge.color || "#94a3b8";
        const width = clamp(Number(edge.size) || 1, 0.5, 6);
        if (color !== lastColor) context.strokeStyle = lastColor = color;
        if (width !== lastWidth) context.lineWidth = lastWidth = width;
        context.stroke();
      }

      context.globalAlpha = 1;
    }

    function drawNodes() {
      let fill;
      for (const p of positions) {
        const node = p.node;
        const radius = clamp((Number(node.size) || 1) * 2.4, 2, 14);
        context.beginPath();
        context.arc(p.x, p.y, radius, 0, 2 * Math.PI);
        const color = node.color || "#2563eb";
        if (fill !== color) context.fillStyle = fill = color;
        context.fill();

        if (payload.config?.labelDensity !== 0 && node.label) {
          context.fillStyle = fill = "#0f172a";
          context.font = "500 12px ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
          context.textBaseline = "middle";
          context.fillText(String(node.label), p.x + radius + 4, p.y);
        }
      }
    }

    function draw() {
      originX = panX;
      originY = panY;
      const pad = context === screen ? 0 : margin;
      context.clearRect(-pad, -pad, width + 2 * pad, height + 2 * pad);
      context.fillStyle = background;
      context.fillRect(-pad, -pad, width + 2 * pad, height + 2 * pad);
      const bounds = project();
      if (!raster) drawEdges();
      const markersDrawn = raster && raster(positions, endpoints, pad, bounds);
      if (!markersDrawn) drawNodes();
      if (context !== screen) {
        present();
      }
    }

    canvas.addEventListener("wheel", function (event) {
      event.preventDefault();
      const direction = event.deltaY > 0 ? -1 : 1;
      const nextZoom = zoom * (1 + direction * 0.08);
      zoom = clamp(nextZoom, 0.25, 8);
      draw();
    }, { passive: false });

    canvas.addEventListener("pointerdown", function (event) {
      dragStart = { x: event.clientX, y: event.clientY, panX, panY };
      canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener("pointermove", function (event) {
      if (!dragStart) {
        return;
      }
      panX = dragStart.panX + (event.clientX - dragStart.x);
      panY = dragStart.panY + (event.clientY - dragStart.y);
      if (context !== screen && Math.abs(panX - originX) <= margin && Math.abs(panY - originY) <= margin) {
        present();
      } else {
        draw();
      }
    });

    function endDrag() {
      dragStart = null;
      if (!Number.isInteger(panX - originX) || !Number.isInteger(panY - originY)) {
        draw();
      }
    }

    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    draw();
    return { redraw: draw };
  }

  function renderPacked(rootId) {
    const data=JSON.parse(document.getElementById(rootId+"-payload").textContent);
    function unpack(str, Type) {
      let bytes;
      if (Uint8Array.fromBase64) bytes=Uint8Array.fromBase64(str);
      else {
        const raw=atob(str);
        bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i);
      }
      if(new Uint8Array(new Uint32Array([1]).buffer)[0]!==1){
        const view=new DataView(bytes.buffer);
        for(let i=0;i<bytes.length;i+=4)view.setUint32(i,view.getUint32(i,true),false);
      }
      return new Type(bytes.buffer);
    }
    return renderBuffers(rootId,unpack(data.xy,Float32Array),unpack(data.links,Uint32Array),{
      ...data,colors:data.colors && unpack(data.colors,Uint32Array)
    });
  }

  window.LargeGraphsOffline = { render, renderBuffers, renderPacked };
})();

(function(){
'use strict';
function shader(n,G,cutoff,theta,audit) {
  const wide=Number(G<=cutoff);
  let levels='', walk='', offset=0;
  for(let g=G;g>=2;g/=2) {
    const parent=offset+g*g;
    if(g>2) levels+=`
@compute @workgroup_size(128)
fn up${g}(@builtin(global_invocation_id) id:vec3u) {
  let i=id.x;
  if(i>=${g*g/4}u){return;}
  let a=${offset}u+2*(i%${g/2}u)+(i/${g/2}u)*${2*g}u;
  cells[${parent}u+i]=cells[a]+cells[a+1]+cells[a+${g}u]+cells[a+${g+1}u];
}`;
    const parentRadius=Number(g/2<=cutoff);
    // The parent neighborhood spans either 2 or 6 columns. Expand the
    // horizontal taps, keeping the original row-major accumulation order.
    if(g!==2 || g>cutoff){
      const lo=-2*parentRadius, hi=1+2*parentRadius;
      let row='';
      for(let dx=lo;dx<=hi;dx++){
        const tests=[];
        if(dx<0)tests.push('x>=0');
        if(dx>1)tests.push('x<'+g);
        if(g<=cutoff){
          if(dx===0||dx===1)tests.push('abs(y-c.y)>1');
          else if(dx===-1||dx===2)tests.push('(abs(y-c.y)>1||abs(x-c.x)>1)');
        }else if(dx===0||dx===1)tests.push('(y!=c.y||x!=c.x)');
        row+=`
        {
          let x=start.x+(${dx});
          if(${tests.join('&&')||'true'}){
            let s=cells[${offset}+y*${g}+x];
            let delta=p-s.xy/max(1.0,s.z);
            rep+=delta*(s.z/max(dot(delta,delta),1e-12));
          }
        }`;
      }
      walk+=`
  {
    let c=home/${G/g};
    let start=(c/2)*2;
    for(var y=max(0,start.y+(${lo}));y<=min(${g-1},start.y+${hi});y++){
      ${row}
    }
  }`;
    }
    offset=parent;
  }
  const bh=`
  let span=vec2f(f32(atomicLoad(&box.xmax)-atomicLoad(&box.xmin)),f32(atomicLoad(&box.ymax)-atomicLoad(&box.ymin)))/65536.;
  let side=max(span.x,span.y);
  var g=2;
  var cell=vec2i(0);
  loop {
    let index=cell.y*g+cell.x;
    let s=cells[(G*G-g*g)*4/3+index];
    let delta=p-s.xy/max(1.,s.z);
    let width=side/f32(g);
    if(s.z>0.){
      if(any(cell!=home/(G/g)) && width*width<${theta*theta}*dot(delta,delta)){
        rep+=delta*(s.z/max(dot(delta,delta),1e-12));
      }else if(g<G){
        g*=2;cell*=2;continue;
      }else{
        var h=atomicLoad(&heads[index]);
        while(h>0u){
          let d=p-pos[h-1];
          rep+=d/max(dot(d,d),1e-12);
          h=links[h-1];
        }
      }
    }
    while(all((cell & vec2i(1))==vec2i(1))){
      cell/=2;g/=2;
    }
    if(g==1){break;}
    cell+=select(vec2i(1,0),vec2i(-1,1),(cell.x & 1)==1);
  }`;
  return `
const N=${n}u;
const G=${G};
struct Box { xmin:atomic<i32>, ymin:atomic<i32>, xmax:atomic<i32>, ymax:atomic<i32> }
@group(0) @binding(0) var<storage,read> pos:array<vec2f>;
@group(0) @binding(1) var<storage,read_write> outpos:array<vec2f>;
@group(0) @binding(2) var<storage,read> csr:array<u32>;
@group(0) @binding(3) var<storage,read_write> heads:array<atomic<u32>>;
@group(0) @binding(4) var<storage,read_write> links:array<u32>;
@group(0) @binding(5) var<storage,read_write> cells:array<vec4f>;
@group(0) @binding(6) var<storage,read_write> box:Box;
${audit?'@group(0) @binding(7) var<storage,read_write> check:array<vec2f>;':''}
@group(0) @binding(8) var<uniform> temp:vec4f;
fn coord(p:vec2f)->vec2i{
  let lo=vec2f(f32(atomicLoad(&box.xmin)),f32(atomicLoad(&box.ymin)));
  let hi=vec2f(f32(atomicLoad(&box.xmax)),f32(atomicLoad(&box.ymax)));
  return clamp(vec2i((p*65536.-lo)*f32(G)/max(hi-lo,vec2f(1.))),vec2i(0),vec2i(G-1));
}
@compute @workgroup_size(128)
fn reset(@builtin(global_invocation_id) id:vec3u){
  atomicStore(&heads[id.x],0u);
  if(id.x==0u){
    atomicStore(&box.xmin,2147483647);atomicStore(&box.ymin,2147483647);
    atomicStore(&box.xmax,-2147483647);atomicStore(&box.ymax,-2147483647);
  }
}
@compute @workgroup_size(128)
fn bounds(@builtin(global_invocation_id) id:vec3u){
  // Each invocation performs a local reduction before touching the global box.
  let start=id.x*8;
  if(start>=N){return;}
  var lo=pos[start];
  var hi=lo;
  for(var j=1u;j<8u;j++){
    let p=pos[min(N-1,start+j)];
    lo=min(lo,p);hi=max(hi,p);
  }
  let q=vec2i(lo*65536.);
  let m=vec2i(hi*65536.);
  atomicMin(&box.xmin,q.x);atomicMin(&box.ymin,q.y);
  atomicMax(&box.xmax,m.x);atomicMax(&box.ymax,m.y);
}
@compute @workgroup_size(128)
fn scatter(@builtin(global_invocation_id) id:vec3u){
  let i=id.x;if(i>=N){return;}
  let c=coord(pos[i]);
  links[i]=atomicExchange(&heads[c.y*G+c.x],i+1);
}
@compute @workgroup_size(128)
fn sum(@builtin(global_invocation_id) id:vec3u){
  var h=atomicLoad(&heads[id.x]);
  var s=vec4f(0.);
  while(h>0u){s+=vec4f(pos[h-1],1.,0.);h=links[h-1];}
  cells[id.x]=s;
}
${levels}
@compute @workgroup_size(128)
fn stepFR(@builtin(global_invocation_id) id:vec3u){
  let i=id.x;if(i>=N){return;}
  let p=pos[i];let home=coord(p);
  var rep=vec2f(0.);
  ${theta ? bh : `for(var y=max(0,home.y-${wide});y<=min(G-1,home.y+${wide});y++){
    for(var x=max(0,home.x-${wide});x<=min(G-1,home.x+${wide});x++){
      var h=atomicLoad(&heads[y*G+x]);
      while(h>0u){
        let d=p-pos[h-1];
        rep+=d/max(dot(d,d),1e-12);
        h=links[h-1];
      }
    }
  }
  ${walk}`}
  ${audit?'check[i]=rep;':''}
  var attr=vec2f(0.);
  ${audit?'var count=0u;':''}
  var j=csr[i];
  let end=csr[i+1];
  // Issue independent gathers together. Sum in CSR order, then handle the tail.
  for(;j+4u<=end;j+=4u){
    ${audit?'count+=4u;':''}
    ${Array.from({length:4},(_,i)=>`let d${i}=pos[csr[N+1+j+${i}u]]-p;`).join('\n    ')}
    ${Array.from({length:4},(_,i)=>`attr+=d${i}*length(d${i});`).join('\n    ')}
  }
  for(;j<end;j++){
    ${audit?'count++;':''}
    let d=pos[csr[N+1+j]]-p;
    attr+=d*length(d);
  }
  ${audit?'check[N+i]+=vec2f(1.,f32(count));':''}
  let k=inverseSqrt(f32(N));
  let force=rep*k*k+attr/k;
  outpos[i]=p+force*min(1.,temp.x/max(length(force),1e-12));
}`;
}

async function prepare(device,n,csr,G,wide,seed,theta,allocated,audit=true){
  const B=GPUBufferUsage,q=device.queue;
  function buf(size,usage=B.STORAGE|B.COPY_DST|B.COPY_SRC){
    const b=device.createBuffer({size,usage});allocated.push(b);return b;
  }
  const xy=[buf(n*8),buf(n*8)],graph=buf(csr.byteLength),heads=buf(G*G*4),links=buf(n*4);
  const cells=buf(G*G*24),box=buf(16),check=audit?buf(n*16):null,temp=buf(16,B.UNIFORM|B.COPY_DST);
  const read=buf(n*(audit?32:8),B.MAP_READ|B.COPY_DST);
  let state=seed;
  const init=new Float32Array(n*2);
  for(let i=0;i<init.length;i++){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    init[i]=state/4294967296;
  }
  q.writeBuffer(graph,0,csr);
  const module=device.createShaderModule({code:shader(n,G,wide,theta||0,audit)});
  const errors=(await module.getCompilationInfo()).messages.filter(e=>e.type==='error');
  if(errors.length)throw Error(errors.map(e=>e.lineNum+' '+e.message).join('\n'));
  const layout=device.createBindGroupLayout({entries:Array.from({length:9},(_,binding)=>({
    binding,visibility:GPUShaderStage.COMPUTE,buffer:{type:binding===8?'uniform':[0,2].includes(binding)?'read-only-storage':'storage'}
  })).filter(e=>audit||e.binding!==7)});
  const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[layout]});
  const groups=xy.map((p,i)=>device.createBindGroup({layout,entries:[p,xy[1-i],graph,heads,links,cells,box,check,temp].map((buffer,binding)=>({binding,resource:{buffer}})).filter(e=>e.resource.buffer)}));
  const jobs=[['reset',G*G],['bounds',Math.ceil(n/8)],['scatter',n],['sum',G*G]];
  // With a one-cell radius, every cell at 2×2 is already covered.
  for(let g=G;g>(theta||wide<2?2:4);g/=2)jobs.push(['up'+g,g*g/4]);
  jobs.push(['stepFR',n]);
  const pipes=await Promise.all(jobs.map(async([entryPoint,size])=>[await device.createComputePipelineAsync({
    layout:pipelineLayout,compute:{module,entryPoint}}),Math.ceil(size/128)]));
  const uniform=new Float32Array(4);
  function batch(count,temperature,source=0){
    uniform[0]=temperature;
    q.writeBuffer(temp,0,uniform);
    const enc=device.createCommandEncoder(),pass=enc.beginComputePass();
    for(let i=0;i<count;i++){
      pass.setBindGroup(0,groups[(source+i)%2]);
      for(let j=0;j<pipes.length;j++){pass.setPipeline(pipes[j][0]);pass.dispatchWorkgroups(pipes[j][1]);}
    }
    pass.end();q.submit([enc.finish()]);
  }

  return {batch,xy,init,check,read};
}
window.TenraGrid={prepare};
})();

(function(){
  'use strict';
  const active=new WeakMap();
  function render(id,positions,edges,options={}){
    const root=typeof id==='string'?document.getElementById(id):id;
    if(!root)throw new Error('Missing graph container: '+id);
    if(root.clientWidth<=72||root.clientHeight<=72)throw new RangeError('Provide a visible container larger than 72px in each dimension');
    const stage=document.createElement('div');
    stage.className='large-graphs-jl-stage';
    stage.style.cssText='position:relative;width:100%;height:100%;overflow:hidden';
    const previous=active.get(root);
    root.prepend(stage);
    let view;
    try{
      view=window.LargeGraphsOffline.renderBuffers(root,positions,edges,options);
      if(!view?.setCamera || (options.simulation&&!view.motion))
        throw new Error('Unsupported canvas configuration. Try a smaller viewport or enable WebGL2.');
    }catch(error){stage.remove();throw error;}
    previous?.destroy();
    const dispose=view.dispose;
    let destroyed=false;
    view.destroy=()=>{
      if(destroyed)return;
      destroyed=true;
      dispose?.();
      view.motion?.stop();
      stage.remove();
      if(active.get(root)===view)active.delete(root);
    };
    active.set(root,view);
    return view;
  }

  function adjacency(n,edges){
    if(!Number.isSafeInteger(n)||n<1||n>8388480)throw new RangeError('Invalid vertex count');
    if(!(edges instanceof Uint32Array)||edges.length%2)throw new TypeError('Expected Uint32Array endpoint pairs');
    const csr=new Uint32Array(n+1+edges.length);
    for(let j=0;j<edges.length;j++){
      const i=edges[j];
      if(i>=n)throw new RangeError('Invalid endpoint');
      csr[i+1]++;
    }
    // Use the shifted row offsets as insertion cursors. After the last edge
    // of each vertex, they are exactly the row ends required by CSR.
    let offset=0;
    for(let i=1;i<=n;i++){
      const count=csr[i];
      csr[i]=offset;
      offset+=count;
    }
    const neighbors=csr.subarray(n+1);
    for(let i=0;i<edges.length;i+=2){
      const a=edges[i],b=edges[i+1];
      neighbors[csr[a+1]++]=b;
      neighbors[csr[b+1]++]=a;
    }
    return csr;
  }

  async function layoutGPU(n,edges,{steps=300,cutoff=32,seed=42}={}){
    if(!Number.isSafeInteger(steps)||steps<1||steps>10000||![32,256].includes(cutoff)||!Number.isInteger(seed))
      throw new RangeError('Invalid layout parameters');
    const csr=adjacency(n,edges);
    if(typeof navigator==='undefined')throw Error('WebGPU unavailable');
    const adapter=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
    if(!adapter)throw new Error('WebGPU unavailable');
    const device=await adapter.requestDevice(),allocated=[];
    try{
      if(Math.max(csr.byteLength,n*8)>device.limits.maxStorageBufferBindingSize)
        throw new RangeError('Graph exceeds the WebGPU device buffer limit');
      device.pushErrorScope('validation');
      const {batch,xy,init,read}=await window.TenraGrid.prepare(device,n,csr,256,cutoff,seed,0,allocated,false);
      device.queue.writeBuffer(xy[0],0,init);
      for(let i=0;i<steps;i+=20)batch(Math.min(20,steps-i),.02*Math.pow(.005,i/steps));
      const enc=device.createCommandEncoder();
      enc.copyBufferToBuffer(xy[steps%2],0,read,0,n*8);
      device.queue.submit([enc.finish()]);
      const error=await device.popErrorScope();
      if(error)throw new Error(error.message);
      await read.mapAsync(GPUMapMode.READ);
      const positions=new Float32Array(read.getMappedRange()).slice();
      read.unmap();
      for(let i=0;i<positions.length;i++)if(!Number.isFinite(positions[i]))throw new Error('Nonfinite positions');
      return positions;
    }finally{
      allocated.forEach(buffer=>buffer.destroy());
      device.destroy();
    }
  }
  window.Tenra={render,layoutGPU,adjacency,force:window.LargeGraphsForce.create};
})();

(function(){
  'use strict';
  // A position texture stores rest coordinates, community and luminosity.
  // Two floating point targets store displacement.xy and velocity.zw.
  window.Tenra.atlas=function(canvas,palette){
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
    if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('Requires WebGL 2 with floating-point render targets.');
    const W=2048;
    const prefix=`#version 300 es
    precision highp float;
    precision highp int;
    uniform highp sampler2D rest;
    uniform highp sampler2D state;
    uniform highp usampler2D links;
    ivec2 cell(int id){return ivec2(id&2047,id>>11);}
    vec4 readState(int id){return texelFetch(state,cell(id),0);}
    vec4 node(int id){return texelFetch(rest,cell(id),0);}
    `;
    function program(v,f){
      const p=gl.createProgram();
      for(const [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,prefix+code);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      const u={};
      for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
        const name=gl.getActiveUniform(p,i).name.split('[')[0];
        u[name]=gl.getUniformLocation(p,name);
      }
      for(const [i,k] of ['rest','state','links'].entries())if(u[k])gl.uniform1i(u[k],i);
      return {p,u};
    }
    const step=program(`
      void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`,`
      uniform vec4 pointer;
      uniform vec4 wave;
      uniform vec3 clock;
      out vec4 result;
      vec2 spring(vec2 p,vec2 d,int j){
        vec2 ref=node(j).xy-p;
        vec2 diff=readState(j).xy-d;
        vec2 r=ref+diff;
        // A fixed natural length lets unequal edges relax without an external drive.
        float strain=1.-(12./355.)*inversesqrt(dot(r,r)+.000004);
        vec2 force=.014*r*clamp(strain,-2.,1.);
        return force*min(1.,.006/max(.00001,length(force)));
      }
      void main(){
        ivec2 tc=ivec2(gl_FragCoord.xy);
        int i=tc.y*2048+tc.x;
        vec4 base=node(i),q=readState(i);
        vec2 p=base.xy,d=q.xy,v=q.zw;
        uvec2 pair=texelFetch(links,tc,0).xy;
        vec2 f=spring(p,d,int(pair.x))+spring(p,d,int(pair.y));
        vec2 r=p+d-pointer.xy;
        float w=max(0.,1.-length(r)/max(.001,pointer.z));
        f+=pointer.w*w*w*r*.55;
        vec2 a=p-wave.xy;
        float l=length(a);
        float front=(l-wave.z)*10.;
        f+=a/max(l,.01)*(.009*wave.w*exp(-front*front));
        f-=d*.024;
        if(i==int(clock.z)){d=pointer.xy-p;v=vec2(0);}
        else{
          v=(v+f*clock.y)*exp(-.30*clock.y);
          d+=v*clock.y;
          // Limit excursion during repeated pulses, allowing dragged nodes to return smoothly.
          float radius=max(.32,length(q.xy)*exp(-.05*clock.y));
          d*=min(1.,radius/max(.0001,length(d)));
        }
        result=vec4(d,v);
      }`);
    function makeDraw(dots){
      const draw=program(`
        uniform vec4 camera;
        uniform vec3 colors[${palette.length}];
        uniform vec4 style;
        const bool dots=${dots};
        out vec3 ink;
        void main(){
          int id=gl_VertexID;
          vec4 b=node(id);
          vec4 s=readState(id);
          gl_Position=vec4((b.xy+s.xy-camera.xy)*camera.zw,0.,1.);
          float h=b.w;
          float size=style.x*(1.+h*2.4);
          gl_PointSize=size;
          vec3 hue=colors[int(b.z)];
          hue*=hue;
          vec3 c=mix(hue,vec3(.94,.97,1.),min(1.,h*h*.64+length(s.zw)*3.));
          ink=dots?c*(.42+h*.65)*style.y:c*style.z;
        }`,`
        const bool dots=${dots};
        in vec3 ink;
        out vec4 result;
        void main(){
          float a=1.;
          if(dots){
            vec2 q=gl_PointCoord*2.-1.;
            float r=dot(q,q);
            a=max(0.,1.-r)*(.27+.73*exp(-5.*r));
          }
          result=vec4(ink*a,1.);
        }`);
      gl.uniform3fv(draw.u.colors,palette.flat());
      return draw;
    }
    const dots=makeDraw(true),lines=makeDraw(false);
    // Accumulate linear light before mapping bright, overlapping edges to the display.
    const resolve=program(`
      void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`,`
      out vec4 result;
      void main(){
        vec2 uv=gl_FragCoord.xy/vec2(textureSize(rest,0));
        vec3 c=texture(rest,uv).rgb;
        vec2 offset=vec2(2.5)/vec2(textureSize(rest,0));
        vec3 halo=texture(rest,uv+offset).rgb+texture(rest,uv-offset).rgb;
        offset.y=-offset.y;
        halo+=texture(rest,uv+offset).rgb+texture(rest,uv-offset).rgb;
        c+=halo*.045;
        float peak=max(max(c.r,c.g),c.b);
        c=c/(.72+peak);
        c=mix(c,vec3(1.),.72*smoothstep(1.4,12.,peak));
        result=vec4(vec3(.012,.022,.062)+sqrt(c)*.93,1.);
      }`);
    const light=gl.createTexture(),scene=gl.createFramebuffer();
    let width=0,height=0;
    function beginScene(){
      gl.bindFramebuffer(gl.FRAMEBUFFER,scene);
      if(width!==canvas.width||height!==canvas.height){
        width=canvas.width;height=canvas.height;
        bind(3,light);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,width,height,0,gl.RGBA,gl.HALF_FLOAT,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,light,0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('HDR target unavailable');
      }
      gl.viewport(0,0,width,height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    }
    const element=gl.createBuffer();
    let streamed=null,n=0,H=0,turn=0,tex=[],fb=[],ranges=[];
    // In Starweave each community occupies a contiguous ID interval. Keep
    // its outgoing bridges in order, even if both ends are off screen.
    function classify(base,targets,starts){
      ranges=[];
      if(starts&&(starts.length<2||starts[0]!==0||starts[starts.length-1]!==n))
        throw RangeError('Invalid community boundaries');
      const bridges=[];
      if(starts)for(let c=1;c<starts.length;c++){
        const first=starts[c-1],end=starts[c],offset=bridges.length;
        if(!Number.isInteger(end)||end<=first)throw RangeError('Invalid community interval');
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
        for(let i=first;i<end;i++){
          const x=base[i*4],y=base[i*4+1];
          x0=Math.min(x0,x);x1=Math.max(x1,x);
          y0=Math.min(y0,y);y1=Math.max(y1,y);
          for(let j=2*i;j<2*i+2;j++)if(targets[j]<first||targets[j]>=end)bridges.push(i,targets[j]);
        }
        ranges.push({first,end,x0,x1,y0,y1,drift:.321,offset:(4*n+offset)*4,length:bridges.length-offset});
      }
      return bridges;
    }
    function texture(internal,format,type,data){
      const t=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,t);
      for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D,0,internal,W,H,0,format,type,data);
      tex.push(t);
      return t;
    }
    function load(count,base,targets,starts){
      streamed=null;n=count;H=Math.ceil(n/W);turn=0;
      if(base.length!==W*H*4||targets.length!==W*H*2)throw Error('Unexpected graph buffer dimensions');
      for(const t of tex)gl.deleteTexture(t);
      for(const f of fb)gl.deleteFramebuffer(f);
      tex=[];fb=[];
      texture(gl.RGBA32F,gl.RGBA,gl.FLOAT,base);
      texture(gl.RG32UI,gl.RG_INTEGER,gl.UNSIGNED_INT,targets);
      for(let i=0;i<2;i++){
        const t=texture(gl.RGBA32F,gl.RGBA,gl.FLOAT,null);
        const f=gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER,f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Float framebuffer unavailable');
        fb.push(f);
      }
      const bridges=classify(base,targets,starts);
      const indices=new Uint32Array(n*4+bridges.length);
      indices.set(bridges,n*4);
      for(let i=0;i<n;i++){
        indices[4*i]=indices[4*i+2]=i;
        indices[4*i+1]=targets[2*i];indices[4*i+3]=targets[2*i+1];
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,element);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Graph upload failed');
    }
    function bind(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)}
    // External layout mode supplies absolute coordinates, including after a camera change.
    function setPositions(xy,base){
      if(xy.length!==2*n||base.length!==W*H*4)throw RangeError('Position count mismatch');
      if(!streamed)streamed=base.slice();
      for(let i=0;i<n;i++){
        streamed[4*i]=xy[2*i];streamed[4*i+1]=xy[2*i+1];
      }
      bind(0,tex[0]);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA,gl.FLOAT,streamed);
    }
    function frame(cam,clock,pointer,wave,showEdges,scale){
      bind(0,tex[0]);bind(1,tex[turn+2]);bind(2,tex[1]);
      if(clock[1]>0){
        gl.disable(gl.BLEND);gl.useProgram(step.p);
        gl.uniform4fv(step.u.pointer,pointer);gl.uniform4fv(step.u.wave,wave);gl.uniform3fv(step.u.clock,clock);
        turn=1-turn;gl.bindFramebuffer(gl.FRAMEBUFFER,fb[turn]);gl.viewport(0,0,W,H);
        gl.drawArrays(gl.TRIANGLES,0,3);bind(1,tex[turn+2]);
      }
      beginScene();
      // Bound all nodes by the same excursion cap as the integration shader.
      // A pinned node can move farther. Include its whole community's span
      // until the decaying displacement bound returns to normal.
      let clipped=false;
      const rx=(1+44/width)/cam[2],ry=(1+44/height)/cam[3];
      const decay=Math.exp(-.04*clock[1]);
      for(const r of ranges){
        if(clock[1]>0){
          r.drift=Math.max(.321,r.drift*decay);
          if(clock[2]>=r.first&&clock[2]<r.end)
            r.drift=Math.max(r.drift,Math.hypot(Math.max(Math.abs(pointer[0]-r.x0),Math.abs(pointer[0]-r.x1)),
                                                Math.max(Math.abs(pointer[1]-r.y0),Math.abs(pointer[1]-r.y1)))+.001);
        }
        const dx=rx+r.drift,dy=ry+r.drift;
        r.visible=!!streamed||r.x0<=cam[0]+dx&&r.x1>=cam[0]-dx&&r.y0<=cam[1]+dy&&r.y1>=cam[1]-dy;
        if(!r.visible)clipped=true;
      }
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
      const z=Math.max(1,scale),density=Math.min(1,Math.pow(140000/n,.52)*Math.pow(z,.67));
      if(showEdges){
        gl.useProgram(lines.p);gl.uniform4fv(lines.u.camera,cam);
        gl.uniform4f(lines.u.style,0,0,.002+.012*density,1);
        if(!clipped)gl.drawElements(gl.LINES,n*4,gl.UNSIGNED_INT,0);
        else for(const r of ranges){
          if(r.visible)gl.drawElements(gl.LINES,4*(r.end-r.first),gl.UNSIGNED_INT,r.first*16);
          else if(r.length)gl.drawElements(gl.LINES,r.length,gl.UNSIGNED_INT,r.offset);
        }
      }
      gl.useProgram(dots.p);gl.uniform4fv(dots.u.camera,cam);
      gl.uniform4f(dots.u.style,Math.min(12,(1.75+.56*density)*Math.pow(z,.26)),.09+.54*density,0,1);
      if(!clipped)gl.drawArrays(gl.POINTS,0,n);
      else for(const r of ranges)if(r.visible)gl.drawArrays(gl.POINTS,r.first,r.end-r.first);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.disable(gl.BLEND);gl.useProgram(resolve.p);bind(0,light);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    // Project all candidates onto one pixel. Depth selects the nearest
    // center within the hit radius, with ties going to the lowest index.
    // Only the winning 32-bit ID crosses the GPU/CPU boundary.
    const picker=program(`
      uniform vec3 hit;
      flat out highp uint id;
      void main(){
        id=uint(gl_VertexID)+1u;
        vec2 delta=(node(gl_VertexID).xy-hit.xy)+readState(gl_VertexID).xy;
        float d=length(delta)*hit.z;
        gl_Position=vec4(0.,0.,d*2.-1.,1.);
        gl_PointSize=1.;
      }`,`
      flat in highp uint id;
      layout(location=0) out highp uint value;
      void main(){value=id;}`);
    const target=gl.createFramebuffer(),winner=new Uint32Array(4);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    for(const [format,attachment] of [[gl.R32UI,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
      const buffer=gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER,buffer);
      gl.renderbufferStorage(gl.RENDERBUFFER,format,1,1);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,buffer);
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Picking framebuffer unavailable');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    function pick(x,y,radius){
      bind(0,tex[0]);bind(1,tex[turn+2]);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.viewport(0,0,1,1);
      gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
      winner[0]=0;
      gl.clearBufferuiv(gl.COLOR,0,winner);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(picker.p);
      gl.uniform3f(picker.u.hit,x,y,1/radius);
      gl.drawArrays(gl.POINTS,0,n);
      gl.readPixels(0,0,1,1,gl.RGBA_INTEGER,gl.UNSIGNED_INT,winner);
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      return winner[0]-1;
    }
    function positions(){
      const out=new Float32Array(W*H*4);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb[turn]);
      gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,out);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      return out;
    }
    return {load,setPositions,frame,pick,positions,check:()=>!gl.isContextLost()&&gl.getError()===gl.NO_ERROR};
  };
})();

(function(Tenra) {
  'use strict';
  const threshold=32;

  function indexGraph(n,edges,budget=32768,reorder=false,neighborhoods=0) {
    const threshold=32;
    if(!Number.isSafeInteger(n)||n<1||n>200000000)throw RangeError('Expected 1 to 200,000,000 nodes');
    if(!(edges instanceof Uint32Array)||edges.length%2)throw TypeError('Expected Uint32Array endpoint pairs');
    if(!Number.isSafeInteger(budget)||budget<0)throw RangeError('Invalid edge display budget');
    if(!Number.isInteger(neighborhoods)||neighborhoods<0||neighborhoods>16)throw RangeError('Expected 0 to 16 neighborhoods');
    const m=edges.length/2,k=Math.min(m,budget);
    let offsets=new Uint32Array(n+1),ids=new Uint32Array(Math.max(1,edges.length));
    for(let i=0;i<edges.length;i++){
      const a=edges[i];
      if(a>=n)throw RangeError('Invalid endpoint at '+i);
      offsets[a+1]++;
    }
    let cursor=0,heavy=0,maxDegree=0,isolates=0;
    for(let i=1;i<=n;i++){
      const degree=offsets[i];
      if(degree>threshold)heavy++;
      if(!degree)isolates++;
      maxDegree=Math.max(degree,maxDegree);
      offsets[i]=cursor;
      cursor+=degree;
    }
    for(let i=0;i<edges.length;i+=2){
      const a=edges[i],b=edges[i+1];
      ids[offsets[a+1]++]=b;
      ids[offsets[b+1]++]=a;
    }
    const hubs=new Uint32Array(Math.max(1,heavy));
    if(heavy)for(let i=0,j=0;i<n;i++)if(offsets[i+1]-offsets[i]>threshold)hubs[j++]=i;
    const lines=new Uint32Array(Math.max(2,k*2));
    for(let i=0;i<k;i++){
      const base=2*Math.floor((i+.5)*m/k);
      lines[2*i]=edges[base];lines[2*i+1]=edges[base+1];
    }
    let order=null;
    if(reorder){
      const rank=new Uint32Array(n);
      order=new Uint32Array(n);
      let tail=0,head=0;
      for(let root=0;root<n;root++){
        if(rank[root])continue;
        order[tail]=root;rank[root]=++tail;
        while(head<tail){
          const v=order[head++],end=offsets[v+1];
          for(let k=offsets[v];k<end;k++){
            const u=ids[k];
            if(!rank[u]){order[tail]=u;rank[u]=++tail}
          }
        }
      }
      const cols=new Uint32Array(ids.length),rows=new Uint32Array(n+1);
      let j=0;
      for(let i=0;i<n;i++){
        const v=order[i],end=offsets[v+1];
        for(let k=offsets[v];k<end;k++)cols[j++]=rank[ids[k]]-1;
        rows[i+1]=j;
      }
      for(let i=0;i<k*2;i++)lines[i]=rank[lines[i]]-1;
      for(let i=0;i<heavy;i++)hubs[i]=rank[hubs[i]]-1;
      offsets=rows;ids=cols;
    }
    const samples=[];
    for(let t=0;t<neighborhoods;t++){
      const root=k?lines[2*Math.floor((t+.5)*k/neighborhoods)]:m?ids[Math.floor((t+.5)*ids.length/neighborhoods)]:Math.floor((t+.5)*n/neighborhoods);
      const nodes=[root],seen=new Set(nodes),links=[];
      // A bounded fan-out keeps a single large hub from filling the sample.
      for(let i=0;i<nodes.length&&nodes.length<64;i++){
        const u=nodes[i];
        let added=0;
        for(let j=offsets[u];j<offsets[u+1]&&added<3&&nodes.length<64;j++){
          const v=ids[j];
          if(!seen.has(v)){seen.add(v);nodes.push(v);added++}
        }
      }
      for(const u of nodes){
        const linked=new Set();
        for(let j=offsets[u];j<offsets[u+1];j++){
          const v=ids[j];
          if(u<v&&seen.has(v)&&!linked.has(v)){links.push(u,v);linked.add(v)}
        }
      }
      samples.push({nodes,links,root:order?order[root]:root});
    }
    return {offsets,ids,hubs,lines,order,samples,stats:{n,m,heavy,isolates,maxDegree,displayEdges:k,reorder}};
  }

  async function prepare(n,edges,budget,reorder,consume,neighborhoods){
    if(n<1000000||edges.buffer.byteLength>0x7fffffff||typeof Worker==='undefined')return indexGraph(n,edges,budget,reorder,neighborhoods);
    const body='const indexGraph='+indexGraph.toString()+';'+`
      onmessage=({data})=>{
        try{
          const graph=indexGraph(...data);
          postMessage(graph,Object.values(graph).filter(ArrayBuffer.isView).map(x=>x.buffer));
        }catch(e){postMessage({error:e.message})}
      };`;
    const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}));
    const worker=new Worker(url);
    try{
      return await new Promise((resolve,reject)=>{
        worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
        worker.onerror=e=>reject(Error(e.message));
        worker.postMessage([n,edges,budget,reorder,neighborhoods],consume?[edges.buffer]:[]);
      });
    }finally{worker.terminate();URL.revokeObjectURL(url)}
  }

  function kernel(n,w,h,heavy,charge,seedBlock,monochrome) {
    return `
const N=${n}u;
const W=${w}u;
const H=${h}u;
struct Camera { view:vec4f, brush:vec4f, force:vec4f }
@group(0) @binding(0) var<storage,read> src:array<u32>;
@group(0) @binding(1) var<storage,read_write> dst:array<u32>;
@group(0) @binding(2) var<storage,read> rows:array<u32>;
@group(0) @binding(3) var<storage,read> cols:array<u32>;
@group(0) @binding(4) var<storage,read_write> bins:array<atomic<u32>>;
@group(0) @binding(5) var<uniform> cam:Camera;
@group(0) @binding(6) var<storage,read> hubs:array<u32>;
@group(0) @binding(7) var<storage,read_write> visits:array<atomic<u32>>;
@group(0) @binding(8) var<storage,read> image:array<u32>;
@group(0) @binding(9) var<storage,read> lines:array<u32>;

@group(0) @binding(10) var forceImage:texture_storage_2d<rgba16float,write>;
@group(0) @binding(11) var field:texture_2d<f32>;
@group(0) @binding(12) var filterField:sampler;
@compute @workgroup_size(8,8)
fn chargeGrid(@builtin(global_invocation_id) g:vec3u){
  let x=(vec2f(g.xy)+0.5)/24.-1.;
  var f=vec2f(0.);
  const K=min(N,4096u);
  for(var j=0u;j<K;j++){
    let id=j*(N/K)+(j*(N%K))/K;
    let delta=x-unpack2x16snorm(src[id]);
    f+=delta/(dot(delta,delta)+0.0025);
  }
  textureStore(forceImage,vec2i(g.xy),vec4f(f/f32(K)-2.8*x,0.,0.));
}

fn rand(id:u32)->f32 {
  var x=id*747796405u+2891336453u;
  x=((x>>((x>>28u)+4u))^x)*277803737u;
  return f32((x>>22u)^x)*2.32830644e-10;
}
@compute @workgroup_size(256)
fn seed(@builtin(global_invocation_id) g:vec3u){
  let i=g.x+1048576u*g.y;
  if(i>=N){return;}
  let a=rand(2u*i)*6.2831853;
  var p=0.92*sqrt(rand(2u*i+1u))*vec2f(cos(a),sin(a));
  if(${seedBlock}u>0u){
    let g=i/max(1u,${seedBlock}u);
    let angle=rand(g+N)*6.2831853;
    let center=0.74*sqrt(rand(g+2u*N))*vec2f(cos(angle),sin(angle));
    p=p*0.055+center;
  }
  dst[i]=pack2x16snorm(p);
}
fn screen(p:vec2f)->vec2f {
  return (p-cam.view.xy)*cam.view.z+vec2f(f32(W),f32(H))*0.5;
}
fn spring(p:vec2f,j:u32)->vec2f {
  let q=unpack2x16snorm(src[cols[j]]);
  let d=q-p;
  return d*(1.-cam.force.x*inverseSqrt(max(dot(d,d),1e-12)));
}
fn deposit(p:vec2f){
  let pixel=vec2i(floor(screen(p)));
  if(u32(pixel.x)<W && u32(pixel.y)<H){
    atomicAdd(&bins[u32(pixel.y)*W+u32(pixel.x)],1u);
  }
}
@compute @workgroup_size(256)
fn recount(@builtin(global_invocation_id) g:vec3u){
  let i=g.x+1048576u*g.y;
  if(i<N){deposit(unpack2x16snorm(src[i]));}
}
fn integrate(i:u32,p:vec2f,f:vec2f,degree:u32){
  var a=f/f32(max(1u,degree));
  ${charge?'a+=f32('+charge+')*textureSampleLevel(field,filterField,0.5*p+0.5,0.).xy;':''}
  if(cam.brush.w!=0.){
    let d=p-cam.brush.xy;
    a+=d*max(0.,1.-dot(d,d)*cam.brush.z)*cam.brush.w;
  }
  let prev=unpack2x16snorm(dst[i]);
  let q=p+(p-prev)*cam.force.z+a*cam.force.y;
  dst[i]=pack2x16snorm(q);
  deposit(p);
  if(cam.view.w>0.){atomicAdd(&visits[i%65536u],degree);}
}
@compute @workgroup_size(256)
fn update(@builtin(global_invocation_id) g:vec3u){
  let i=g.x+1048576u*g.y;
  if(i>=N){return;}
  let lo=rows[i];let hi=rows[i+1u];
  if(hi-lo>${threshold}u){return;}
  let p=unpack2x16snorm(src[i]);
  var f=vec2f(0.);
  if(lo<hi){f+=spring(p,lo);}
  if(lo+1u<hi){f+=spring(p,lo+1u);}
  if(lo+2u<hi){f+=spring(p,lo+2u);}
  if(lo+3u<hi){f+=spring(p,lo+3u);}
  for(var j=lo+4u;j<hi;j++){f+=spring(p,j);}
  integrate(i,p,f,hi-lo);
}
var<workgroup> partial:array<vec2f,64>;
@compute @workgroup_size(64)
fn hub(@builtin(workgroup_id) g:vec3u,@builtin(local_invocation_index) t:u32){
  let k=g.x+4096u*g.y;
  if(k>=${heavy}u){return;}
  let i=hubs[k];
  let p=unpack2x16snorm(src[i]);
  let lo=rows[i];let hi=rows[i+1u];
  var f=vec2f(0.);
  for(var j=lo+t;j<hi;j+=64u){f+=spring(p,j);}
  partial[t]=f;
  workgroupBarrier();
  for(var stride=32u;stride>0u;stride>>=1u){
    if(t<stride){partial[t]+=partial[t+stride];}
    workgroupBarrier();
  }
  if(t==0u){integrate(i,p,partial[0],hi-lo);}
}
@vertex fn full(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u),select(-1.,3.,i==2u),0.,1.);
}
@fragment fn color(@builtin(position) xy:vec4f)->@location(0) vec4f{
  ${monochrome?`
  let count=image[u32(xy.y)*W+u32(xy.x)];
  if(count==0u){discard;}
  let full=max(1.,2.*f32(N)/(cam.view.z*cam.view.z));
  let gray=0.82*(1.-min(1.,f32(count)/full));
  return vec4f(vec3f(gray),1.);`:`
  let t=log2(1.+f32(image[u32(xy.y)*W+u32(xy.x)]));
  let cold=vec3f(0.013,0.026,0.071);
  let blue=vec3f(0.08,0.28,0.72);
  let mint=vec3f(0.14,0.88,0.9);
  let k=clamp(log2(f32(N)/(f32(W)*f32(H))+1.),0.,7.);
  let local=clamp((t-k+0.5)/4.8,0.,1.);
  let low=mix(cold,vec3f(0.17,0.28,0.77),smoothstep(0.,k+1.,t));
  let high=mix(blue,mint,smoothstep(0.,0.62,local));
  let ink=mix(low,high,smoothstep(0.,0.36,local));
  let tint=mix(ink,vec3f(1.,0.86,0.59),smoothstep(0.45,1.,local));
  return vec4f(select(cold,max(vec3f(0.06,0.17,0.38),tint),t>0.),1.);`}
}
struct Dot { @builtin(position) pos:vec4f, @location(0) uv:vec2f }
@vertex fn point(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->Dot{
  let uv=vec2f(f32(i%2u),f32(i/2u))*2.-1.;
  let p=(screen(unpack2x16snorm(src[lines[j]]))+uv*5.)/vec2f(f32(W),f32(H));
  return Dot(vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.),uv);
}
@fragment fn dotInk(in:Dot)->@location(0) vec4f {
  if(dot(in.uv,in.uv)>1.){discard;}
  return vec4f(vec3f(0.08),1.);
}
@fragment fn linkInk()->@location(0) vec4f {return vec4f(vec3f(0.43),1.);}
@vertex fn branch(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  let p=screen(unpack2x16snorm(src[lines[i]]))/vec2f(f32(W),f32(H));
  return vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.);
}
@fragment fn line()->@location(0) vec4f {return ${monochrome?'vec4f(vec3f(1.-cam.force.w),1.)':'vec4f(0.45,0.8,1.,cam.force.w)'};}
`;
  }
  async function networkGPU(canvas,n,edges,opt={}) {
    if(!canvas?.getContext || !Number.isInteger(canvas.width) || !Number.isInteger(canvas.height) ||
       canvas.width<1 || canvas.height<1)throw TypeError('Expected a sized canvas');
    if(!Number.isSafeInteger(n)||n<1||n>200000000)throw RangeError('Expected 1 to 200,000,000 nodes');
    if(!(edges instanceof Uint32Array)||edges.length%2)throw TypeError('Expected Uint32Array endpoint pairs');
    if(opt.consume && opt.positions?.buffer===edges.buffer)throw TypeError('Cannot transfer a buffer shared with positions');
    const w=canvas.width,h=canvas.height;
    const {positions,monochrome=false,edgeBudget=32768,rest=0.03,rate=0.14,damping=0.82,opacity=0.035,charge=0.018,seedBlock=0}=opt;
    if(!Number.isInteger(seedBlock)||seedBlock<0||seedBlock>200000000)throw RangeError('Invalid seed block');
    if(![rest,rate,damping,opacity,charge].every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw RangeError('Invalid force or opacity');
    if(positions&&(!(positions instanceof Float32Array)||positions.length!==n*2))throw TypeError('Expected Float32Array of xy pairs');
    const adapter=await globalThis.navigator?.gpu?.requestAdapter({powerPreference:'high-performance'});
    if(!adapter)throw Error('WebGPU unavailable');
    const limit=Math.max(4*(n+1),edges.byteLength,4*w*h,262144);
    const keys=['maxBufferSize','maxStorageBufferBindingSize'];
    if(keys.some(k=>adapter.limits[k]<limit))throw Error('WebGPU needs '+limit+' bytes per storage binding');
    const begin=performance.now();
    let long=0,examined=0;
    for(let j=0;j<edges.length;j+=2*Math.max(1,Math.floor(edges.length/8192))){
      if(Math.abs(edges[j]-edges[j+1])>65536)long++;
      examined++;
    }
    const reorder=opt.reorder??(n>=1000000 && long>.25*examined);
    let graph=await prepare(n,edges,edgeBudget,reorder,opt.consume===true,opt.neighborhoods??0);
    const {order,samples}=graph;
    const stats={...graph.stats,indexMs:performance.now()-begin};
    const device=await adapter.requestDevice({requiredLimits:Object.fromEntries(keys.map(k=>[k,limit]))});
    let failure,closed=false;
    function assertOpen(){
      if(closed)throw Error('Network destroyed');
      if(failure)throw failure;
    }
    device.onuncapturederror=e=>{failure=e.error};
    device.lost.then(e=>{failure=Error(e.message||'GPU lost')});
    const queue=device.queue;
    try{
      device.pushErrorScope('out-of-memory');
      device.pushErrorScope('validation');
      const ctx=canvas.getContext('webgpu');
      if(!ctx)throw Error('Canvas cannot provide a WebGPU context');
      const format=navigator.gpu.getPreferredCanvasFormat();
      ctx.configure({device,format,alphaMode:'opaque'});
      const B=GPUBufferUsage;
      const alloc=(size,usage=B.STORAGE|B.COPY_SRC|B.COPY_DST)=>device.createBuffer({size,usage});
      async function uploadLarge(data){
        if(data.byteLength>0x7fffffff){
          const b=alloc(data.byteLength,B.STORAGE|B.COPY_DST);
          const chunk=16*1024*1024;
          for(let i=0;i<data.length;i+=chunk){
            queue.writeBuffer(b,i*4,data.subarray(i,i+chunk));
            await queue.onSubmittedWorkDone();
          }
          return b;
        }
        return upload(data);
      }
      function upload(data){
        const b=device.createBuffer({size:data.byteLength,usage:B.STORAGE,mappedAtCreation:true});
        new Uint32Array(b.getMappedRange()).set(data);
        b.unmap();return b;
      }
      const rows=upload(graph.offsets),cols=await uploadLarge(graph.ids),hubs=upload(graph.hubs),lines=await uploadLarge(graph.lines);
      graph=null;
      const state=[alloc(n*4),alloc(n*4)],bins=alloc(w*h*4),visits=alloc(262144),params=alloc(48,B.UNIFORM|B.COPY_DST);
      const module=device.createShaderModule({code:kernel(n,w,h,stats.heavy,charge,seedBlock,monochrome)});
      const errors=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error');
      if(errors.length)throw Error(errors.map(m=>m.lineNum+' '+m.message).join('\n'));
      const compute=entryPoint=>device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint}});
      const render=(vert,frag,topology,blend)=>device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:vert},primitive:{topology},
        fragment:{module,entryPoint:frag,targets:[{format,blend}]}});
      const [recount,points,links,seed,step,hub,fill,draw]=await Promise.all([
        compute('recount'),samples.length&&render('point','dotInk','triangle-strip'),samples.length&&render('branch','linkInk','line-list'),compute('seed'),compute('update'),stats.heavy?compute('hub'):null,
        render('full','color','triangle-list'),render('branch','line','line-list',{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{}})]);
      const group=(pipe,map)=>device.createBindGroup({layout:pipe.getBindGroupLayout(0),
        entries:Object.entries(map).map(([k,buffer])=>({binding:Number(k),resource:Number(k)>=10?buffer:{buffer}}))});
      const storage=state.map((s,i)=>({0:s,1:state[1-i],2:rows,3:cols,4:bins,5:params,7:visits}));
      let fieldPass,fieldGroups;
      if(charge){
        const field=device.createTexture({size:[48,48],format:'rgba16float',
          usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING}).createView();
        const sampler=device.createSampler({magFilter:'linear',minFilter:'linear'});
        fieldPass=await compute('chargeGrid');
        fieldGroups=state.map(s=>group(fieldPass,{0:s,10:field}));
        for(const config of storage)Object.assign(config,{11:field,12:sampler});
      }
      const groups=storage.map(map=>group(step,map));
      const big=hub&&storage.map(map=>group(hub,{...map,6:hubs}));
      const countGroups=state.map(s=>group(recount,{0:s,4:bins,5:params}));
      const detail=samples.map(({nodes,links:edges,root})=>{
        const vertices=upload(new Uint32Array(nodes)),pairs=edges.length&&upload(new Uint32Array(edges));
        const bind=(pipe,buf)=>state.map(s=>group(pipe,{0:s,5:params,9:buf}));
        return {root,nodes,edgeCount:edges.length/2,dots:bind(points,vertices),lines:pairs&&bind(links,pairs)};
      });
      const branches=state.map(s=>group(draw,{0:s,5:params,9:lines}));
      const pixels=group(fill,monochrome?{5:params,8:bins}:{8:bins});
      const dispatch=pass=>pass.dispatchWorkgroups(Math.min(4096,Math.ceil(n/256)),Math.ceil(n/1048576));
      const enc=device.createCommandEncoder();
      if(positions){
        const tmp=new Int16Array(Math.min(n,1048576)*2);
        for(let i=0;i<positions.length;i+=tmp.length){
          const count=Math.min(tmp.length,positions.length-i);
          for(let j=0;j<count;j++){
            const v=positions[order?2*order[(i+j)>>1]+(j&1):i+j];
            if(!(Math.abs(v)<=1))throw RangeError('Initial coordinates must be in [-1,1]');
            tmp[j]=Math.round(v*32767);
          }
          queue.writeBuffer(state[0],2*i,tmp,0,count);
        }
      }else{
        const pass=enc.beginComputePass();
        pass.setPipeline(seed);pass.setBindGroup(0,group(seed,{1:state[0]}));
        dispatch(pass);pass.end();
      }
      enc.copyBufferToBuffer(state[0],0,state[1],0,n*4);
      queue.submit([enc.finish()]);
      const bad=await device.popErrorScope(),oom=await device.popErrorScope();
      if(bad||oom)throw bad||oom;
      await queue.onSubmittedWorkDone();
      let frame=0,pending,tail;
      const camera=new Float32Array([0,0,Math.min(w,h)*.48,0,0,0,0,0,rest,rate,damping,opacity]);
      let selected=null;
      function select(index){
        assertOpen();
        if(index!==null&&!detail[index])throw RangeError('Unknown neighborhood');
        selected=index===null?null:detail[index];
      }
      async function fit(){
        assertOpen();
        if(!selected){camera.set([0,0,Math.min(w,h)*.48]);return}
        const part=selected,bytes=part.nodes.length*4;
        const staging=alloc(bytes,B.COPY_DST|B.MAP_READ);
        try{
          const enc=device.createCommandEncoder(),src=state[frame%2];
          part.nodes.forEach((v,i)=>enc.copyBufferToBuffer(src,4*v,staging,4*i,4));
          queue.submit([enc.finish()]);
          await staging.mapAsync(GPUMapMode.READ);
          const xy=new Int16Array(staging.getMappedRange());
          let xmin=1,ymin=1,xmax=-1,ymax=-1;
          for(let i=0;i<xy.length;i+=2){
            const x=xy[i]/32767,y=xy[i+1]/32767;
            xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);
            ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
          }
          if(part===selected)camera.set([(xmin+xmax)/2,(ymin+ymax)/2,Math.min(160000,.82*w/(xmax-xmin),.82*h/(ymax-ymin))]);
        }finally{staging.destroy()}
      }
      function tick(audit=false,advance=true,paintFrame=true){
        assertOpen();
        const enc=device.createCommandEncoder(),side=frame%2;
        camera[3]=Number(audit);
        queue.writeBuffer(params,0,camera);
        enc.clearBuffer(bins);
        if(audit)enc.clearBuffer(visits);
        const pass=enc.beginComputePass();
        if(!advance){
          if(!selected){
            pass.setPipeline(recount);pass.setBindGroup(0,countGroups[side]);dispatch(pass);
          }
        }else{
          if(fieldPass){
            pass.setPipeline(fieldPass);pass.setBindGroup(0,fieldGroups[side]);pass.dispatchWorkgroups(6,6);
          }
          pass.setPipeline(step);pass.setBindGroup(0,groups[side]);dispatch(pass);
          if(hub){
            pass.setPipeline(hub);pass.setBindGroup(0,big[side]);
            pass.dispatchWorkgroups(Math.min(4096,stats.heavy),Math.ceil(stats.heavy/4096));
          }
        }
        pass.end();
        if(!paintFrame){queue.submit([enc.finish()]);if(advance)frame++;return}
        const paint=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[1,1,1,1]}]});
        if(selected){
          if(selected.edgeCount){
            paint.setPipeline(links);paint.setBindGroup(0,selected.lines[side]);paint.draw(selected.edgeCount*2);
          }
          paint.setPipeline(points);paint.setBindGroup(0,selected.dots[side]);paint.draw(4,selected.nodes.length);
        }else{
          const nodes=()=>{paint.setPipeline(fill);paint.setBindGroup(0,pixels);paint.draw(3)};
          if(!monochrome)nodes();
          if(stats.displayEdges){
            paint.setPipeline(draw);paint.setBindGroup(0,branches[side]);paint.draw(stats.displayEdges*2);
          }
          if(monochrome)nodes();
        }
        paint.end();queue.submit([enc.finish()]);if(advance)frame++;
      }
      async function read(buffer,size){
        const staging=alloc(size,B.COPY_DST|B.MAP_READ);
        try{
          const enc=device.createCommandEncoder();
          enc.copyBufferToBuffer(buffer,0,staging,0,size);
          queue.submit([enc.finish()]);
          await staging.mapAsync(GPUMapMode.READ);
          return staging.getMappedRange().slice(0);
        }finally{staging.destroy()}
      }
      async function audit(){
        tick(true);
        const mass=new Uint32Array(await read(bins,w*h*4));
        const counts=new Uint32Array(await read(visits,262144));
        const blocks=Math.ceil(n/64);
        const totals=alloc(blocks*8);
        const mod=device.createShaderModule({code:`
          @group(0) @binding(0) var<storage,read> a:array<u32>;
          @group(0) @binding(1) var<storage,read> b:array<u32>;
          @group(0) @binding(2) var<storage,read_write> out:array<vec2u>;
          @compute @workgroup_size(256) fn compare(@builtin(global_invocation_id) id:vec3u){
            if(id.x>=${blocks}u){return;}
            var moved=0u;var border=0u;
            for(var j=0u;j<64u;j++){
              let i=id.x+j*${blocks}u;
              if(i<${n}u){
                if(a[i]!=b[i]){moved++;}
                if(any(abs(unpack2x16snorm(a[i]))>=vec2f(1.))){border++;}
              }
            }
            out[id.x]=vec2u(moved,border);
          }`});
        const check=await device.createComputePipelineAsync({layout:'auto',compute:{module:mod,entryPoint:'compare'}});
        const enc=device.createCommandEncoder(),pass=enc.beginComputePass();
        pass.setPipeline(check);pass.setBindGroup(0,group(check,{0:state[frame%2],1:state[1-frame%2],2:totals}));
        pass.dispatchWorkgroups(Math.ceil(blocks/256));pass.end();queue.submit([enc.finish()]);
        const values=new Uint32Array(await read(totals,blocks*8));
        totals.destroy();
        let moved=0,border=0,occupied=0,peak=0;
        for(let i=0;i<values.length;i+=2){moved+=values[i];border+=values[i+1]}
        for(const v of mass){if(v)occupied++;peak=Math.max(peak,v)}
        if(failure)throw failure;
        return {frame,mass:mass.reduce((x,y)=>x+y,0),incidences:counts.reduce((x,y)=>x+y,0),occupied,peak,moved,border};
      }
      async function paced(cb,paintFrame=true,advance=true){
        await pending;
        tick(false,advance,paintFrame);
        pending=tail;
        tail=queue.onSubmittedWorkDone();
        if(cb)tail.then(cb);
      }
      async function positionsAt(count){
        assertOpen();
        if(!Number.isInteger(count)||count<1||count>n)throw RangeError('Invalid sample size');
        const xy=new Int16Array(await read(state[frame%2],4*(order?n:count)));
        if(!order)return Float32Array.from(xy,x=>x/32767);
        const out=new Float32Array(count*2);
        for(let i=0;i<n;i++){
          const id=order[i];
          if(id<count){out[id*2]=xy[i*2]/32767;out[id*2+1]=xy[i*2+1]/32767}
        }
        return out;
      }
      return {camera,tick,audit,frame:paced,redrawFrame:cb=>paced(cb,true,false),step:()=>paced(undefined,false),positionsAt,select,fit,redraw:()=>tick(false,false),
        neighborhoods:detail.map(p=>({root:p.root,nodes:p.nodes.length,edges:p.edgeCount})),
        done:async()=>{assertOpen();await queue.onSubmittedWorkDone();assertOpen()},
        destroy(){if(!closed){closed=true;device.onuncapturederror=null;ctx.unconfigure?.();device.destroy()}},
        info:{...stats,w,h,monochrome,queueDepth:2,vendor:adapter.info.vendor,arch:adapter.info.architecture,rest,rate,damping,opacity,charge,seedBlock}};
    }catch(e){device.destroy();throw e}
  }
  Tenra.indexGraph=indexGraph;
  Tenra.networkGPU=networkGPU;
})(window.Tenra);

(function(Tenra) {
  'use strict';

  function source(n,w,h) {
    return `
const N = ${n}u;
const W = ${w}u;
const H = ${h}u;
struct Camera { view:vec4f, brush:vec4f }
@group(0) @binding(0) var<storage,read> src: array<vec2f>;
@group(0) @binding(1) var<storage,read_write> dst: array<vec2f>;
@group(0) @binding(2) var<storage,read_write> bins: array<atomic<u32>>;
@group(0) @binding(3) var<uniform> camera: Camera;
@group(0) @binding(4) var<uniform> level: vec4u;

fn random(id: u32) -> f32 {
  var v = id * 747796405u + 2891336453u;
  v = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u;
  return f32((v >> 22u) ^ v) * 2.32830644e-10;
}

@compute @workgroup_size(256)
fn seed(@builtin(global_invocation_id) g:vec3u) {
  let j = g.x + g.y * 1048576u;
  if (j >= level.y) { return; }
  let i = j + level.x;
  if (i == 0u) { dst[0] = vec2f(0.0); return; }
  let parent = (i-1u) >> 1u;
  let p = dst[parent];
  var dir = vec2f(0.0,1.0);
  if (parent > 0u) { dir = normalize(p - dst[(parent-1u)>>1u]); }
  let signSide = select(-1.,1.,(i&1u)==0u);
  let a = select(0.61 + 0.68 * random(i),1.5707963,parent==0u) * signSide;
  let len = 0.49 * exp2(-0.55 * f32(level.z)) * (0.85 + 0.3 * random(i+N));
  let delta = dir*cos(a) + vec2f(-dir.y,dir.x)*sin(a);
  dst[i] = p + len * delta;
}

fn spring(d:vec2f, rest:f32) -> vec2f {
  return d * (1.0 - rest * inverseSqrt(max(dot(d,d),1e-18)));
}
fn screen(p:vec2f) -> vec2f {
  return (p-camera.view.xy)*camera.view.z + vec2f(f32(W),f32(H))*0.5;
}
fn integrate(i:u32,p:vec2f,r:f32,f0:vec2f) -> vec2f {
  var f = f0;
  let child = 2u*i+1u;
  if (child < N) { f += spring(src[child] - p,r*0.6830201); }
  if (child+1u < N) { f += spring(src[child+1u] - p,r*0.6830201); }
  if (camera.brush.w != 0.) {
    let d = p-camera.brush.xy;
    f += d * max(0., 1.-dot(d,d)*camera.brush.z) * camera.brush.w;
  }
  return p + (p-dst[i])*0.87 + f*0.16;
}
fn pixel(xy:vec2i) -> u32 {
  let hit = u32(xy.y)<H && u32(xy.x)<W;
  return select(W*H,u32(xy.y)*W+u32(xy.x),hit);
}
@compute @workgroup_size(256)
fn update(@builtin(global_invocation_id) g:vec3u) {
  let parent = g.x + g.y * 1048576u;
  let i = parent*2u+1u;
  if (i>=N) { return; }
  let center = src[parent];
  let origin = vec2i(floor(screen(center)));
  if (parent==0u) {
    let root = integrate(0u,center,0.45,vec2f(0.));
    dst[0]=root;
    let at=pixel(origin);
    if(at<W*H){atomicAdd(&bins[at],1u);}
  }
  let r = 0.45 * exp2(-0.55 * f32(firstLeadingBit(i+1u)));
  let a = src[i];
  let b = src[min(i+1u,N-1u)];
  let d = a-b;
  let repel = d * max(0., 1.65*r*inverseSqrt(max(dot(d,d),1e-18))-1.) * 0.4;
  let q = integrate(i,a,r,spring(center-a,r)+repel);
  dst[i] = q;
  let pa = vec2i(floor(screen(a)));
  let x = pixel(pa);
  if (camera.view.w>0.) { stroke(origin,pa); }
  var y = W*H;
  if (i+1u<N) {
    let z = integrate(i+1u,b,r,spring(center-b,r)-repel);
    dst[i+1u] = z;
    let pb = vec2i(floor(screen(b)));
    y = pixel(pb);
    if (camera.view.w>0.) { stroke(origin,pb); }
  }
  if(x<W*H){atomicAdd(&bins[x],select(1u,2u,x==y));}
  if(y<W*H && x!=y){atomicAdd(&bins[y],1u);}
}
@group(0) @binding(6) var<storage,read_write> spans: array<atomic<u32>>;
fn stroke(a:vec2i,b:vec2i) {
  let d=b-a;
  let count=max(abs(d.x),abs(d.y));
  if(count<=1 || any(max(a,b)<vec2i(0)) || any(min(a,b)>=vec2i(i32(W),i32(H)))) {return;}
  let stride=vec2f(d)/f32(count);
  let majorX=abs(d.x)>=abs(d.y);
  let u=select(a.y,a.x,majorX);
  let v=select(b.y,b.x,majorX);
  let bound=select(i32(H),i32(W),majorX);
  let start=max(1i,select(u-bound+1,-u,v>=u));
  let end=min(count,select(u+1,bound-u,v>=u));
  for(var k=start;k<end;k++){
    let xy=vec2i(round(vec2f(a)+stride*f32(k)));
    if(u32(xy.y)<H && u32(xy.x)<W){
      atomicAdd(&spans[u32(xy.y)*W+u32(xy.x)],1u);
    }
  }
}
@group(0) @binding(7) var<storage,read> strokes:array<u32>;

@vertex fn full(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u),select(-1.,3.,i==2u),0.,1.);
}
@group(0) @binding(5) var<storage,read> image:array<u32>;
@fragment fn color(@builtin(position) xy:vec4f) -> @location(0) vec4f {
  let mass = f32(image[u32(xy.y)*W+u32(xy.x)]);
  let t = log2(1.+mass);
  let cold = vec3f(0.013,0.026,0.071);
  let blue = vec3f(0.096,0.31,0.76);
  let mint = vec3f(0.13,0.85,0.88);
  let snow = vec3f(1.,0.96,0.81);
  let a = mix(cold,blue,select(0.,0.44+0.56*smoothstep(0.,5.,t),mass>0.));
  let b = mix(a,mint,smoothstep(4.,10.,t));
  let ink = f32(strokes[u32(xy.y)*W+u32(xy.x)]);
  let lineColor = mix(vec3f(0.16,0.45,0.78),mint,min(1.,ink*0.12));
  let stars = mix(b,snow,smoothstep(9.,14.,t));
  return vec4f(select(stars,lineColor,ink>0. && mass==0.),1.);
}
@vertex fn branch(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let child = (i>>1u)+1u;
  let j = select(child,(child-1u)>>1u,(i&1u)==1u);
  let p = screen(src[j])/vec2f(f32(W),f32(H));
  return vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.);
}
@fragment fn line() -> @location(0) vec4f {return vec4f(0.21,0.54,0.86,0.55);}
`;
  }

  async function treeGPU(canvas,n,{fullEdges=true}={}) {
    if (!Number.isSafeInteger(n) || n < 2 || n > 100000000) throw RangeError('Expected 2 to 100,000,000 vertices');
    const w=canvas.width,h=canvas.height;
    const adapter=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
    if (!adapter) throw Error('WebGPU unavailable');
    const limit=Math.max(8*n,4*w*h);
    const keys=['maxBufferSize','maxStorageBufferBindingSize'];
    if(keys.some(k=>adapter.limits[k]<limit)) throw Error('WebGPU needs '+limit+' bytes per position buffer');
    const device=await adapter.requestDevice({requiredLimits:Object.fromEntries(keys.map(k=>[k,limit]))});
    const queue=device.queue;
    let failure;
    device.onuncapturederror=e=>{failure=e.error};
    device.lost.then(e=>{failure=Error(e.message||'GPU device lost')});
    try {
      device.pushErrorScope('out-of-memory');
      device.pushErrorScope('validation');
      const ctx=canvas.getContext('webgpu');
      const format=navigator.gpu.getPreferredCanvasFormat();
      ctx.configure({device,format,alphaMode:'opaque'});
      const B=GPUBufferUsage;
      const alloc=(size,usage=B.STORAGE|B.COPY_SRC|B.COPY_DST)=>device.createBuffer({size,usage});
      const uniform=size=>alloc(size,B.UNIFORM|B.COPY_DST);
      const state=[alloc(n*8),alloc(n*8)],bins=alloc(w*h*4),spans=alloc(w*h*4),params=uniform(32);
      const module=device.createShaderModule({code:source(n,w,h)});
      const errors=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error');
      if(errors.length) throw Error(errors.map(m=>m.lineNum+' '+m.message).join('\n'));
      const compute=entryPoint=>device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint}});
      const render=(vert,frag,topology,blend)=>device.createRenderPipelineAsync({
        layout:'auto',vertex:{module,entryPoint:vert},primitive:{topology},
        fragment:{module,entryPoint:frag,targets:[{format,blend}]}
      });
      const [seed,step,fill,lines]=await Promise.all([compute('seed'),compute('update'),
        render('full','color','triangle-list'),render('branch','line','line-list',{
          color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{}
        })]);
      const group=(pipe,map)=>device.createBindGroup({layout:pipe.getBindGroupLayout(0),
        entries:Object.entries(map).map(([k,buffer])=>({binding:Number(k),resource:{buffer}}))});
      const groups=state.map((s,i)=>group(step,{0:s,1:state[1-i],2:bins,3:params,6:spans}));
      const branches=state.map(s=>group(lines,{0:s,3:params}));
      const pixels=group(fill,{5:bins,7:spans});
      function dispatch(pass,count){
        pass.dispatchWorkgroups(Math.min(4096,Math.ceil(count/256)),Math.ceil(count/1048576));
      }
      const enc=device.createCommandEncoder();
      const pass=enc.beginComputePass();
      pass.setPipeline(seed);
      for(let l=0,first=0;first<n;l++,first=2**l-1){
        const count=Math.min(n-first,2**l),level=uniform(16);
        queue.writeBuffer(level,0,new Uint32Array([first,count,l,0]));
        pass.setBindGroup(0,group(seed,{1:state[0],4:level}));
        dispatch(pass,count);
      }
      pass.end();
      enc.copyBufferToBuffer(state[0],0,state[1],0,n*8);
      queue.submit([enc.finish()]);
      const bad=await device.popErrorScope(),oom=await device.popErrorScope();
      if(bad||oom)throw bad||oom;
      await queue.onSubmittedWorkDone();
      let frame=0,edges=0;
      const camera=new Float32Array([0,0,Math.min(w*0.4375,h*0.65625),0,0,0,0,0]);
      function tick(){
        if(failure)throw failure;
        const enc=device.createCommandEncoder();
        camera[3]=Number(fullEdges);
        queue.writeBuffer(params,0,camera);
        enc.clearBuffer(bins);
        enc.clearBuffer(spans);
        const pass=enc.beginComputePass();
        pass.setPipeline(step);
        pass.setBindGroup(0,groups[frame%2]);
        dispatch(pass,Math.floor(n/2));
        pass.end();
        frame++;
        const paint=enc.beginRenderPass({colorAttachments:[{
          view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]
        }]});
        paint.setPipeline(fill);
        paint.setBindGroup(0,pixels);
        paint.draw(3);
        if(fullEdges)edges=n-1;
        else{
          edges=Math.min(n-1,Math.floor(32768*Math.max(1,camera[2]/h)**1.5),2000000);
          paint.setPipeline(lines);
          paint.setBindGroup(0,branches[1-frame%2]);
          paint.draw(edges*2);
        }
        paint.end();
        queue.submit([enc.finish()]);
      }
      async function read(buffer,offset,size){
        const staging=alloc(size,B.COPY_DST|B.MAP_READ);
        const enc=device.createCommandEncoder();
        enc.copyBufferToBuffer(buffer,offset,staging,0,size);
        queue.submit([enc.finish()]);
        await staging.mapAsync(GPUMapMode.READ);
        const out=staging.getMappedRange().slice(0);
        staging.unmap();staging.destroy();
        return out;
      }
      async function audit(){
        const pixels=new Uint32Array(await read(bins,0,4*w*h));
        let mass=0,occupied=0,peak=0;
        for(const p of pixels){mass+=p;if(p)occupied++;peak=Math.max(peak,p)}
        const ink=new Uint32Array(await read(spans,0,4*w*h));
        const interior=ink.reduce((a,b)=>a+b,0);
        const samples=[];
        for(const start of [0,Math.floor(n/2)-1,n-1]){
          const count=Math.min(2048,n-start);
          const points=await Promise.all(state.map(async s=>new Float32Array(await read(s,start*8,count*8))));
          const a=points[frame%2],b=points[1-frame%2];
          let changed=0;
          for(let i=0;i<count;i++)if(a[i*2]!==b[i*2]||a[2*i+1]!==b[2*i+1])changed++;
          samples.push({start,count,changed,finite:points.every(p=>p.every(Number.isFinite)),xy:[a[0],a[1]]});
        }
        if(failure)throw failure;
        return {frame,displayedStep:frame-1,mass,occupied,peak,edges,interior,samples};
      }
      async function verify(){
        const blocks=Math.ceil(n/64);
        const counts=alloc(blocks*8);
        const audit=device.createShaderModule({code:`
          @group(0) @binding(0) var<storage, read> a:array<vec2f>;
          @group(0) @binding(1) var<storage, read> b:array<vec2f>;
          @group(0) @binding(2) var<storage, read_write> totals:array<vec2u>;
          @compute @workgroup_size(256)
          fn compare(@builtin(global_invocation_id) gid:vec3u) {
            if(gid.x>=${blocks}u){return;}
            var valid=0u;
            var moved=0u;
            for(var j=0u;j<64u;j++){
              let i=gid.x+j*${blocks}u;
              if(i<${n}u){
                let p=a[i];let q=b[i];
                if(all(abs(p)<vec2f(1e6)) && all(abs(q)<vec2f(1e6))){valid++;}
                if(any(p!=q)){moved++;}
              }
            }
            totals[gid.x]=vec2u(valid,moved);
          }`});
        const pipe=await device.createComputePipelineAsync({layout:'auto',compute:{module:audit,entryPoint:'compare'}});
        const enc=device.createCommandEncoder();
        const pass=enc.beginComputePass();
        pass.setPipeline(pipe);
        pass.setBindGroup(0,group(pipe,{0:state[0],1:state[1],2:counts}));
        pass.dispatchWorkgroups(Math.ceil(blocks/256));
        pass.end();
        queue.submit([enc.finish()]);
        const values=new Uint32Array(await read(counts,0,blocks*8));
        counts.destroy();
        let valid=0,moved=0;
        for(let i=0;i<values.length;i+=2){valid+=values[i];moved+=values[i+1]}
        return {valid,moved};
      }
      let pending;
      async function paced(onComplete){
        await pending;
        tick();
        pending=queue.onSubmittedWorkDone();
        if(onComplete)pending.then(onComplete);
      }
      return {camera,tick,audit,verify,frame:paced,done:()=>queue.onSubmittedWorkDone(),destroy:()=>device.destroy(),
        info:{vendor:adapter.info.vendor,arch:adapter.info.architecture,n,w,h,fullEdges}};
    } catch(e){device.destroy();throw e}
  }

  async function mountTree(root,n,options={}) {
    const canvas=document.createElement('canvas');
    canvas.width=1200;
    canvas.height=800;
    canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:crosshair';
    root.style.background='#030712';
    root.replaceChildren(canvas);
    const fail=e=>{
      root.style.color='white';
      root.textContent=e.message||String(e);
    };
    let tree;
    try {tree=await treeGPU(canvas,n,options)}
    catch(e){fail(e);throw e}
    const cam=tree.camera,initial=cam.slice();
    let drag,paused=false,closed=false,scheduled=0;
    const input=new AbortController(),signal=input.signal;
    function point(e){
      const r=canvas.getBoundingClientRect(),s=Math.min(r.width/1200,r.height/800);
      return [(e.clientX-r.left-r.width/2)/s,(e.clientY-r.top-r.height/2)/s];
    }
    function schedule(){
      if(!closed&&!scheduled)scheduled=requestAnimationFrame(draw);
    }
    function close(){
      if(closed)return;
      closed=true;
      cancelAnimationFrame(scheduled);
      input.abort();
      tree.destroy();
    }
    async function draw(){
      try{
        if(closed)return;
        await tree.frame();
        scheduled=0;
        if(!paused)schedule();
      }catch(e){close();fail(e)}
    }
    function move(e){
      if(!drag||e.pointerId!==drag.id)return;
      const [x,y]=point(e);
      if(drag.pan){
        cam[0]=drag.u-(x-drag.x)/cam[2];
        cam[1]=drag.v-(y-drag.y)/cam[2];
      }else{
        cam[4]=cam[0]+x/cam[2];cam[5]=cam[1]+y/cam[2];
        cam[6]=(cam[2]/90)**2;cam[7]=0.18;
      }
      schedule();
    }
    function release(){drag=null;cam[7]=0}
    canvas.onpointerdown=e=>{
      const [x,y]=point(e);
      canvas.setPointerCapture(e.pointerId);
      drag={x,y,id:e.pointerId,u:cam[0],v:cam[1],pan:e.shiftKey||e.button!==0};
      move(e);
    };
    canvas.onpointermove=move;
    canvas.onlostpointercapture=release;
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.ondblclick=()=>{cam.set(initial);schedule()};
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      const [x,y]=point(e);
      const scale=Math.max(150,Math.min(160000,cam[2]*Math.exp(-e.deltaY*(e.deltaMode?0.045:0.002))));
      cam[0]+=x*(1/cam[2]-1/scale);
      cam[1]+=y*(1/cam[2]-1/scale);
      cam[2]=scale;
      schedule();
    },{passive:false,signal});
    globalThis.addEventListener('keydown',e=>{
      if(e.code==='Space'&&!e.repeat){e.preventDefault();paused=!paused;if(!paused)schedule()}
    },{signal});
    globalThis.addEventListener('pagehide',close,{once:true,signal});
    schedule();
    return {close,camera:cam};
  }
  Tenra.mountTree=mountTree;
  Tenra.treeGPU=treeGPU;
})(window.Tenra);

function installLayout(T, env) {
  'use strict';

  // Grid32 and Grid256 keep their CSR, shader pipelines and two position
  // buffers alive across calls. Only the final state of a batch is read back.
  T.createLayoutGPU = async function createLayoutGPU(n, edges, {
    positions, seed = 42, cutoff = 32, coolingSteps = 300, signal
  } = {}) {
    if (![32, 256].includes(cutoff) || !Number.isInteger(seed) ||
        !Number.isSafeInteger(coolingSteps) || coolingSteps < 1)
      throw new RangeError('Invalid layout parameters');
    if (signal != null && (typeof signal.addEventListener !== 'function' ||
        typeof signal.removeEventListener !== 'function' || typeof signal.aborted !== 'boolean'))
      throw new TypeError('Expected an AbortSignal');
    const abortReason = () => signal.reason ?? new DOMException('Layout aborted', 'AbortError');
    if (signal?.aborted) throw abortReason();
    const csr = T.adjacency(n, edges);
    // The grid shader stores bounds as signed 16.16 fixed-point values.
    const valid = x => Number.isFinite(x) && Math.abs(Math.fround(x)) < 32768;
    if (positions !== undefined) {
      if (!(positions instanceof Float32Array) || positions.length !== 2 * n)
        throw new TypeError('Expected a Float32Array with two coordinates per vertex');
      if (!positions.every(valid)) throw new RangeError('Invalid grid coordinate');
      positions = new Float32Array(positions);
    }
    const gpu = env.navigator?.gpu ?? globalThis.navigator?.gpu;
    const adapter = await gpu?.requestAdapter({powerPreference: 'high-performance'});
    if (signal?.aborted) throw abortReason();
    if (!adapter) throw new Error('WebGPU unavailable');
    const bytes = Math.max(8 * n, csr.byteLength, 256 * 256 * 24);
    if (bytes > adapter.limits.maxBufferSize || bytes > adapter.limits.maxStorageBufferBindingSize)
      throw new RangeError('Graph exceeds the WebGPU adapter buffer limit');
    const device = await adapter.requestDevice({
      requiredLimits: {maxBufferSize: bytes, maxStorageBufferBindingSize: bytes}
    });
    const allocated = [];
    let failure, closed = false;
    const assertOpen = () => { if (closed) throw failure; };
    function close(reason) {
      if (closed) return;
      closed = true;
      failure = reason;
      signal?.removeEventListener('abort', abort);
      device.onuncapturederror = null;
      for (const buffer of allocated) buffer.destroy();
      allocated.length = 0;
      device.destroy();
    }
    function abort() { close(abortReason()); }
    const queue = device.queue;
    try {
      signal?.addEventListener('abort', abort, {once: true});
      if (signal?.aborted) throw abortReason();
      device.lost.then(info => close(new Error(info.message || 'WebGPU device lost')));
      device.onuncapturederror = e => close(e.error);
      device.pushErrorScope('out-of-memory');
      device.pushErrorScope('validation');
      const {batch, xy, init, read} = await env.TenraGrid.prepare(
        device, n, csr, 256, cutoff, seed, 0, allocated, false
      );
      assertOpen();
      positions ??= init;
      queue.writeBuffer(xy[0], 0, positions);
      const validation = await device.popErrorScope();
      const oom = await device.popErrorScope();
      assertOpen();
      if (validation || oom) throw validation || oom;

      let iteration = 0, age = 0, pinned = -1, busy = false, edits;
      const point = new Float32Array(2);
      const temperature = () => 0.02 * Math.pow(0.005, age >= coolingSteps
        ? 1 : Math.floor(age / 20) * 20 / coolingSteps);

      function pin(index, x, y) {
        assertOpen();
        if (!Number.isInteger(index) || index < 0 || index >= n || !valid(x) || !valid(y))
          throw new RangeError('Invalid pin');
        pinned = index;
        point[0] = x;
        point[1] = y;
        queue.writeBuffer(xy[iteration % 2], 8 * index, point);
        positions.set(point, 2 * index);
        // A pointer event may race an already submitted GPU-to-CPU copy.
        if (edits) edits.set(index, point.slice());
      }

      async function run(count) {
        assertOpen();
        if (busy) throw new Error('Await the previous layout operation first');
        busy = true;
        try {
          let queued = 0;
          while (count > 0) {
            const length = pinned >= 0 ? 1 : Math.min(count, 20 - age % 20,
              age < coolingSteps ? coolingSteps - age : 20);
            batch(length, temperature(), iteration % 2);
            iteration += length;
            age += length;
            count -= length;
            if (pinned >= 0) queue.writeBuffer(xy[iteration % 2], 8 * pinned, point);
            queued += length;
            if (queued >= 256 && count > 0) {
              await queue.onSubmittedWorkDone();
              assertOpen();
              queued = 0;
            }
          }
          const encoder = device.createCommandEncoder();
          encoder.copyBufferToBuffer(xy[iteration % 2], 0, read, 0, 8 * n);
          queue.submit([encoder.finish()]);
          edits = new Map();
          await read.mapAsync(GPUMapMode.READ);
          assertOpen();
          try {
            positions.set(new Float32Array(read.getMappedRange()));
          } finally {
            read.unmap();
          }
          for (const [index, p] of edits) positions.set(p, 2 * index);
          for (let i = 0; i < positions.length; i++) {
            if (!valid(positions[i])) throw new RangeError('GPU position outside grid range');
          }
          return positions;
        } catch (error) {
          close(error);
          throw failure;
        } finally {
          edits = undefined;
          busy = false;
        }
      }

      return {
        positions,
        get iteration() { return iteration; },
        get temperature() { return temperature(); },
        async step(count = 1) {
          if (!Number.isSafeInteger(count) || count < 1 || count > 10000)
            throw new RangeError('Expected 1 to 10,000 steps');
          return run(count);
        },
        read: () => run(0),
        pin,
        release() { assertOpen(); pinned = -1; },
        reheat() { assertOpen(); age = 0; },
        destroy() { close(new Error('Layout destroyed')); }
      };
    } catch (error) {
      close(error);
      throw failure;
    }
  };
}

function installViewer(T, env) {
  'use strict';

  const instances = new WeakMap();
  const incoming = new WeakMap();
  const validId = id => typeof id === 'string' || Number.isFinite(id);
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

  function dataFor({nodes, positions, nodeCount, edges = new Uint32Array()}) {
    const n = nodeCount ?? nodes?.length ?? positions?.length / 2;
    if (!Number.isSafeInteger(n) || n < 1 || n > 200000000)
      throw new RangeError('Supply between 1 and 200,000,000 nodes');
    if (positions !== undefined && (!(positions instanceof Float32Array) || positions.length !== 2*n))
      throw new TypeError('Expected two Float32 coordinates per node');
    let ids, index, labels;
    if (nodes !== undefined) {
      if (!Array.isArray(nodes) || nodes.length !== n) throw new TypeError('Invalid nodes');
      ids = [];
      labels = [];
      index = new Map();
      const useNodes = positions === undefined && nodes.some(node => node.x !== undefined || node.y !== undefined);
      if (useNodes) positions = new Float32Array(2*n);
      for (let i = 0; i < n; i++) {
        const node = nodes[i];
        if (!node || typeof node !== 'object') throw new TypeError('Expected node objects');
        const id = node.id === undefined ? i : node.id;
        if (!validId(id) || index.has(id)) throw new TypeError('Node IDs must be unique strings or finite numbers');
        index.set(id, i);
        ids.push(id);
        labels.push(String(node.label ?? id));
        if (useNodes) {
          if (![node.x, node.y].every(Number.isFinite)) throw new TypeError('Supply both coordinates on every node');
          positions[2*i] = node.x;
          positions[2*i+1] = node.y;
        }
      }
    }
    const resolve = id => {
      const i = index ? index.get(id) : id;
      if (!Number.isInteger(i) || i < 0 || i >= n) throw new RangeError('Unknown node ID: ' + String(id));
      return i;
    };
    if (Array.isArray(edges)) {
      const pairs = new Uint32Array(2*edges.length);
      for (let j = 0; j < edges.length; j++) {
        pairs[2*j] = resolve(edges[j].source);
        pairs[2*j+1] = resolve(edges[j].target);
      }
      edges = pairs;
    }
    if (!(edges instanceof Uint32Array) || edges.length % 2) throw new TypeError('Expected endpoint pairs');
    return {n, edges, positions, ids, labels, resolve};
  }

  function optionsFor(old, opts) {
    const renderer = opts.renderer ?? old.renderer ?? 'auto';
    const layout = {type: 'static', engine: 'auto', continuous: false, ...old.layout, ...opts.layout};
    const interaction = {zoom: true, pan: true, drag: true, select: true, ...old.interaction, ...opts.interaction};
    const style = {nodeSize: 1, nodeColor: '#2563eb', edgeColor: '#94a3b8', background: '#ffffff',
      ...old.style, ...opts.style};
    const network = {...old.network, ...opts.network};
    if (!['auto','canvas','software','webgl2','webgpu'].includes(renderer) ||
        !['auto','wasm','webgpu'].includes(layout.engine) || !['force','static'].includes(layout.type))
      throw new RangeError('Unknown renderer or layout');
    if (renderer === 'canvas' && layout.type === 'force') throw new Error('Canvas mode requires a static layout');
    if ((layout.engine === 'wasm' && renderer === 'webgpu') ||
        (layout.engine === 'webgpu' && !['webgpu','auto'].includes(renderer)))
      throw new Error('Incompatible renderer and layout engine');
    if (style.edgeWidth !== undefined && (!Number.isFinite(style.edgeWidth) || style.edgeWidth < 0))
      throw new RangeError('Expected a finite non-negative edge width');
    return {renderer, layout, interaction, style, network};
  }

  function seedPositions(n) {
    const xy = new Float32Array(2*n);
    for (let i = 0; i < n; i++) {
      const angle = i * 2.399963229728653;
      const radius = Math.sqrt(i/n);
      xy[2*i] = radius * Math.cos(angle);
      xy[2*i+1] = radius * Math.sin(angle);
    }
    return xy;
  }

  // The static path uses world coordinates. Motion runs directly in canvas pixels.
  function pixelPositions(xy, {cx, cy, fit}, w, h) {
    const out = new Float32Array(xy.length);
    for (let i = 0; i < xy.length; i += 2) {
      out[i] = w/2 + (xy[i]-cx)*fit;
      out[i+1] = h/2 + (cy-xy[i+1])*fit;
    }
    return out;
  }

  function dispose(scene) {
    if (!scene) return;
    scene.events.abort();
    scene.view?.destroy();
    scene.layer.remove();
  }

  class Tenra {
    constructor(target, options = {}) {
      if (typeof document === 'undefined') throw new Error('Tenra requires a browser to mount a graph');
      const root = typeof target === 'string' ? document.querySelector(target) : target;
      if (!root || typeof root.appendChild !== 'function') throw new TypeError('Missing graph container');
      this._root = root;
      this._listeners = new Map();
      this._cleanups = [];
      this._tail = Promise.resolve();
      this._running = false;
      this._destroyed = false;
      this._camera = {x: 0, y: 0, scale: 1};
      this._selection = null;
      const pending = incoming.get(root);
      incoming.set(root, this);
      pending?.destroy();
      this.ready = this._queue(async () => {
        try {
          await this._mount(dataFor(options), optionsFor({}, options), true);
          this._assert();
        } finally {
          if (incoming.get(root) === this) incoming.delete(root);
        }
        const previous = instances.get(root);
        instances.set(root, this);
        previous?.destroy();
        this._assert();
        if (typeof ResizeObserver !== 'undefined') {
          this._observer = new ResizeObserver(() => {
            if (!this._destroyed && root.clientWidth > 72 && root.clientHeight > 72)
              this.resize().catch(() => {}); // Errors also go to the graph's error event.
          });
          this._observer.observe(root);
        }
        this._emit('ready');
        return this;
      });
    }

    get backend() { return this._scene?.backend; }
    get running() { return this._running; }

    _assert() {
      if (this._destroyed) throw new Error('Graph has been destroyed');
    }

    _current() {
      this._assert();
      if (!this._scene) throw new Error('Wait for graph.ready before using the graph');
      return this._scene;
    }

    _queue(fn) {
      const result = this._tail.then(() => {
        this._assert();
        return fn();
      });
      this._tail = result.catch(error => {
        if (!this._destroyed) this._emit('error', {error});
      });
      return result;
    }

    on(type, listener) {
      this._assert();
      if (typeof listener !== 'function') throw new TypeError('Expected an event listener');
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(listener);
      return this;
    }

    off(type, listener) {
      this._listeners.get(type)?.delete(listener);
      return this;
    }

    _emit(type, detail = {}) {
      for (const fn of Array.from(this._listeners.get(type) || [])) {
        try { fn({type, graph: this, ...detail}); }
        catch (error) {
          if (type !== 'error' && this._listeners.get('error')?.size) this._emit('error', {error});
          else console.error(error);
        }
      }
    }

    use(plugin) {
      this._assert();
      const cleanup = plugin(this);
      if (typeof cleanup === 'function') this._cleanups.push(cleanup);
      return this;
    }

    async _mount(data, options, replace) {
      const root = this._root, w = root.clientWidth, h = root.clientHeight;
      if (!(w > 72 && h > 72)) throw new RangeError('Graph container must be larger than 72px in both dimensions');
      const {renderer, layout, style, network} = options;
      const {n, edges, positions} = data;
      const force = layout.type === 'force';
      const gpu = renderer === 'webgpu' || layout.engine === 'webgpu' ||
        (renderer === 'auto' && layout.engine === 'auto' && n >= 1000000);
      const old = this._scene;
      const layer = document.createElement('div');
      // Keep the previous graph in place until the replacement is ready.
      layer.style.cssText = 'position:fixed;top:0;left:0;overflow:hidden;visibility:hidden';
      layer.style.width = w + 'px';
      layer.style.height = h + 'px';
      const scene = {layer, events: new AbortController(), data, options, w, h, gpu, force};
      this._pending = layer;
      root.appendChild(layer);
      try {
        if (gpu) {
          if (style.labels || style.arrows || style.edgeWidth !== undefined)
            throw new Error('Labels, arrowheads and custom edge widths require a node renderer');
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
          layer.appendChild(canvas);
          scene.canvas = canvas;
          scene.backend = 'webgpu';
          scene.view = await T.networkGPU(canvas, n, edges, {...network, positions, consume: false});
          scene.baseScale = scene.view.camera[2];
        } else {
          let start = positions, screenCoordinates = false;
          if (!replace && force && old && !old.gpu && old.force) {
            start = old.xy.slice();
            for (let i = 0; i < start.length; i += 2) {
              start[i] += (w-old.w)/2;
              start[i+1] += (h-old.h)/2;
            }
            screenCoordinates = true;
          }
          start ??= seedPositions(n);
          const view = T.render(layer, start, edges, {
            renderer, software: renderer === 'software', interactive: false, hideEdges: style.edgeWidth !== undefined,
            nodeColor: style.nodeColor, size: style.nodeSize, edgeColor: style.edgeColor, background: style.background,
            simulation: force && {distance: layout.distance, strength: layout.strength, autostart: false, screenCoordinates}
          });
          scene.view = view;
          scene.canvas = view.canvas;
          scene.backend = view.backend;
          scene.xy = view.motion?.positions || pixelPositions(start, view.projection, w, h);
        }
        this._assert();
        this._bind(scene);
      } catch (error) {
        dispose(scene);
        throw error;
      } finally {
        this._pending = null;
      }
      const play = force && ((!replace && old?.options.layout.continuous === layout.continuous && old.force)
        ? this.running : layout.continuous);
      this.stop();
      if (replace || gpu) this._selection = null;
      if (replace) this._camera = {x: 0, y: 0, scale: 1};
      this._scene = scene;
      layer.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden';
      dispose(old);
      if (gpu || this._camera.scale !== 1 || this._camera.x || this._camera.y) this._paint();
      else this._decorate(scene);
      if (play) this.start();
      return this;
    }

    setData(data) {
      return this._queue(() => this._mount(dataFor(data), this._current().options, true));
    }

    setOptions(options) {
      return this._queue(() => {
        const scene = this._current();
        const next = optionsFor(scene.options, options);
        // Interaction and playback changes do not rebuild graph buffers.
        if (Object.keys(options).every(k => k === 'interaction' || k === 'layout') &&
            Object.keys(options.layout || {}).every(k => k === 'continuous')) {
          Object.assign(scene.options.interaction, next.interaction);
          if (next.layout.continuous !== scene.options.layout.continuous && scene.force)
            next.layout.continuous ? this.start() : this.stop();
          scene.options.layout = next.layout;
          return this;
        }
        return this._mount(scene.data, next, false);
      });
    }

    resize() {
      return this._queue(() => {
        const scene = this._current();
        const {clientWidth: w, clientHeight: h} = this._root;
        if (scene.gpu || (w === scene.w && h === scene.h)) return this;
        return this._mount(scene.data, scene.options, false);
      });
    }

    _paint(navigating = false) {
      const s = this._current();
      const {x, y, scale} = this._camera;
      if (s.gpu) {
        const k = s.baseScale * scale;
        s.view.camera.set([-x/k, -y/k, k]);
        if (navigating && this.running && s.data.n > 100000000) {
          this._run.navigateUntil = performance.now() + 100;
          return;
        }
        s.view.redraw();
      } else {
        s.view.setCamera(scale, x, y);
        this._decorate(s);
      }
    }

    _decorate(s) {
      const {style} = s.options;
      const {w, h, xy, data} = s;
      if (!s.overlay && this._selection === null && !style.labels && !style.arrows && !style.edgeWidth) return;
      if (!s.overlay) {
        const overlay = document.createElement('canvas');
        overlay.width = w;
        overlay.height = h;
        overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
        s.layer.appendChild(overlay);
        s.overlay = overlay;
      }
      const ctx = s.overlay.getContext('2d');
      const {scale, x, y} = this._camera;
      const ox = w/2*(1-scale) + x, oy = h/2*(1-scale) + y;
      const r = Math.max(2, 2.4*style.nodeSize);
      ctx.clearRect(0, 0, w, h);
      if (style.arrows || style.edgeWidth) {
        const edges = data.edges;
        ctx.strokeStyle = ctx.fillStyle = style.edgeColor;
        ctx.lineWidth = style.edgeWidth || 1;
        ctx.beginPath();
        for (let i = 0; i < edges.length; i += 2) {
          const a = edges[i]*2, b = edges[i+1]*2;
          const ax = xy[a]*scale+ox, ay = xy[a+1]*scale+oy;
          const bx = xy[b]*scale+ox, by = xy[b+1]*scale+oy;
          const d = Math.hypot(bx-ax, by-ay);
          if (d < 2*r+1) continue;
          const u = (bx-ax)/d, v = (by-ay)/d;
          const tipX = bx-u*r, tipY = by-v*r;
          if (style.edgeWidth) {
            ctx.moveTo(ax+u*r, ay+v*r);
            ctx.lineTo(tipX, tipY);
          }
          if (style.arrows && d >= 2*r+7) {
            ctx.moveTo(tipX-7*u+3*v, tipY-7*v-3*u);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(tipX-7*u-3*v, tipY-7*v+3*u);
          }
        }
        ctx.stroke();
      }
      if (style.labels) {
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillStyle = style.nodeColor;
        ctx.textBaseline = 'middle';
        for (let i = 0; i < data.n; i++) {
          const px = xy[2*i]*scale+ox, py = xy[2*i+1]*scale+oy;
          if (px >= 0 && px <= w && py >= 0 && py <= h)
            ctx.fillText(data.labels?.[i] ?? String(i), px+r+4, py);
        }
      }
      if (this._selection !== null) {
        const i = this._selection * 2;
        ctx.beginPath();
        ctx.arc(xy[i]*scale+ox, xy[i+1]*scale+oy, r+5, 0, Math.PI*2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = style.nodeColor;
        ctx.stroke();
      }
    }

    _force() {
      const s = this._current();
      if (!s.force) throw new Error('Set layout.type to "force" before advancing the simulation');
      return s;
    }

    start() {
      const scene = this._force();
      if (this.running) return this;
      this._running = true;
      const run = this._run = {};
      const next = async () => {
        if (run !== this._run) return;
        try {
          if (performance.now() < run.navigateUntil) {
            await scene.view.redrawFrame();
            if (run === this._run) this._raf = requestAnimationFrame(next);
            return;
          }
          if (scene.gpu) await scene.view.frame();
          else {
            scene.view.motion.tick();
            this._decorate(scene);
          }
          if (run !== this._run) return;
          this._emit('tick');
          if (run !== this._run) return;
          if (!scene.gpu && scene.view.motion.alpha <= .001) this.stop();
          else this._raf = requestAnimationFrame(next);
        } catch (error) {
          if (run === this._run) {
            this.stop();
            this._emit('error', {error});
          }
        }
      };
      this._raf = requestAnimationFrame(next);
      return this;
    }

    stop() {
      if (this._running) cancelAnimationFrame(this._raf);
      if (this._run?.navigateUntil > performance.now() && !this._destroyed) this._scene.view.redraw();
      this._running = false;
      this._run = null;
      return this;
    }

    restart() {
      this._force().view.motion?.reheat();
      return this.start();
    }

    step(count = 1) {
      return this._queue(async () => {
        const s = this._force();
        if (!Number.isSafeInteger(count) || count < 1) throw new RangeError('Expected a positive step count');
        if (s.gpu) {
          for (let i = 0; i < count; i++) {
            this._assert();
            await s.view.step();
          }
          this._paint();
          await s.view.done();
          this._assert();
        } else {
          s.view.motion.tick(count);
          this._decorate(s);
        }
        this._emit('tick');
        return this;
      });
    }

    zoom(factor) {
      this._assert();
      if (!Number.isFinite(factor) || factor <= 0) throw new RangeError('Expected a positive zoom factor');
      const cam = this._camera, scale = clamp(cam.scale*factor, .25, this._current().gpu ? 1024 : 8);
      cam.x *= scale/cam.scale;
      cam.y *= scale/cam.scale;
      cam.scale = scale;
      this._paint(true);
      this._emit('zoom', {scale});
      return this;
    }

    pan(dx, dy) {
      this._current();
      if (![dx, dy].every(Number.isFinite)) throw new RangeError('Expected finite pan offsets');
      this._camera.x += dx;
      this._camera.y += dy;
      this._paint(true);
      return this;
    }

    fit() {
      const {xy, w, h, gpu} = this._current();
      if (gpu) return this.reset();
      let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
      for (let i = 0; i < xy.length; i += 2) {
        l = Math.min(l, xy[i]);
        r = Math.max(r, xy[i]);
        t = Math.min(t, xy[i+1]);
        b = Math.max(b, xy[i+1]);
      }
      const scale = l === r && t === b ? 1 : clamp(Math.min((w-72)/(r-l), (h-72)/(b-t)), .25, 8);
      this._camera = {scale, x: (w-l-r)/2*scale, y: (h-t-b)/2*scale};
      this._paint();
      return this;
    }

    reset() {
      this._camera = {x: 0, y: 0, scale: 1};
      this._paint();
      return this;
    }

    selectNode(id) {
      const s = this._current();
      if (s.gpu) throw new Error('Individual selection requires a node renderer');
      this._selection = id === null ? null : s.data.resolve(id);
      this._decorate(s);
      return this;
    }

    focusNode(id) {
      const {gpu, xy, data, w, h} = this._current();
      if (gpu) throw new Error('Individual focus requires a node renderer');
      const i = 2*data.resolve(id);
      const cam = this._camera;
      cam.x = (w/2-xy[i])*cam.scale;
      cam.y = (h/2-xy[i+1])*cam.scale;
      this._paint();
      return this;
    }

    async getPositions(count) {
      const {gpu, xy, data, w, h, view, baseScale} = this._current();
      const n = count ?? data.n;
      if (!Number.isInteger(n) || n < 1 || n > data.n) throw new RangeError('Invalid position count');
      if (!gpu) return xy.slice(0, n*2);
      const result = await view.positionsAt(n);
      this._assert();
      for (let i = 0; i < result.length; i += 2) {
        result[i] = w/2 + result[i]*baseScale;
        result[i+1] = h/2 + result[i+1]*baseScale;
      }
      return result;
    }

    async exportPNG() {
      const {view, canvas, overlay, w, h} = this._current();
      const output = document.createElement('canvas');
      output.width = w;
      output.height = h;
      const ctx = output.getContext('2d');
      view.redraw();
      ctx.drawImage(canvas, 0, 0);
      if (overlay) ctx.drawImage(overlay, 0, 0);
      return new Promise((resolve, reject) => output.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('PNG encoding failed'));
      }, 'image/png'));
    }

    _bind(s) {
      const {canvas, data, xy, view, w, h, force, gpu} = s;
      const io = s.options.interaction;
      const listen = (name, fn, passive = true) =>
        canvas.addEventListener(name, fn, {signal: s.events.signal, passive});
      const point = e => {
        const box = canvas.getBoundingClientRect();
        return {x: (e.clientX-box.left)*w/box.width, y: (e.clientY-box.top)*h/box.height};
      };
      const world = p => {
        const cam = this._camera;
        return {x: (p.x-w/2-cam.x)/cam.scale+w/2, y: (p.y-h/2-cam.y)/cam.scale+h/2};
      };
      const node = p => {
        if (gpu) return -1;
        const {x, y} = world(p);
        let item = -1, best = (8/this._camera.scale)**2;
        for (let j = 0; j < xy.length; j += 2) {
          const d2 = (x-xy[j])**2 + (y-xy[j+1])**2;
          if (d2 < best) { best = d2; item = j/2; }
        }
        return item;
      };
      const edge = p => {
        const {x, y} = world(p), pairs = data.edges;
        let item = -1, best = (Math.max(4, (s.options.style.edgeWidth || 1)/2)/this._camera.scale)**2;
        for (let i = 0; i < pairs.length; i += 2) {
          const a = pairs[i]*2, b = pairs[i+1]*2;
          const dx = xy[b]-xy[a], dy = xy[b+1]-xy[a+1];
          const u = x-xy[a], v = y-xy[a+1];
          const t = clamp((dx*u+dy*v)/(dx*dx+dy*dy || 1), 0, 1);
          const d2 = (u-t*dx)**2 + (v-t*dy)**2;
          if (d2 < best) { best = d2; item = i/2; }
        }
        return item;
      };
      const details = (index, p) => ({index, id: index < 0 ? null : data.ids?.[index] ?? index, ...p});
      let drag = null, hover = -1;
      if (io.zoom) listen('wheel', e => {
        e.preventDefault();
        this.zoom(e.deltaY > 0 ? 1/1.1 : 1.1);
      }, false);
      listen('pointerdown', e => {
        if (e.button !== 0 || drag) return;
        const p = point(e);
        canvas.setPointerCapture(e.pointerId);
        drag = {pointer: e.pointerId, index: node(p), origin: p, last: p, moved: false};
      });
      listen('pointermove', e => {
        if (!drag) {
          if (gpu || !this._listeners.get('nodeHover')?.size) return;
          const p = point(e), index = node(p);
          if (index !== hover) {
            hover = index;
            this._emit('nodeHover', details(index, p));
          }
          return;
        }
        if (e.pointerId !== drag.pointer) return;
        const p = point(e), {last, origin, index} = drag;
        if (!drag.moved && Math.hypot(p.x-origin.x, p.y-origin.y) < 3) return;
        drag.moved = true;
        drag.last = p;
        if (io.drag && force && index >= 0) {
          const {x, y} = world(p);
          view.motion.pin(index, x, y);
          this.start();
          this._emit('nodeDrag', details(index, p));
        } else if (io.pan) this.pan(p.x-last.x, p.y-last.y);
      });
      listen('pointerleave', () => {
        if (hover < 0) return;
        hover = -1;
        this._emit('nodeHover', details(-1));
      });
      const release = e => {
        if (!drag || e.pointerId !== drag.pointer) return;
        const {moved, index} = drag;
        drag = null;
        view.motion?.release();
        if (gpu || moved || e.type !== 'pointerup') return;
        const p = point(e);
        if (io.select) this.selectNode(index < 0 ? null : data.ids?.[index] ?? index);
        if (index >= 0) this._emit('nodeClick', details(index, p));
        else if (this._listeners.get('edgeClick')?.size) {
          const index = edge(p);
          if (index >= 0) this._emit('edgeClick', {index, ...p});
        }
      };
      listen('pointerup', release);
      listen('pointercancel', release);
      listen('lostpointercapture', release);
    }

    destroy() {
      if (this._destroyed) return;
      this._destroyed = true;
      this.stop();
      this._observer?.disconnect();
      this._pending?.remove();
      if (incoming.get(this._root) === this) incoming.delete(this._root);
      if (instances.get(this._root) === this) instances.delete(this._root);
      this._emit('destroy');
      for (const cleanup of this._cleanups.reverse()) {
        try { cleanup(); }
        catch (error) { this._emit('error', {error}); }
      }
      dispose(this._scene);
      this._listeners.clear();
      this._cleanups = [];
      this._scene = this._root = this._observer = null;
    }
  }

  T.Tenra = Tenra;
  T.createGraph = (target, options) => new Tenra(target, options);
}

function capabilities() {
  const result = {
    wasm: typeof WebAssembly !== 'undefined',
    worker: typeof Worker !== 'undefined',
    webgpu: !!globalThis.navigator?.gpu,
    webgl2: false,
    canvas: false
  };
  if (typeof document === 'undefined') return result;
  try {
    result.canvas = !!document.createElement('canvas').getContext('2d');
    const gl = document.createElement('canvas').getContext('webgl2', {failIfMajorPerformanceCaveat:true});
    result.webgl2 = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { /* A browser policy can block context creation. */ }
  return result;
}

installLayout(window.Tenra, window);
installViewer(window.Tenra, window);
return Object.assign(window.Tenra, {capabilities, version: '0.2.0'});
}
export const {Tenra, createGraph, render, atlas, capabilities, version, force, adjacency, indexGraph, layoutGPU, createLayoutGPU, networkGPU, treeGPU, mountTree} = createLibrary({});
