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
